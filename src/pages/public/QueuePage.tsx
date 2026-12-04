import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { listPublicQueue } from "../../lib/db/queue";
import { useI18n } from "../../i18n";
import { toBengaliDigits } from "../../domain/format";
import PageShell from "../../components/ui/PageShell";
import LiveDot from "../../components/ui/LiveDot";
import Badge from "../../components/ui/Badge";
import BackLink from "../../components/layout/BackLink";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import type { PublicQueueEntry } from "../../lib/db/queue";

const POLL_INTERVAL_MS = 5_000;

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
// Animated queue list (FLIP)
// ---------------------------------------------------------------------------

interface RowProps {
  entry: PublicQueueEntry;
  isNew: boolean;
  lang: "bn" | "en";
  t: { movedAheadBadge: string; tokenLabel: string };
}

function QueueRow({ entry, isNew, lang, t }: RowProps) {
  const bn = lang === "bn";
  const tokenStr = bn
    ? `#${toBengaliDigits(String(entry.token))}`
    : `#${entry.token}`;

  return (
    <li
      data-token={entry.token}
      className={`flex items-center gap-3 px-5 py-3.5 ${isNew ? "animate-slide-up" : ""}`}
    >
      <span className="text-body font-bold text-brand-600 w-14 tabular shrink-0">
        {tokenStr}
      </span>
      <span className="text-small text-ink-700 flex-1 min-w-0 truncate">
        {entry.maskedName}
      </span>
      {entry.moveReason !== null && (
        <Badge variant="moved" className="shrink-0">
          {t.movedAheadBadge}
        </Badge>
      )}
    </li>
  );
}

// ---------------------------------------------------------------------------
// Now Serving animation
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
    // Fade out → update → fade in (matches 200 ms animation)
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
// Main page
// ---------------------------------------------------------------------------

export default function QueuePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { lang, t } = useI18n();
  const { secs, reset } = useSeconds();

  const [entries, setEntries] = useState<PublicQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTokens, setNewTokens] = useState<Set<number>>(new Set());

  // FLIP refs — keyed by token
  const positionsRef = useRef<Map<number, number>>(new Map());
  const listRef = useRef<HTMLUListElement>(null);

  // Track prev tokens to detect new additions
  const prevTokensRef = useRef<Set<number>>(new Set());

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

    // After DOM update, run FLIP
    requestAnimationFrame(applyFlip);

    // Clear "new" flag after animation completes
    if (added.size > 0) {
      setTimeout(() => setNewTokens(new Set()), 400);
    }
  }

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    async function fetchQueue() {
      try {
        const data = await listPublicQueue(sessionId!);
        if (!cancelled) {
          updateEntries(data);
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

  const bn = lang === "bn";

  return (
    <PageShell showLangToggle>
      <div className="max-w-md mx-auto px-4 py-8 animate-fade-in">
        {/* Breadcrumb + back */}
        <div className="flex flex-col gap-1 mb-5">
          <BackLink to="/" label={bn ? "মূল পাতায় ফিরুন" : "Back to home"} />
          <Breadcrumbs
            crumbs={[
              { label: bn ? "মূল পাতা" : "Home", to: "/" },
              { label: bn ? "লাইভ কিউ" : "Live Queue" },
            ]}
          />
        </div>

        {/* Title row */}
        <div className="flex items-center justify-between mb-5 gap-3">
          <h1 className="text-h1 font-bold text-ink-900">
            {t.liveQueueTitle}
          </h1>
          {!loading && (
            <LiveDot
              secondsAgo={secs}
              label={bn ? "লাইভ" : "Live"}
              agoSuffix={bn ? "আগে আপডেট" : "ago"}
            />
          )}
        </div>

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
                {bn
                  ? toBengaliDigits(String(waiting.length))
                  : waiting.length}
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
              {waiting.map((entry) => (
                <QueueRow
                  key={entry.token}
                  entry={entry}
                  isNew={newTokens.has(entry.token)}
                  lang={lang}
                  t={{ movedAheadBadge: t.movedAheadBadge, tokenLabel: t.tokenLabel }}
                />
              ))}
            </ul>
          )}
        </div>

        {/* Move reason detail — shown below any moved row */}
        {waiting.some((e) => e.moveReason !== null) && (
          <div className="mt-3 space-y-1">
            {waiting
              .filter((e) => e.moveReason !== null)
              .map((e) => (
                <p
                  key={e.token}
                  className="text-small text-moved-600 leading-snug px-1"
                >
                  <span className="font-semibold tabular">
                    #{bn ? toBengaliDigits(String(e.token)) : e.token}
                  </span>{" "}
                  — {e.moveReason}
                </p>
              ))}
          </div>
        )}

        <p className="text-small text-ink-400 text-center mt-4">
          {t.autoRefreshNote}
        </p>
      </div>
    </PageShell>
  );
}
