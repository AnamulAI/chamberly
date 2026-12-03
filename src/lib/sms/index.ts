/**
 * SMS provider abstraction for the fair-queue feature.
 *
 * Requirements: R5.5
 *
 * The interface is modelled around the sms_outbox table schema so that all
 * implementations write the same row shape. The MVP provider is simulated:
 * it inserts rows into sms_outbox rather than sending real messages.
 */

import { supabase } from '../supabase';

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

/** The kinds of SMS that the system sends, matching the sms_outbox.kind check constraint. */
export type SmsKind = 'booked' | 'approaching' | 'delayed';

/** The payload passed to every send call. */
export interface SmsPayload {
  appointmentId: string;
  sessionId: string;
  kind: SmsKind;
  body: string;
}

// ---------------------------------------------------------------------------
// Interface
// ---------------------------------------------------------------------------

/**
 * Abstraction over SMS delivery.
 * All implementations must write to the sms_outbox table so that the outbox
 * acts as the single source of truth for sent messages.
 */
export interface SmsProvider {
  /**
   * Queue or deliver one SMS message.
   * Throws on network/database error.
   */
  send(payload: SmsPayload): Promise<void>;
}

// ---------------------------------------------------------------------------
// SimulatedSmsProvider
// ---------------------------------------------------------------------------

/**
 * MVP provider that fulfils R5.5 by inserting a row into the sms_outbox
 * table instead of calling a real SMS gateway. The assistant's demo phone
 * panel (task 4.4) can read these rows to simulate delivery.
 */
export class SimulatedSmsProvider implements SmsProvider {
  async send(payload: SmsPayload): Promise<void> {
    const { error } = await supabase.from('sms_outbox').insert({
      appointment_id: payload.appointmentId,
      session_id: payload.sessionId,
      kind: payload.kind,
      body: payload.body,
    });

    if (error) {
      throw new Error(`SimulatedSmsProvider: failed to write to sms_outbox — ${error.message}`);
    }
  }
}

/** Singleton instance ready for use across the app. */
export const smsProvider: SmsProvider = new SimulatedSmsProvider();
