/**
 * Typed data functions for sessions and chambers.
 * Sessions and chambers are publicly readable by RLS (using true policies).
 * No secret or service_role key is used here.
 */

import { supabase } from '../supabase';

// ---------------------------------------------------------------------------
// Row shapes
// ---------------------------------------------------------------------------

/** A session row joined with its chamber name and id. */
export interface SessionWithChamber {
  id: string;
  chamber_id: string;
  chamber_name: string;
  session_date: string;
  start_time: string;
  status: 'scheduled' | 'open' | 'closed' | 'cancelled';
}

// ---------------------------------------------------------------------------
// 1. listOpenSessions
// ---------------------------------------------------------------------------

/**
 * Returns every session with status 'open', each enriched with the
 * chamber name and id, session_date, and start_time.
 *
 * Both sessions and chambers are publicly readable (RLS: using true),
 * so this call works without any authenticated user.
 */
export async function listOpenSessions(): Promise<SessionWithChamber[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('id, chamber_id, session_date, start_time, status, chambers(name)')
    .eq('status', 'open')
    .order('session_date', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const chambers = (row.chambers as unknown) as { name: string } | { name: string }[] | null;
    const chamberName = Array.isArray(chambers)
      ? (chambers[0]?.name ?? 'Unknown chamber')
      : (chambers?.name ?? 'Unknown chamber');
    return {
      id: row.id as string,
      chamber_id: row.chamber_id as string,
      chamber_name: chamberName,
      session_date: row.session_date as string,
      start_time: row.start_time as string,
      status: row.status as SessionWithChamber['status'],
    };
  });
}

// ---------------------------------------------------------------------------
// 2. getSessionStatus
// ---------------------------------------------------------------------------

/** Lightweight row returned by getSessionStatus — always publicly readable. */
export interface SessionStatus {
  status: 'scheduled' | 'open' | 'closed' | 'cancelled';
  note: string | null;
  session_date: string;
  start_time: string;
}

/**
 * Fetches only the status, note, session_date and start_time for a given
 * session. Sessions are publicly readable (RLS: using true), so this works
 * for anonymous visitors.
 */
export async function getSessionStatus(
  sessionId: string,
): Promise<SessionStatus | null> {
  const { data, error } = await supabase
    .from('sessions')
    .select('status, note, session_date, start_time')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    status: data.status as SessionStatus['status'],
    note: (data.note as string | null) ?? null,
    session_date: data.session_date as string,
    start_time: data.start_time as string,
  };
}

// ---------------------------------------------------------------------------
// 3. updateSessionNote
// ---------------------------------------------------------------------------

/**
 * Sets the note on a session. Pass null to clear it.
 * Requires the caller to be authenticated and to be a chamber member (RLS).
 */
export async function updateSessionNote(
  sessionId: string,
  note: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('sessions')
    .update({ note })
    .eq('id', sessionId);

  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// 4. getOpenSessionForChamber
// ---------------------------------------------------------------------------

/**
 * Returns the open session for a given chamber, or null if none exists.
 */
export async function getOpenSessionForChamber(
  chamberId: string,
): Promise<SessionWithChamber | null> {
  const { data, error } = await supabase
    .from('sessions')
    .select('id, chamber_id, session_date, start_time, status, chambers(name)')
    .eq('chamber_id', chamberId)
    .eq('status', 'open')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const chambers = (data.chambers as unknown) as { name: string } | { name: string }[] | null;
  const chamberName = Array.isArray(chambers)
    ? (chambers[0]?.name ?? 'Unknown chamber')
    : (chambers?.name ?? 'Unknown chamber');
  return {
    id: data.id as string,
    chamber_id: data.chamber_id as string,
    chamber_name: chamberName,
    session_date: data.session_date as string,
    start_time: data.start_time as string,
    status: data.status as SessionWithChamber['status'],
  };
}

// ---------------------------------------------------------------------------
// 5. listScheduledSessions
// ---------------------------------------------------------------------------

/**
 * Returns all upcoming sessions with status 'scheduled', enriched with
 * the chamber name. Used by the assistant to surface sessions they can open.
 */
export async function listScheduledSessions(): Promise<SessionWithChamber[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('id, chamber_id, session_date, start_time, status, chambers(name)')
    .eq('status', 'scheduled')
    .order('session_date', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const chambers = (row.chambers as unknown) as { name: string } | { name: string }[] | null;
    const chamberName = Array.isArray(chambers)
      ? (chambers[0]?.name ?? 'Unknown chamber')
      : (chambers?.name ?? 'Unknown chamber');
    return {
      id: row.id as string,
      chamber_id: row.chamber_id as string,
      chamber_name: chamberName,
      session_date: row.session_date as string,
      start_time: row.start_time as string,
      status: row.status as SessionWithChamber['status'],
    };
  });
}

// ---------------------------------------------------------------------------
// 6. openSession
// ---------------------------------------------------------------------------

/**
 * Sets a session's status from 'scheduled' to 'open'.
 * Requires the caller to be authenticated and to be a chamber member (RLS).
 */
export async function openSession(sessionId: string): Promise<void> {
  const { error } = await supabase
    .from('sessions')
    .update({ status: 'open' })
    .eq('id', sessionId)
    .eq('status', 'scheduled');

  if (error) throw new Error(error.message);
}
