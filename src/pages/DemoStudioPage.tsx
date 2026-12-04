import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MonitorPlay } from "lucide-react";
import { listOpenSessions } from "../lib/db/sessions";
import { useI18n } from "../i18n";
import BackLink from "../components/layout/BackLink";
import JudgeTourButton from "../components/layout/JudgeTourButton";
import type { SessionWithChamber } from "../lib/db/sessions";

interface Pane {
  title: string;
  titleBn: string;
  src: string;
}

function IframePane({
  title,
  src,
}: {
  title: string;
  src: string;
}) {
  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      {/* Pane title bar */}
      <div className="bg-ink-800 border-b border-ink-700 px-3 py-2 flex items-center gap-2 shrink-0">
        <MonitorPlay
          size={16}
          strokeWidth={1.75}
          className="text-brand-400 shrink-0"
          aria-hidden="true"
        />
        <span className="text-small font-semibold text-ink-100 truncate">
          {title}
        </span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-small text-ink-400 hover:text-brand-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded shrink-0"
          aria-label={`Open ${title} in new tab`}
        >
          ↗
        </a>
      </div>
      {/* iframe */}
      <iframe
        src={src}
        title={title}
        className="flex-1 w-full border-0 bg-surface"
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      />
    </div>
  );
}

export default function DemoStudioPage() {
  const { sessionId: paramSessionId } = useParams<{ sessionId?: string }>();
  const { lang } = useI18n();
  const bn = lang === "bn";

  // If no sessionId in URL, resolve the first open session
  const [resolvedSessionId, setResolvedSessionId] = useState<string | null>(
    paramSessionId ?? null,
  );
  const [loading, setLoading] = useState(!paramSessionId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paramSessionId) return;
    listOpenSessions()
      .then((sessions: SessionWithChamber[]) => {
        const first = sessions[0];
        if (first) {
          setResolvedSessionId(first.id);
        } else {
          setError(
            bn
              ? "কোনো খোলা সেশন নেই।"
              : "No open sessions right now.",
          );
        }
      })
      .catch((err: Error) =>
        setError(err.message ?? "Failed to load sessions."),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramSessionId]);

  const origin = window.location.origin;

  const panes: Pane[] = resolvedSessionId
    ? [
        {
          title: bn ? "সহকারী ভিউ" : "Assistant view",
          titleBn: "সহকারী ভিউ",
          src: `${origin}/assistant/${resolvedSessionId}`,
        },
        {
          title: bn ? "লাইভ কিউ" : "Live queue",
          titleBn: "লাইভ কিউ",
          src: `${origin}/q/${resolvedSessionId}`,
        },
        {
          title: bn ? "ডেমো ফোন" : "Demo phone",
          titleBn: "ডেমো ফোন",
          src: `${origin}/demo/sms/${resolvedSessionId}`,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-ink-900 flex flex-col">
      {/* Studio header */}
      <header className="shrink-0 bg-ink-900 border-b border-ink-700 px-4 h-12 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MonitorPlay
            size={20}
            strokeWidth={1.75}
            className="text-brand-400"
            aria-hidden="true"
          />
          <span className="text-body font-bold text-white tracking-tight">
            {bn ? "ডেমো স্টুডিও" : "Demo studio"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <BackLink
            to="/demo"
            label={bn ? "ট্যুরে ফিরুন" : "Back to judge tour"}
          />
        </div>
      </header>

      {/* Content */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center text-ink-400 text-small">
          {bn ? "লোড হচ্ছে…" : "Loading…"}
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-card px-6 py-5 text-center max-w-sm">
            <p className="text-body font-semibold mb-2">
              {bn ? "সেশন পাওয়া যায়নি" : "Session not found"}
            </p>
            <p className="text-small">{error}</p>
          </div>
        </div>
      ) : (
        /*
         * On desktop (md+): three panes side by side.
         * On phones: stacked vertically, each pane is a fixed height.
         */
        <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-ink-700 overflow-hidden">
          {panes.map((pane) => (
            <IframePane key={pane.src} title={pane.title} src={pane.src} />
          ))}
        </div>
      )}

      {/* Phone: stack uses min-height so each pane is usable */}
      <style>{`
        @media (max-width: 767px) {
          .flex-col > .flex-1.min-h-0 {
            min-height: 460px;
          }
        }
      `}</style>

      <JudgeTourButton />
    </div>
  );
}
