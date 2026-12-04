import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { setStatus, moveAppointment } from "../../lib/db/queue";
import { orderedWaiting } from "../../domain/queue";
import { queueApproachingSms, notifySessionDelayed } from "../../lib/sms/queue";
import { signOut } from "../../lib/auth";
import { useI18n } from "../../i18n";
import { toBengaliDigits } from "../../domain/format";
import StatusPill from "../../components/ui/StatusPill";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import BackLink from "../../components/layout/BackLink";
import JudgeTourButton from "../../components/layout/JudgeTourButton";
import type { AppointmentRow } from "../../lib/db/queue";
import type { Status } from "../../domain/queue";

const POLL_INTERVAL_MS = 5_000;

const NEXT_STATUSES: Status[] = [
  "in_room",
  "done",
  "absent",
  "report_only",
  "waiting",
];

export default function AssistantPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  const STATUS_LABELS: Record<Status, string> = {
    waiting: t.statusWaiting,
    in_room: t.statusInRoom,
    done: t.statusDone,
    absent: t.statusAbsent,
    report_only: t.statusReportOnly,
  };

  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Move dialog state
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [moveTargetId, setMoveTargetId] = useState<string | null>(null);
  const [moveBeforeId, setMoveBeforeId] = useState<string>("");
  const [moveReason, setMoveReason] = useState("");
  const [moving, setMoving] = useState(false);

  // Notify-delay state
  const [delayNote, setDelayNote] = useState("");
  const [delaySending, setDelaySending] = useState(false);
  const [delayResult, setDelayResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // FLIP animation
  const positionsRef = useRef<Map<string, number>>(new Map());
  const listRef = useRef<HTMLUListElement>(null);
  // Track recently moved IDs for badge highlight
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());

  function capturePositions() {
    if (!listRef.current) return;
    const items =
      listRef.current.querySelectorAll<HTMLLIElement>("[data-rowid]");
    items.forEach((el) => {
      positionsRef.current.set(el.dataset.rowid!, el.getBoundingClientRect().top);
    });
  }

  function applyFlip() {
    if (!listRef.current) return;
    const items =
      listRef.current.querySelectorAll<HTMLLIElement>("[data-rowid]");
    items.forEach((el) => {
      const prev = positionsRef.current.get(el.dataset.rowid!);
      if (prev === undefined) return;
      const curr = el.getBoundingClientRect().top;
      const delta = prev - curr;
      if (Math.abs(delta) < 1) return;
      el.style.transform = `translateY(${delta}px)`;
      el.style.transition = "none";
      requestAnimationFrame(() => {
        el.style.transition = "transform 300ms cubic-bezier(0.4,0,0.2,1)";
        el.style.transform = "";
      });
    });
  }

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchRows() {
    if (!sessionId) return;
    try {
      const { data, error: dbErr } = await supabase
        .from("appointments")
        .select(
          "id, session_id, token, queue_order, patient_name, patient_phone, source, status, approaching_sent, created_at",
        )
        .eq("session_id", sessionId)
        .order("queue_order", { ascending: true });

      if (dbErr) throw new Error(dbErr.message);
      capturePositions();
      setRows((data ?? []) as AppointmentRow[]);
      setError(null);
      requestAnimationFrame(applyFlip);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load queue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRows();
    intervalRef.current = setInterval(fetchRows, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  async function handleSetStatus(id: string, status: Status) {
    setActionError(null);
    try {
      await setStatus(id, status);
      if (sessionId && (status === "done" || status === "absent")) {
        await queueApproachingSms(sessionId);
      }
      await fetchRows();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Status update failed.",
      );
    }
  }

  async function handleNotifyDelay(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId) return;
    setDelaySending(true);
    setDelayResult(null);
    try {
      await notifySessionDelayed(sessionId, delayNote.trim());
      setDelayResult({ ok: true, message: t.assistantDelaySent });
      setDelayNote("");
    } catch (err) {
      setDelayResult({
        ok: false,
        message:
          err instanceof Error ? err.message : "Failed to send delay notification.",
      });
    } finally {
      setDelaySending(false);
    }
  }

  function openMoveDialog(id: string) {
    setMoveTargetId(id);
    setMoveBeforeId("");
    setMoveReason("");
    setMoveDialogOpen(true);
  }

  async function handleMove(e: React.FormEvent) {
    e.preventDefault();
    if (!moveTargetId || !moveBeforeId || !moveReason.trim()) return;
    setMoving(true);
    setActionError(null);
    try {
      await moveAppointment(moveTargetId, moveBeforeId, moveReason.trim());
      // Highlight the moved row's badge
      const id = moveTargetId;
      setHighlightedIds((prev) => new Set([...prev, id]));
      setTimeout(
        () =>
          setHighlightedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          }),
        2000,
      );
      setMoveDialogOpen(false);
      await fetchRows();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Move failed.");
    } finally {
      setMoving(false);
    }
  }

  const waitingRows = orderedWaiting(
    rows.map((r) => ({
      id: r.id,
      token: r.token,
      order: r.queue_order,
      status: r.status,
      name: r.patient_name,
    })),
  );

  const inRoomRow = rows.find((r) => r.status === "in_room");

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      // RequireAuth handles the redirect
    }
  }

  function formatToken(token: number): string {
    return bn ? `#${toBengaliDigits(String(token))}` : `#${token}`;
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Compact header for assistant */}
      <header className="sticky top-0 z-30 bg-surface-card/90 backdrop-blur-sm border-b border-ink-100">
        <div className="max-w-2xl mx-auto px-3 h-12 flex items-center justify-between gap-3">
          <span className="text-body font-bold text-brand-600 tracking-tight">
            Chamberly
          </span>
          <div className="flex items-center gap-2">
            <span className="text-small font-semibold text-ink-700">
              {t.assistantTitle}
            </span>
            <button
              onClick={handleSignOut}
              className="text-small text-ink-500 hover:text-ink-700 border border-ink-200 rounded-btn px-3 h-8 min-h-[32px] transition-colors bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              {t.assistantSignOut}
            </button>
          </div>        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-3 py-4">
        {/* Back link */}
        <div className="mb-3">
          <BackLink to="/assistant" label={bn ? "সেশন তালিকায় ফিরুন" : "Back to sessions"} />
        </div>

        {/* Notify delay */}
        <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4 mb-3">
          <h2 className="text-small font-semibold text-ink-700 mb-3">
            {t.assistantNotifyDelay}
          </h2>
          <form
            onSubmit={handleNotifyDelay}
            className="flex flex-col gap-2 sm:flex-row sm:items-start"
          >
            <input
              type="text"
              value={delayNote}
              onChange={(e) => setDelayNote(e.target.value)}
              placeholder={t.assistantDelayPlaceholder}
              className="flex-1 border border-ink-200 rounded-btn px-3 h-10 text-small text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
            />
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              loading={delaySending}
              className="sm:shrink-0"
            >
              {delaySending ? t.assistantSending : t.assistantSendDelay}
            </Button>
          </form>
          {delayResult && (
            <p
              className={`mt-2 text-small ${
                delayResult.ok ? "text-green-700" : "text-red-600"
              }`}
              role="status"
            >
              {delayResult.message}
            </p>
          )}
        </div>

        {/* Currently in room */}
        {inRoomRow && (
          <div className="bg-green-50 border border-green-200 rounded-card px-4 py-3 mb-3 flex items-center gap-3">
            <span className="text-green-700 font-bold text-body tabular">
              {formatToken(inRoomRow.token)}
            </span>
            <span className="text-green-700 flex-1 text-small">
              {inRoomRow.patient_name}
            </span>
            <StatusPill status="in_room" label={t.statusInRoom} />
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-4 py-3 text-small mb-3"
          >
            {actionError}
          </div>
        )}

        {loading ? (
          <div className="text-ink-400 text-small text-center py-10">
            {t.loadingQueue}
          </div>
        ) : error ? (
          <p className="text-red-500 text-small text-center py-10">{error}</p>
        ) : rows.length === 0 ? (
          <p className="text-ink-400 text-small text-center py-10">
            {t.assistantNoAppointments}
          </p>
        ) : (
          <ul ref={listRef} className="space-y-2">
            {rows.map((row) => {
              const isHighlighted = highlightedIds.has(row.id);
              return (
                <li
                  key={row.id}
                  data-rowid={row.id}
                  className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-body font-bold text-ink-700 w-10 tabular shrink-0">
                      {formatToken(row.token)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-small font-semibold text-ink-800 truncate">
                        {row.patient_name}
                      </p>
                      <p className="text-small text-ink-400 tabular">
                        {row.patient_phone}
                      </p>
                    </div>
                    <StatusPill
                      status={row.status}
                      label={STATUS_LABELS[row.status]}
                    />
                  </div>

                  {/* Moved badge */}
                  {row.status === "waiting" && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      {/* Placeholder: highlight when just moved */}
                      {isHighlighted && (
                        <Badge
                          variant="moved"
                          className="animate-pulse"
                        >
                          {t.movedAheadBadge}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {NEXT_STATUSES.filter((s) => s !== row.status).map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSetStatus(row.id, s)}
                        className="text-small px-3 h-9 min-h-[36px] rounded-btn border border-ink-200 text-ink-600 hover:bg-ink-50 active:bg-ink-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        → {STATUS_LABELS[s]}
                      </button>
                    ))}
                    {row.status === "waiting" && (
                      <button
                        onClick={() => openMoveDialog(row.id)}
                        className="text-small px-3 h-9 min-h-[36px] rounded-btn border border-moved-200 text-moved-600 hover:bg-moved-50 active:bg-moved-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        {t.assistantMoveUp}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-100 bg-surface-card">
        <div className="max-w-content mx-auto px-4 py-3 text-center text-small text-ink-400">
          Demo with fictional data. SMS messages are simulated.
        </div>
      </footer>
      <JudgeTourButton />

      {/* Move-with-reason dialog */}
      {moveDialogOpen && (
        <div
          className="fixed inset-0 bg-ink-900/50 flex items-end sm:items-center justify-center z-50 px-4 pb-4 sm:pb-0"
          role="dialog"
          aria-modal="true"
          aria-label={t.assistantMoveTitle}
        >
          <div className="bg-surface-card rounded-card shadow-modal w-full max-w-sm p-6 animate-slide-up">
            <h2 className="text-h2 font-bold text-ink-900 mb-5">
              {t.assistantMoveTitle}
            </h2>
            <form onSubmit={handleMove} className="space-y-4">
              <div>
                <label
                  htmlFor="move-before-select"
                  className="block text-small font-semibold text-ink-700 mb-1.5"
                >
                  {t.assistantMoveBefore}
                </label>
                <select
                  id="move-before-select"
                  required
                  value={moveBeforeId}
                  onChange={(e) => setMoveBeforeId(e.target.value)}
                  className="w-full border border-ink-200 rounded-btn px-3 h-11 text-small text-ink-900 bg-surface-card focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
                >
                  <option value="">{t.assistantMoveSelectPatient}</option>
                  {waitingRows
                    .filter((r) => r.id !== moveTargetId)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        #{bn ? toBengaliDigits(String(r.token)) : r.token} — {r.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label
                    htmlFor="move-reason"
                    className="text-small font-semibold text-ink-700"
                  >
                    {t.assistantMoveReason}{" "}
                    <span className="text-red-500">
                      {t.assistantMoveReasonRequired}
                    </span>
                  </label>
                </div>
                <div className="bg-warn-50 border border-warn-200 text-warn-700 text-small rounded-btn px-3 py-2 mb-2">
                  {t.assistantMovePrivacyNote}
                </div>
                <textarea
                  id="move-reason"
                  required
                  rows={3}
                  value={moveReason}
                  onChange={(e) => setMoveReason(e.target.value)}
                  placeholder={t.assistantMoveReasonPlaceholder}
                  className="w-full border border-ink-200 rounded-btn px-3 py-2 text-small text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition resize-none"
                />
              </div>

              {actionError && (
                <p className="text-small text-red-600" role="alert">
                  {actionError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  className="flex-1"
                  onClick={() => setMoveDialogOpen(false)}
                >
                  {t.assistantMoveCancelBtn}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={moving}
                  disabled={!moveBeforeId || !moveReason.trim()}
                  className="flex-1"
                >
                  {moving ? t.assistantMoving : t.assistantMoveConfirmBtn}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
