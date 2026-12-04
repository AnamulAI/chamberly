/**
 * Typed data functions for advance-booking slot discovery.
 * Uses the SQL functions defined in 005_advance_booking.sql.
 */

import { supabase } from '../supabase';

// ---------------------------------------------------------------------------
// Row shape returned by list_upcoming_slots
// ---------------------------------------------------------------------------

export interface UpcomingSlot {
  slot_date: string;          // ISO date "YYYY-MM-DD"
  chamber_id: string;
  chamber_name: string;
  start_time: string;         // "HH:MM:SS"
  end_time: string | null;    // "HH:MM:SS" or null
  session_id: string | null;  // null when no row exists yet (will be created by ensureSession)
  session_status: 'open' | 'scheduled';
  booked: number;
  capacity: number;
}

// ---------------------------------------------------------------------------
// 1. listUpcomingSlots
// ---------------------------------------------------------------------------

/**
 * Returns the next `days` days of bookable chamber slots for a given doctor.
 * Includes today's open session even if the day is not a regular schedule day.
 * Returns counts only — no patient data.
 *
 * @param doctorId  UUID of the doctor row.
 * @param days      How many days to look ahead (1–14, default 7).
 */
export async function listUpcomingSlots(
  doctorId: string,
  days = 7,
): Promise<UpcomingSlot[]> {
  const { data, error } = await supabase.rpc('list_upcoming_slots', {
    p_doctor: doctorId,
    p_days: days,
  });

  if (error) throw new Error(error.message);

  return ((data as unknown[]) ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    return {
      slot_date: r.slot_date as string,
      chamber_id: r.chamber_id as string,
      chamber_name: r.chamber_name as string,
      start_time: r.start_time as string,
      end_time: (r.end_time as string | null) ?? null,
      session_id: (r.session_id as string | null) ?? null,
      session_status: r.session_status as 'open' | 'scheduled',
      booked: r.booked as number,
      capacity: r.capacity as number,
    };
  });
}

// ---------------------------------------------------------------------------
// 2. ensureSession
// ---------------------------------------------------------------------------

/**
 * Returns the session UUID for a chamber on a given date, creating a
 * 'scheduled' session row if one does not yet exist.
 *
 * The date must be within the next 14 days (enforced by the SQL function).
 * Throws if the date is out of range or if no schedule covers that weekday.
 *
 * @param chamberId  UUID of the chamber row.
 * @param date       ISO date string "YYYY-MM-DD".
 * @returns          UUID of the session row.
 */
export async function ensureSession(
  chamberId: string,
  date: string,
): Promise<string> {
  const { data, error } = await supabase.rpc('ensure_session', {
    p_chamber: chamberId,
    p_date: date,
  });

  if (error) throw new Error(error.message);

  return data as string;
}
