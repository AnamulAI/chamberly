import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CalendarDays, Search, Users } from "lucide-react";
import { listPublicQueue } from "../../lib/db/queue";
import { listOpenSessions, getSessionStatus } from "../../lib/db/sessions";
import { getChamberById, getSchedulesByChamberId } from "../../lib/db/doctors";
import { estimateEta } from "../../domain/queue/eta";
import { useI18n } from "../../i18n";
import { toBengaliDigits, formatTimeRange } from "../../domain/format";
import PageShell from "../../components/ui/PageShell";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import LiveDot from "../../components/ui/LiveDot";
import Badge from "../../components/ui/Badge";
import PageHeader from "../../components/layout/PageHeader";
import Button from "../../components/ui/Button";
import SessionStatusBanner from "../../components/ui/SessionStatusBanner";
import type { PublicQueueEntry } from "../../lib/db/queue";
import type { Chamber } from "../../lib/db/doctors";
import type { SessionWithChamber, SessionStatus } from "../../lib/db/sessions";
import { useDoctorBrand } from "../../lib/useDoctorBrand";
import { useDemoLinks } from "../../lib/demoLinks";

const POLL_INTERVAL_MS = 5_000;
const AVG_MIN_FALLBACK = 15;

// ---------------------------------------------------------------------------
// localStorage helpers (safe — never throw)
// ---------------------------------------------------------------------------

function lsGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function lsSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function useSeconds() {
  const [secs, setSecs] = useState(0);
  const ref = useRef(0);
  function reset() {
    ref.current = 0;
    setSecs(0);
  }
  useEffect(() => {
    const id = setInterval(() => {
      ref.current += 1;
      setSecs(ref.current);
    }, 1_000);
    return () => clearInterval(id);
  }, []);
  return { secs, reset };
}

// ---------------------------------------------------------------------------
// Find My Serial
// ---------------------------------------------------------------------------

interface FindMySerialProps {
  entries: PublicQueueEntry[];
  waiting: PublicQueueEntry[];
  sessionId: string;
  lang: "bn" | "en";
  t: {
    findMySerialLabel: string;
    findMySerialPlaceholder: string;
    findMySerialButton: string;
    findMySerialYouAre: string;
    findMySerialNumber: string;
    findMySerialAhead: string;
    findMySerialOneAhead: string;
    findMySerialNoneAhead: string;
    findMySerialEta: string;
    findMySerialInRoom: string;
    findMySerialDone: string;
    findMySerialAbsent: string;
    findMySerialNotFound: string;
  };
  getEtaStr: (position: number) => string | null;
  /** If non-null, pre-fill the input with this token and immediately search. */
  initialToken: number | null;
  onTokenChange: (token: number | null) => void;
}

