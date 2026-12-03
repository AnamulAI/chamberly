import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import type { SmsKind } from "../../lib/sms/index";

interface SmsOutboxRow {
  id: string;
  appointment_id: string;
  session_id: string;
  kind: SmsKind;
  body: string;
  created_at: string;
}

const KIND_LABELS: Record<SmsKind, string> = {
  booked: "Booking confirmation",
  approaching: "Turn approaching",
  delayed: "Session delayed",
};

const KIND_COLORS: Record<SmsKind, string> = {
  booked: "bg-blue-100 text-blue-700",
  approaching: "bg-yellow-100 text-yellow-700",
  delayed: "bg-red-100 text-red-700",
};

const POLL_INTERVAL_MS = 5_000;

export default function SmsOutboxPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [messages, setMessages] = useState<SmsOutboxRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    async function fetchMessages() {
      try {
        const { data, error: dbErr } = await supabase
          .from("sms_outbox")
          .select("id, appointment_id, session_id, kind, body, created_at")
          .eq("session_id", sessionId)
          .order("created_at", { ascending: false });

        if (dbErr) throw new Error(dbErr.message);
        if (!cancelled) {
          setMessages((data ?? []) as SmsOutboxRow[]);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load messages.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchMessages();
    const interval = setInterval(fetchMessages, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [sessionId]);

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white px-4 py-6">
      <div className="max-w-sm mx-auto">
        {/* Phone chrome */}
        <div className="bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-700">
          {/* Status bar */}
          <div className="bg-gray-900 px-5 pt-4 pb-2 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <span className="text-xs text-gray-400">SMS Outbox (Simulated)</span>
            <span className="text-xs text-gray-400">●●●</span>
          </div>

          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-700">
            <h1 className="text-lg font-bold">Demo Phone</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Simulated SMS messages — auto-refreshes every 5s
            </p>
          </div>

          {/* Messages */}
          <div className="px-4 py-3 space-y-3 min-h-64 max-h-[32rem] overflow-y-auto">
            {loading ? (
              <p className="text-gray-500 text-sm text-center py-6">Loading…</p>
            ) : error ? (
              <p className="text-red-400 text-sm text-center py-6">{error}</p>
            ) : messages.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">
                No messages yet.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-3"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-semibold rounded-full px-2 py-0.5 ${KIND_COLORS[msg.kind]}`}
                    >
                      {KIND_LABELS[msg.kind]}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-100 leading-relaxed">{msg.body}</p>
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    Appt: {msg.appointment_id}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-900 px-5 py-3 text-center">
            <span className="text-xs text-gray-500">
              {messages.length} message{messages.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
