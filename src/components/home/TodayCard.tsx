import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listPublicQueue } from "../../lib/db/queue";
import { getOpenSessionForChamber, getSessionStatus } from "../../lib/db/sessions";
import { useI18n } from "../../i18n";
import { toBengaliDigits } from "../../domain/format";
import LiveDot from "../ui/LiveDot";
import SessionStatusBanner from "../ui/SessionStatusBanner";
import type { SessionWithChamber, SessionStatus } from "../../lib/db/sessions";

interface Props {
  /** Array of chamber IDs to scan for a live session. */
  chamberIds: string[];
}

interface LiveState {
  sessionId: string;
  chamberName: string;
  nowServing: number | null;
  waiting: number;
}

const POLL_MS = 5_000;

function useSeconds() {
  const [secs, setSecs] = useState(0);
  function reset() { setSecs(0); }
  useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1_000);
    return () => clearInterval(id);
  }, []);
  return { secs, reset };
}

export default function TodayCard({ chamberIds }: Props) {
  const { lang, t } = useI18n();
  const bn = lang === "bn";
  const { secs, reset } = useSeconds();

  const [live, setLive] = useState<LiveState | null>(null);
  const [session, setSession] = useState<SessionWithChamber | null>(null);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchAll() {
    // Find the first open session across all chambers
    let found: SessionWithChamber | null = null;
    for (const id of chamberIds) {
      const s = await getOpenSessionForChamber(id);
      if (s) { found = s; break; }
    }
    setSession(found);

    if (!found) {
      setLive(null);
      setSessionStatus(null);
      setLoading(false);
      reset();
      return;
    }

    const [entries, status] = await Promise.all([
      listPublicQueue(found.id),
      getSessionStatus(found.id),
    ]);
    setSessionStatus(status);

    const inRoom = entries.find((e) => e.status === "in_room");
    const waiting = entries.filter((e) => e.status === "waiting").length;

    setLive({
      sessionId: found.id,
      chamberName: found.chamber_name,
      nowServing: inRoom?.token ?? null,
      waiting,
    });
    setLoading(false);
    reset();
  }

  useEffect(() => {
    if (chamberIds.length === 0) { setLoading(false); return; }
    fetchAll();
    const id = setInterval(fetchAll, POLL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chamberIds.join(",")]);

  const fmt = (n: number) => bn ? toBengaliDigits(String(n)) : String(n);

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-brand-100 shadow-card p-4 min-w-[200px]">
      <div className="flex items-center justify-between mb-3 gap-2">
        <span className="text-small font-semibold text-ink-700">{t.todayCardTitle}</span>
        {!loading && live && (
          <LiveDot secondsAgo={secs} label={bn ? "লাইভ" : "Live"} agoSuffix={bn ? "আগে" : "ago"} />
        )}
      </div>

      {loading ? (
        <div className="h-10 bg-ink-100 rounded animate-pulse" />
      ) : !live ? (
        <p className="text-small text-ink-400">{t.todayCardNoSession}</p>
      ) : (
        <>
          <p className="text-small text-ink-500 mb-2 truncate">{live.chamberName}</p>

          {/* Session status banner inside the card */}
          {sessionStatus && (
            <div className="mb-3">
              <SessionStatusBanner sessionStatus={sessionStatus} secondsAgo={secs} />
            </div>
          )}

          <div className="flex items-baseline gap-3 mb-3">
            <div>
              <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wide leading-none mb-0.5">
                {t.todayCardNowServing}
              </p>
              <p className="text-[32px] leading-none font-extrabold text-brand-600 tabular">
                {live.nowServing !== null ? `#${fmt(live.nowServing)}` : "—"}
              </p>
            </div>
            <div className="border-l border-ink-100 pl-3">
              <p className="text-[10px] font-semibold text-ink-400 uppercase tracking-wide leading-none mb-0.5">
                {t.todayCardWaiting}
              </p>
              <p className="text-2xl font-bold text-ink-700 tabular">
                {fmt(live.waiting)}
              </p>
            </div>
          </div>
          <Link
            to={`/q/${live.sessionId}`}
            className="block text-center text-small font-semibold text-brand-600 hover:text-brand-800 transition-colors"
          >
            {t.todayCardViewQueue} →
          </Link>
        </>
      )}
    </div>
  );
}
