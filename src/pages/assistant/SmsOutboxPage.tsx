import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useI18n } from "../../i18n";
import StaffHeader from "../../components/layout/StaffHeader";
import JudgeTourButton from "../../components/layout/JudgeTourButton";
import type { SmsKind } from "../../lib/sms/index";

interface SmsOutboxRow {
  id: string;
  appointment_id: string;
  session_id: string;
  kind: SmsKind;
  body: string;
  created_at: string;
}

const KIND_STYLES: Record<SmsKind, { badge: string; dot: string }> = {
  booked: {
    badge: "bg-blue-100 text-blue-700",
    dot: "bg-blue-400",
  },
  approaching: {
    badge: "bg-warn-100 text-warn-700",
    dot: "bg-warn-600",
  },
  delayed: {
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
};

const KIND_LABEL_KEYS: Record<SmsKind, "smsKindBooked" | "smsKindApproaching" | "smsKindDelayed"> = {
  booked: "smsKindBooked",
  approaching: "smsKindApproaching",
  delayed: "smsKindDelayed",
};

const POLL_INTERVAL_MS = 5_000;

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function SmsOutboxPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { t } = useI18n();
  const [messages, setMessages] = useState<SmsOutboxRow[]>([]);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevIdsRef = useRef<Set<string>>(new Set());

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
          const incoming = (data ?? []) as SmsOutboxRow[];
          const incomingIds = new Set(incoming.map((m) => m.id));
          const added = new Set(
            [...incomingIds].filter((id) => !prevIdsRef.current.has(id)),
          );
          prevIdsRef.current = incomingIds;
          setNewIds(added);
          setMessages(incoming);
          setError(null);
          if (added.size > 0) {
            setTimeout(() => setNewIds(new Set()), 600);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load messages.",
          );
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

  const timeNow = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-ink-900 flex flex-col items-center justify-center px-4 py-8">
      {/* Staff header at top */}
      <div className="fixed top-0 left-0 right-0 z-30">
        <StaffHeader variant="demo" />
      </div>

      <div className="pt-14 w-full flex flex-col items-center">

      {/* Phone chrome */}
      <div className="w-full max-w-[360px] bg-ink-800 rounded-[2.5rem] shadow-[0_0_80px_-10px_rgba(0,0,0,0.6)] overflow-hidden border border-ink-700 flex flex-col">

        {/* Dynamic island / status bar */}
        <div className="bg-black px-5 pt-3 pb-2 flex items-center justify-between">
          <span className="text-small text-ink-400 tabular">{timeNow}</span>
          {/* Fake island */}
          <div className="w-20 h-5 bg-black rounded-full border border-ink-700" />
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-ink-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0119 12.55M5 5a10.9 10.9 0 0114 0M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11A6 6 0 0112 15c1.29 0 2.49.41 3.47 1.11M5 12.55a11 11 0 013.08-2.14M12 20h.01" />
            </svg>
            <svg className="w-3.5 h-3.5 text-ink-400" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17 7h.01M11 7h.01M5 7h.01M17 12h.01M11 12h.01M5 12h.01M17 17h.01M11 17h.01M5 17h.01" />
            </svg>
            <div className="flex items-end gap-0.5">
              {[1, 2, 3, 4].map((b) => (
                <div
                  key={b}
                  className="bg-ink-400 rounded-sm"
                  style={{ width: 3, height: 4 + b * 2 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* App header */}
        <div className="bg-ink-800 px-5 py-4 border-b border-ink-700">
          <h1 className="text-body font-bold text-white">{t.smsOutboxTitle}</h1>
          <p className="text-small text-ink-400 mt-0.5">{t.smsOutboxSubtitle}</p>
        </div>

        {/* Message list */}
        <div
          className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[320px] max-h-[480px] bg-ink-900"
          role="log"
          aria-label={t.smsOutboxTitle}
          aria-live="polite"
        >
          {loading ? (
            <div className="text-ink-500 text-small text-center py-8">
              {t.loadingQueue}
            </div>
          ) : error ? (
            <div className="text-red-400 text-small text-center py-8" role="alert">
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-ink-500 text-small text-center py-8">
              {t.smsNoMessages}
            </div>
          ) : (
            messages.map((msg) => {
              const style = KIND_STYLES[msg.kind];
              const isNew = newIds.has(msg.id);
              return (
                <div
                  key={msg.id}
                  className={`bg-ink-700 rounded-2xl rounded-tl-md px-4 py-3 ${
                    isNew ? "animate-slide-up" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-small font-semibold rounded-full px-2.5 py-0.5 ${style.badge}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                        aria-hidden="true"
                      />
                      {t[KIND_LABEL_KEYS[msg.kind]]}
                    </span>
                    <span className="text-small text-ink-400 tabular">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                  <p className="text-small text-ink-100 leading-relaxed">
                    {msg.body}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer bar */}
        <div className="bg-ink-800 border-t border-ink-700 px-5 py-3 flex items-center justify-between">
          <span className="text-small text-ink-400">
            {messages.length} message{messages.length !== 1 ? "s" : ""}
          </span>
          <span className="inline-flex items-center gap-1.5 text-small text-green-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-dot" aria-hidden="true" />
            {t.smsOutboxSimulated}
          </span>
        </div>

        {/* Home bar */}
        <div className="bg-black pt-2 pb-4 flex justify-center">
          <div className="w-28 h-1 bg-ink-500 rounded-full" />
        </div>
      </div>
      <JudgeTourButton />
      </div>
    </div>
  );
}
