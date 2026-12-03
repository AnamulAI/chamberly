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
// 2. getOpenSessionForChamber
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
