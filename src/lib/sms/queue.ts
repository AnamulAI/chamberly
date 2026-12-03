/**
 * SMS queue helpers for the fair-queue feature.
 *
 * Requirements: R5.3, R5.4
 *
 * queueApproachingSms  — sends one "approaching" SMS to each waiting patient
 *                        who newly has 3 or fewer patients ahead of them.
 * notifySessionDelayed — sends a "delayed" SMS to every waiting patient when
 *                        the doctor marks the session as delayed.
 */

import { supabase } from '../supabase';
import { approaching } from '../../domain/queue';
import { smsProvider } from './index';
import type { SmsProvider } from './index';
import type { AppointmentRow } from '../db/queue';

// ---------------------------------------------------------------------------
// queueApproachingSms
// ---------------------------------------------------------------------------

/**
 * Checks every waiting patient in the session and sends an "approaching" SMS
 * to those who now have 3 or fewer patients ahead of them and have not yet
 * received that SMS.
 *
 * The `approaching_sent` column on the appointments row is the authoritative
 * "already sent" flag; we rely on it rather than querying sms_outbox to keep
 * the check a simple column read.
 *
 * Requirements: R5.3
 */
export async function queueApproachingSms(
  sessionId: string,
  provider: SmsProvider = smsProvider,
): Promise<void> {
  // Fetch all waiting appointments for the session ordered by queue position.
  const { data, error } = await supabase
    .from('appointments')
    .select(
      'id, session_id, token, queue_order, patient_name, patient_phone, source, status, approaching_sent, created_at',
    )
    .eq('session_id', sessionId)
    .eq('status', 'waiting')
    .order('queue_order', { ascending: true });

  if (error) throw new Error(`queueApproachingSms: failed to fetch appointments — ${error.message}`);

  const rows = (data ?? []) as AppointmentRow[];

  // For each patient, `i` is the number of waiting patients ahead of them.
  const sends: Promise<void>[] = [];

  for (let i = 0; i < rows.length; i++) {
    // `i` is always within bounds — the loop condition guarantees it.
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const row = rows[i]!;
    if (!approaching(i, row.approaching_sent)) continue;

    const ahead = i;

    sends.push(
      provider
        .send({
          appointmentId: row.id,
          sessionId: row.session_id,
          kind: 'approaching',
          body:
            ahead === 0
              ? "It's almost your turn — you're next in line."
              : `Your turn is approaching. There ${ahead === 1 ? 'is 1 patient' : `are ${ahead} patients`} ahead of you.`,
        })
        .then(async () => {
          // Mark the flag so we never send this SMS twice.
          const { error: flagError } = await supabase
            .from('appointments')
            .update({ approaching_sent: true })
            .eq('id', row.id);

          if (flagError) {
            throw new Error(
              `queueApproachingSms: failed to set approaching_sent for ${row.id} — ${flagError.message}`,
            );
          }
        }),
    );
  }

  await Promise.all(sends);
}

// ---------------------------------------------------------------------------
// notifySessionDelayed
// ---------------------------------------------------------------------------

/**
 * Sends a "delayed" SMS to every waiting patient in the session.
 * Called when the doctor marks the session as delayed and provides a note.
 *
 * Requirements: R5.4
 */
export async function notifySessionDelayed(
  sessionId: string,
  note: string,
  provider: SmsProvider = smsProvider,
): Promise<void> {
  const { data, error } = await supabase
    .from('appointments')
    .select('id, session_id')
    .eq('session_id', sessionId)
    .eq('status', 'waiting');

  if (error) throw new Error(`notifySessionDelayed: failed to fetch appointments — ${error.message}`);

  const rows = (data ?? []) as Pick<AppointmentRow, 'id' | 'session_id'>[];

  const body = note.trim()
    ? `Your session has been delayed. Note from the doctor: ${note.trim()}`
    : 'Your session has been delayed. Please check back later.';

  await Promise.all(
    rows.map((row) =>
      provider.send({
        appointmentId: row.id,
        sessionId: row.session_id,
        kind: 'delayed',
        body,
      }),
    ),
  );
}
