/**
 * Demo-only database helpers.
 * resetDemoQueue calls the `reset_demo_queue` security-definer function.
 * Only authenticated staff can call this.
 */

import { supabase } from '../supabase';

/**
 * Resets the demo queue back to a clean state and returns the session id
 * of the recreated session.
 */
export async function resetDemoQueue(): Promise<string> {
  const { data, error } = await supabase.rpc('reset_demo_queue');
  if (error) throw new Error(error.message);
  return data as string;
}
