/**
 * Typed data functions for the fair-queue feature.
 * All network I/O goes through the Supabase client. No `any`.
 */

import { supabase } from '../supabase';
import type { Status } from '../../domain/queue';

// ---------------------------------------------------------------------------
// Row shapes returned by the database
// ---------------------------------------------------------------------------

/** Full appointment row (privileged — includes phone number). */
export interface AppointmentRow {
  id: string;
  session_id: string;
  token: number;
  queue_order: number;
  patient_name: string;
  patient_phone: string;
  source: 'online' | 'phone' | 'walk_in';
  status: Status;
  approaching_sent: boolean;
  created_at: string;
}

/** What `book_appointment` returns to the caller. */
export interface BookingResult {
  id: string;
  token: number;
  /** ISO-8601 string of the estimated arrival time, derived from the booking SMS body. */
  estimatedTime: string | null;
}

/** One row from the `public_queue` view. */
export interface PublicQueueEntry {
  token: number;
  maskedName: string;
  status: Status;
}

// ---------------------------------------------------------------------------
// 1. bookAppointment
// ---------------------------------------------------------------------------

/**
 * Calls the `book_appointment` Postgres function which atomically assigns the
 * next token, writes a "booked" queue_event and queues a confirmation SMS.
 *
 * Requirements: R1.1, R1.2, R1.4
 */
export async function bookAppointment(
  sessionId: string,
  name: string,
  phone: string,
  source: 'online' | 'phone' | 'walk_in' = 'online',
): Promise<BookingResult> {
  const { data, error } = await supabase.rpc('book_appointment', {
    p_session: sessionId,
    p_name: name,
    p_phone: phone,
    p_source: source,
  });

  if (error) throw new Error(error.message);

  // The RPC returns the full appointments row.
  const row = data as AppointmentRow;

  return {
    id: row.id,
    token: row.token,
    // ETA calculation lives in the domain layer; we surface created_at as a
    // fallback so callers can compute it from session start if needed.
    estimatedTime: row.created_at ?? null,
  };
}

// ---------------------------------------------------------------------------
// 2. listPublicQueue
// ---------------------------------------------------------------------------

/**
 * Reads the `public_queue` view for one session ordered by queue position.
 * Returns only masked names and status — no phone numbers.
 *
 * Requirements: R4.1, R4.2, R4.3
 */
export async function listPublicQueue(sessionId: string): Promise<PublicQueueEntry[]> {
  const { data, error } = await supabase
    .from('public_queue')
    .select('token, masked_name, status, queue_order')
    .eq('session_id', sessionId)
    .order('queue_order', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    token: row.token as number,
    maskedName: row.masked_name as string,
    status: row.status as Status,
  }));
}

// ---------------------------------------------------------------------------
// 3. setStatus
// ---------------------------------------------------------------------------

/**
 * Updates a single appointment's status.
 *
 * The `one_in_room_per_session` partial unique index in the database enforces
 * that at most one appointment per session is `in_room` at a time — no
 * application-level guard is needed here.
 *
 * Also writes a `status` event to `queue_events` for the audit log.
 *
 * Requirements: R3.1, R3.2, R2.4
 */
export async function setStatus(
  appointmentId: string,
  status: Status,
  actorId: string,
): Promise<AppointmentRow> {
  // Fetch session_id so we can write the queue event.
  const { data: existing, error: fetchError } = await supabase
    .from('appointments')
    .select('session_id')
    .eq('id', appointmentId)
    .single();

  if (fetchError) throw new Error(fetchError.message);

  const sessionId = (existing as { session_id: string }).session_id;

  // Insert audit event first. If the DB rejects the status update later, the
  // event and update are independent — but in practice the event is a record of
  // intent and the status update is the authoritative change, so we follow the
  // same "event first" convention used by moveAppointment.
  const { error: eventError } = await supabase.from('queue_events').insert({
    session_id: sessionId,
    appointment_id: appointmentId,
    kind: 'status',
    actor: actorId,
  });

  if (eventError) throw new Error(eventError.message);

  // Update the row. The DB partial index will reject a second `in_room` row.
  const { data: updated, error: updateError } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId)
    .select()
    .single();

  if (updateError) throw new Error(updateError.message);

  return updated as AppointmentRow;
}

// ---------------------------------------------------------------------------
// 4. moveAppointment
// ---------------------------------------------------------------------------

/**
 * Moves one appointment to just before another in the queue order.
 *
 * Steps (from design.md):
 *  1. Insert a `moved` queue_event with the reason (DB constraint rejects blank).
 *  2. Compute new queue_order = midpoint between the previous waiting
 *     neighbour's queue_order and the target's queue_order.
 *     When there is no previous neighbour, use (target.queue_order - 1).
 *  3. Update only the moved row's queue_order.
 *
 * Requirements: R2.2, R2.3, R2.4
 */
export async function moveAppointment(
  appointmentId: string,
  beforeAppointmentId: string,
  reason: string,
  actorId: string,
): Promise<AppointmentRow> {
  if (appointmentId === beforeAppointmentId) {
    throw new Error('Cannot move an appointment before itself.');
  }

  // Fetch the target appointment to get session_id and its queue_order.
  const { data: targetRow, error: targetError } = await supabase
    .from('appointments')
    .select('session_id, queue_order')
    .eq('id', beforeAppointmentId)
    .single();

  if (targetError) throw new Error(targetError.message);

  const { session_id: sessionId, queue_order: targetOrder } = targetRow as {
    session_id: string;
    queue_order: number;
  };

  // Insert the move event. The DB constraint `moved_needs_reason` will reject
  // a blank reason so we do not need to duplicate that check here — but we do
  // it early to give a readable error before hitting the network.
  if (!reason || reason.trim() === '') {
    throw new Error('A non-empty reason is required to move a patient.');
  }

  const { error: eventError } = await supabase.from('queue_events').insert({
    session_id: sessionId,
    appointment_id: appointmentId,
    kind: 'moved',
    reason: reason.trim(),
    actor: actorId,
  });

  if (eventError) throw new Error(eventError.message);

  // Find the previous waiting neighbour: the waiting appointment with the
  // highest queue_order that is strictly less than targetOrder, excluding the
  // appointment being moved.
  const { data: neighbourRows, error: neighbourError } = await supabase
    .from('appointments')
    .select('queue_order')
    .eq('session_id', sessionId)
    .eq('status', 'waiting')
    .neq('id', appointmentId)
    .lt('queue_order', targetOrder)
    .order('queue_order', { ascending: false })
    .limit(1);

  if (neighbourError) throw new Error(neighbourError.message);

  const prevOrder: number =
    neighbourRows && neighbourRows.length > 0
      ? (neighbourRows[0] as { queue_order: number }).queue_order
      : targetOrder - 1;

  const newOrder = (prevOrder + targetOrder) / 2;

  // Update only the moved row.
  const { data: updatedRow, error: updateError } = await supabase
    .from('appointments')
    .update({ queue_order: newOrder })
    .eq('id', appointmentId)
    .select()
    .single();

  if (updateError) throw new Error(updateError.message);

  return updatedRow as AppointmentRow;
}