function FindMySerial({
  entries,
  waiting,
  sessionId,
  lang,
  t,
  getEtaStr,
  initialToken,
  onTokenChange,
}: FindMySerialProps) {
  const bn = lang === "bn";
  const lsKey = `chamberly_token_${sessionId}`;

  const [inputValue, setInputValue] = useState<string>(() => {
    if (initialToken !== null) return String(initialToken);
    const stored = lsGet(lsKey);
    return stored ?? "";
  });
  const [searched, setSearched] = useState<number | null>(() => {
    if (initialToken !== null) return initialToken;
    const stored = lsGet(lsKey);
    return stored ? Number(stored) : null;
  });
  const resultRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLElement | null>(null);

  // When entries update, scroll to the highlighted row
  useEffect(() => {
    if (searched === null) return;
    // Let the DOM settle then scroll
    const id = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-token="${searched}"]`);
      if (el) {
        rowRef.current = el;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
    return () => clearTimeout(id);
  }, [searched, entries]);

  function doSearch(raw: string) {
    const num = parseInt(raw, 10);
    if (isNaN(num) || num < 1) return;
    setSearched(num);
    lsSet(lsKey, String(num));
    onTokenChange(num);
    // Scroll result card into view after a tick
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    doSearch(inputValue);
  }

  // Resolve what we know about the searched token
  const foundEntry = searched !== null ? entries.find((e) => e.token === searched) : null;

  // Position in waiting list (0-indexed)
  const waitingIdx = foundEntry?.status === "waiting"
    ? waiting.findIndex((e) => e.token === searched)
    : -1;
  const ahead = waitingIdx >= 0 ? waitingIdx : 0;
  const etaStr = waitingIdx >= 0 ? getEtaStr(waitingIdx) : null;

  // Format token number
  const tokenDisplay = searched !== null
    ? (bn ? `#${toBengaliDigits(String(searched))}` : `#${searched}`)
    : null;

  // Ahead count display
  function aheadDisplay(n: number): string {
    return bn ? toBengaliDigits(String(n)) : String(n);
  }

  return (
    <div className="mb-5">
      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4"
        aria-label={t.findMySerialLabel}
      >
        <label
          htmlFor="find-serial-input"
          className="block text-small font-semibold text-ink-700 mb-2"
        >
          {t.findMySerialLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="find-serial-input"
            type="number"
            min="1"
            inputMode="numeric"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.findMySerialPlaceholder}
            className="flex-1 border border-ink-200 rounded-btn px-3 h-11 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition tabular"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-btn bg-brand-600 text-white text-small font-semibold hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 active:scale-95 transition-all shrink-0"
          >
            <Search size={16} strokeWidth={1.75} aria-hidden="true" />
            {t.findMySerialButton}
          </button>
        </div>
      </form>

      {/* Result card */}
      {searched !== null && (
        <div ref={resultRef} className="mt-2 animate-fade-in">
          {!foundEntry ? (
            <div
              role="status"
              className="bg-warn-50 border border-warn-200 rounded-card px-4 py-3 text-small text-ink-700"
            >
              {t.findMySerialNotFound}
            </div>
          ) : foundEntry.status === "in_room" ? (
            <div
              role="status"
              className="bg-green-50 border border-green-200 rounded-card px-4 py-3 text-small text-ink-700 font-semibold"
            >
              <span className="text-brand-700">{tokenDisplay}</span>{" "}
              {t.findMySerialInRoom}
            </div>
          ) : foundEntry.status === "done" ? (
            <div
              role="status"
              className="bg-ink-50 border border-ink-200 rounded-card px-4 py-3 text-small text-ink-500"
            >
              <span className="font-semibold">{tokenDisplay}</span>{" "}
              {t.findMySerialDone}
            </div>
          ) : foundEntry.status === "absent" ? (
            <div
              role="status"
              className="bg-red-50 border border-red-200 rounded-card px-4 py-3 text-small text-red-700"
            >
              <span className="font-semibold">{tokenDisplay}</span>{" "}
              {t.findMySerialAbsent}
            </div>
          ) : (
            /* waiting (and report_only treated as waiting for display) */
            <div
              role="status"
              className="bg-brand-50 border border-brand-200 rounded-card px-4 py-4 text-small text-ink-700 space-y-1"
            >
              <p className="font-semibold text-brand-700 text-body">
                {t.findMySerialYouAre}{" "}
                <span className="tabular">{tokenDisplay}</span>.
              </p>
              {ahead === 0 ? (
                <p className="font-semibold text-green-700">{t.findMySerialNoneAhead}</p>
              ) : (
                <p>
                  <span className="font-bold tabular text-ink-900">{aheadDisplay(ahead)}</span>{" "}
                  {ahead === 1 ? t.findMySerialOneAhead : t.findMySerialAhead}
                </p>
              )}
              {etaStr && (
                <p className="text-ink-500">
                  {t.findMySerialEta}:{" "}
                  <span className="font-semibold text-brand-700 tabular">{etaStr}</span>
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Now Serving
// ---------------------------------------------------------------------------

function NowServing({
  token,
  label,
  emptyLabel,
  lang,
}: {
  token: number | null;
  label: string;
  emptyLabel: string;
  lang: "bn" | "en";
}) {
  const [displayed, setDisplayed] = useState(token);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (token === displayed) return;
    setVisible(false);
    const id = setTimeout(() => {
      setDisplayed(token);
      setVisible(true);
    }, 200);
    return () => clearTimeout(id);
  }, [token, displayed]);

  const tokenStr =
    displayed !== null
      ? lang === "bn"
        ? `#${toBengaliDigits(String(displayed))}`
        : `#${displayed}`
      : null;

  return (
    <div className="bg-surface-card rounded-card border border-ink-100 shadow-card p-6 mb-5 text-center">
      <p className="text-small text-ink-400 uppercase tracking-wide mb-2 font-semibold">
        {label}
      </p>
      <div
        className="transition-opacity duration-200"
        style={{ opacity: visible ? 1 : 0 }}
      >
        {tokenStr ? (
          <p className="text-[56px] leading-none font-extrabold text-brand-600 tabular">
            {tokenStr}
          </p>
        ) : (
          <p className="text-body text-ink-400 py-4">{emptyLabel}</p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Queue row (with inline move-reason below)
// ---------------------------------------------------------------------------

interface RowProps {
  entry: PublicQueueEntry;
  isNew: boolean;
  etaStr: string | null;
  lang: "bn" | "en";
  t: { movedAheadBadge: string };
  highlighted: boolean;
}

function QueueRow({ entry, isNew, etaStr, lang, t, highlighted }: RowProps) {
  const bn = lang === "bn";
  const tokenStr = bn
    ? `#${toBengaliDigits(String(entry.token))}`
    : `#${entry.token}`;

  return (
    <>
      <li
        data-token={entry.token}
        className={`flex items-center gap-3 px-5 py-3.5 transition-colors duration-300 ${isNew ? "animate-slide-up" : ""} ${highlighted ? "bg-brand-50 ring-1 ring-brand-200 ring-inset" : ""}`}
      >
        <span className="text-body font-bold text-brand-600 w-14 tabular shrink-0">
          {tokenStr}
        </span>
        <span className="text-small text-ink-700 flex-1 min-w-0 truncate">
          {entry.maskedName}
        </span>
        {etaStr && (
          <span className="text-small text-ink-400 tabular shrink-0">{etaStr}</span>
        )}
        {entry.moveReason !== null && (
          <Badge variant="moved" className="shrink-0">
            {t.movedAheadBadge}
          </Badge>
        )}
      </li>
      {/* Inline move reason directly beneath this row */}
      {entry.moveReason !== null && (
        <li
          aria-hidden="false"
          className="px-5 pb-2.5 -mt-1 border-b border-ink-50 last:border-0"
        >
          <p className="text-small text-moved-600 leading-snug pl-14">
            {entry.moveReason}
          </p>
        </li>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Chamber header card
// ---------------------------------------------------------------------------

function ChamberHeader({
  session,
  chamber,
  lang,
}: {
  session: SessionWithChamber;
  chamber: Chamber | null;
  lang: "bn" | "en";
}) {
  const bn = lang === "bn";

  const dateStr = session.session_date
    ? new Date(session.session_date).toLocaleDateString(bn ? "bn-BD" : "en-GB", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Dhaka",
      })
    : "";

  return (
    <div className="bg-gradient-to-r from-brand-700 to-brand-600 rounded-card px-5 py-4 mb-5 text-white">
      <h1 className="text-h1 font-bold mb-0.5">{session.chamber_name}</h1>
      {dateStr && (
        <div className="flex items-center gap-1.5 text-small text-brand-100">
          <CalendarDays size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{dateStr}</span>
        </div>
      )}
      {chamber && session.start_time && (
        <div className="flex items-center gap-1.5 text-small text-brand-100 mt-0.5">
          <Users size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {bn
              ? `প্রতিদিন ${toBengaliDigits(String(chamber.daily_cap))} জন পর্যন্ত`
              : `Up to ${chamber.daily_cap} patients/day`}
          </span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function QueuePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [searchParams] = useSearchParams();
  const { lang, t } = useI18n();
  const { secs, reset } = useSeconds();
  const brand = useDoctorBrand();
  const demoLinks = useDemoLinks();
  const bn = lang === "bn";

  const [entries, setEntries] = useState<PublicQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTokens, setNewTokens] = useState<Set<number>>(new Set());

  // "Find my serial" tracked token
  const urlToken = searchParams.get("token");
  const [trackedToken, setTrackedToken] = useState<number | null>(() => {
    if (urlToken) {
      const n = parseInt(urlToken, 10);
      return isNaN(n) ? null : n;
    }
    return null;
  });

  // Session metadata
  const [session, setSession] = useState<SessionWithChamber | null>(null);
  const [chamber, setChamber] = useState<Chamber | null>(null);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);

  // FLIP refs
  const positionsRef = useRef<Map<number, number>>(new Map());
  const listRef = useRef<HTMLUListElement>(null);
  const prevTokensRef = useRef<Set<number>>(new Set());

  // Load session metadata once
  useEffect(() => {
    if (!sessionId) return;
    listOpenSessions()
      .then((sessions) => {
        const found = sessions.find((s) => s.id === sessionId) ?? null;
        setSession(found);
        if (found?.chamber_id) {
          Promise.all([
            getChamberById(found.chamber_id),
            getSchedulesByChamberId(found.chamber_id),
          ])
            .then(([ch]) => setChamber(ch))
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, [sessionId]);

  function applyFlip() {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll<HTMLLIElement>("[data-token]");
    items.forEach((el) => {
      const token = Number(el.dataset.token);
      const prevTop = positionsRef.current.get(token);
      if (prevTop === undefined) return;
      const currTop = el.getBoundingClientRect().top;
      const delta = prevTop - currTop;
      if (Math.abs(delta) < 1) return;
      el.style.transform = `translateY(${delta}px)`;
      el.style.transition = "none";
      requestAnimationFrame(() => {
        el.style.transition = "transform 300ms cubic-bezier(0.4,0,0.2,1)";
        el.style.transform = "";
      });
    });
  }

  function capturePositions() {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll<HTMLLIElement>("[data-token]");
    items.forEach((el) => {
      positionsRef.current.set(
        Number(el.dataset.token),
        el.getBoundingClientRect().top,
      );
    });
  }

  function updateEntries(data: PublicQueueEntry[]) {
    capturePositions();
    const incoming = new Set(data.map((e) => e.token));
    const added = new Set(
      [...incoming].filter((tk) => !prevTokensRef.current.has(tk)),
    );
    prevTokensRef.current = incoming;
    setNewTokens(added);
    setEntries(data);
    requestAnimationFrame(applyFlip);
    if (added.size > 0) {
      setTimeout(() => setNewTokens(new Set()), 400);
    }
  }

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    async function fetchQueue() {
      try {
        const [data, status] = await Promise.all([
          listPublicQueue(sessionId!),
          getSessionStatus(sessionId!),
        ]);
        if (!cancelled) {
          updateEntries(data);
          setSessionStatus(status);
          setError(null);
          reset();
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load queue.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchQueue();
    const interval = setInterval(fetchQueue, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const inRoom = entries.find((e) => e.status === "in_room");
  const waiting = entries.filter((e) => e.status === "waiting");

  // ETA per waiting row
  const avgMin = chamber?.avg_minutes ?? AVG_MIN_FALLBACK;
  const sessionStartStr = session?.start_time
    ? `${session.session_date}T${session.start_time}`
    : null;

  function getEtaStr(position: number): string | null {
    if (!sessionStartStr) return null;
    const sessionStart = new Date(sessionStartStr);
    const eta = estimateEta(new Date(), sessionStart, position, avgMin);
    return eta.toLocaleTimeString(bn ? "bn-BD" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Dhaka",
    });
  }

  const navItems = [
    { label: bn ? "মূল পাতা" : "Home", to: "/" },
    { label: bn ? "পরিচিতি" : "About", to: "/#about" },
    { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
    { label: bn ? "লাইভ কিউ" : "Live Queue", to: demoLinks.queue },
  ];
  const brandName = brand ? (bn ? brand.doctor.name_bn : brand.doctor.name_en) : "";
  const brandMonogram = brand?.doctor.profile?.brand?.monogram ?? "";

  const siteHeader = (
    <SiteHeader
      doctorName={brandName}
      monogram={brandMonogram}
      navItems={navItems}
      firstChamberId={session?.chamber_id}
    />
  );

  const siteFooter = (
    <SiteFooter doctor={brand?.doctor ?? null} chambers={brand?.chambers ?? (chamber ? [chamber] : [])} />
  );

  return (
    <PageShell header={siteHeader} footer={siteFooter}>
      {/* Premium page header – full width */}
      <PageHeader
        backTo="/"
        backLabel={bn ? "মূল পাতায় ফিরুন" : "Back to home"}
        title={session?.chamber_name ?? t.liveQueueTitle}
        subtitle={
          session?.session_date
            ? new Date(session.session_date).toLocaleDateString(
                bn ? "bn-BD" : "en-GB",
                { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Dhaka" }
              )
            : undefined
        }
        crumbs={[
          { label: bn ? "মূল পাতা" : "Home", to: "/" },
          { label: bn ? "লাইভ কিউ" : "Live Queue" },
        ]}
      />

      <div className="max-w-md mx-auto px-4 py-8 animate-fade-in">

        {/* Live dot */}
        {!loading && (
          <div className="flex items-center justify-between mb-5">
            <span className="text-small font-semibold text-ink-600 uppercase tracking-wide">
              {t.liveQueueTitle}
            </span>
            <LiveDot
              secondsAgo={secs}
              label={bn ? "লাইভ" : "Live"}
              agoSuffix={bn ? "আগে আপডেট" : "ago"}
            />
          </div>
        )}

        {/* Session status banner */}
        {!loading && sessionStatus && (
          <div className="mb-5">
            <SessionStatusBanner
              sessionStatus={sessionStatus}
              secondsAgo={secs}
            />
          </div>
        )}

        {/* Find my serial */}
        {!loading && (
          <FindMySerial
            entries={entries}
            waiting={waiting}
            sessionId={sessionId ?? ""}
            lang={lang}
            t={t}
            getEtaStr={getEtaStr}
            initialToken={trackedToken}
            onTokenChange={setTrackedToken}
          />
        )}

        {/* Now serving */}
        <NowServing
          token={inRoom?.token ?? null}
          label={t.nowServingLabel}
          emptyLabel={t.noOneServed}
          lang={lang}
        />

        {/* Waiting list */}
        <div className="bg-surface-card rounded-card border border-ink-100 shadow-card overflow-hidden">
          <div className="px-5 py-3 border-b border-ink-100 flex items-center justify-between">
            <h2 className="text-small font-semibold text-ink-600 uppercase tracking-wide">
              {t.waitingLabel}
            </h2>
            {!loading && waiting.length > 0 && (
              <span className="text-small font-semibold text-ink-400 tabular">
                {bn ? toBengaliDigits(String(waiting.length)) : waiting.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className="px-5 py-8 text-center text-ink-400 text-small">
              {t.loadingQueue}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="px-5 py-8 text-center text-red-600 text-small"
            >
              {error}
            </div>
          ) : waiting.length === 0 ? (
            <div className="px-5 py-8 text-center text-ink-400 text-small">
              {t.queueEmpty}
            </div>
          ) : (
            <ul
              ref={listRef}
              className="divide-y divide-ink-100"
              aria-label={t.waitingLabel}
            >
              {waiting.map((entry, idx) => (
                <QueueRow
                  key={entry.token}
                  entry={entry}
                  isNew={newTokens.has(entry.token)}
                  etaStr={getEtaStr(idx)}
                  lang={lang}
                  t={{ movedAheadBadge: t.movedAheadBadge }}
                  highlighted={trackedToken === entry.token}
                />
              ))}
            </ul>
          )}
        </div>

        <p className="text-small text-ink-400 text-center mt-4">
          {t.autoRefreshNote}
        </p>

        {/* Book and back-to-doctor links */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          {session?.chamber_id && (
            <Link to={`/book/${session.chamber_id}`} className="flex-1">
              <Button variant="primary" className="w-full">
                {t.bookSerialButton}
              </Button>
            </Link>
          )}
          <Link to="/" className="flex-1">
            <Button variant="secondary" className="w-full">
              {bn ? "ডাক্তারের পাতায় যান" : "Back to doctor"}
            </Button>
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
