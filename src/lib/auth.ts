/**
 * Authentication helpers built on the Supabase anon key (no service_role key).
 */

import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

// ---------------------------------------------------------------------------
// signIn
// ---------------------------------------------------------------------------

/**
 * Signs in with email and password.
 * Throws a plain Error whose message is safe to show in the UI.
 */
export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// signOut
// ---------------------------------------------------------------------------

/**
 * Signs the current user out.
 * Throws if the network call fails.
 */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// useSession
// ---------------------------------------------------------------------------

export type SessionState =
  | { status: 'loading' }
  | { status: 'signed_in'; session: Session }
  | { status: 'signed_out' };

/**
 * React hook that tracks the current Supabase auth session.
 *
 * Returns a discriminated union:
 *   { status: 'loading' }                    — initial check in progress
 *   { status: 'signed_in'; session: Session } — authenticated
 *   { status: 'signed_out' }                  — no session
 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  useEffect(() => {
    // Prime the state from the persisted session (no network round-trip).
    supabase.auth.getSession().then(({ data }) => {
      setState(
        data.session
          ? { status: 'signed_in', session: data.session }
          : { status: 'signed_out' },
      );
    });

    // Keep in sync with sign-in / sign-out events.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(
        session ? { status: 'signed_in', session } : { status: 'signed_out' },
      );
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  return state;
}
