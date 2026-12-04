import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { setStatus, moveAppointment } from "../../lib/db/queue";
import { orderedWaiting } from "../../domain/queue";
import { queueApproachingSms, notifySessionDelayed } from "../../lib/sms/queue";
import { signOut } from "../../lib/auth";
import type { AppointmentRow } from "../../lib/db/queue";
import type { Status } from "../../domain/queue";

const POLL_INTERVAL_MS = 5_000;

const STATUS_LABELS: Record<Status, string> = {
  waiting: "Waiting",
  in_room: "In room",
  done: "Done",
  absent: "Absent",
  report_only: "Report only",
};

const NEXT_STATUSES: Status[] = ["in_room", "done", "absent", "report_only", "waiting"];

export default function AssistantPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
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
  const [delayResult, setDelayResult] = useState<{ ok: boolean; message: string } | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchRows() {
    if (!sessionId) return;
    try {
      const { data, error: dbErr } = await supabase
        .from("appointments")
        .select(
          "id, session_id, token, queue_order, patient_name, patient_phone, source, status, approaching_sent, created_at"
        )
        .eq("session_id", sessionId)
        .order("queue_order", { ascending: true });

      if (dbErr) throw new Error(dbErr.message);
      setRows((data ?? []) as AppointmentRow[]);
      setError(null);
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
      setActionError(err instanceof Error ? err.message : "Status update failed.");
    }
  }

  async function handleNotifyDelay(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId) return;
    setDelaySending(true);
    setDelayResult(null);
    try {
      await notifySessionDelayed(sessionId, delayNote.trim());
      setDelayResult({ ok: true, message: "Delay notification sent to all waiting patients." });
      setDelayNote("");
    } catch (err) {
      setDelayResult({
        ok: false,
        message: err instanceof Error ? err.message : "Failed to send delay notification.",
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
      setMoveDialogOpen(false);
      await fetchRows();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Move failed.");
    } finally {
      setMoving(false);
    }
  }

  // Waiting appointments in order (for move-before selector)
  const waitingRows = orderedWaiting(
    rows.map((r) => ({
      id: r.id,
      token: r.token,
      order: r.queue_order,
      status: r.status,
      name: r.patient_name,
    }))
  );

  const inRoomRow = rows.find((r) => r.status === "in_room");

  async function handleSignOut() {
    try {
      await signOut();
    } catch {
      // Navigation will happen via the RequireAuth redirect; swallow the error.
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 px-3 py-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-800">Assistant View</h1>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-3 py-1.5 transition-colors"
          >
            Sign out
          </button>
        </div>

        {/* Notify delay */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-4 mb-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Notify delay</h2>
          <form onSubmit={handleNotifyDelay} className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <input
              type="text"
              value={delayNote}
              onChange={(e) => setDelayNote(e.target.value)}
              placeholder="Short note for patients (optional)"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <button
              type="submit"
              disabled={delaySending}
              className="sm:shrink-0 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-200 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
            >
              {delaySending ? "Sending…" : "Send delay notice"}
            </button>
          </form>
          {delayResult && (
            <p
              className={`mt-2 text-sm ${
                delayResult.ok ? "text-green-700" : "text-red-600"
              }`}
            >
              {delayResult.message}
            </p>
          )}
        </div>

        {/* Currently in room */}
        {inRoomRow && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-4 flex items-center gap-3">
            <span className="text-green-700 font-bold text-lg">
              #{inRoomRow.token}
            </span>
            <span className="text-green-700 flex-1">{inRoomRow.patient_name}</span>
            <span className="text-xs bg-green-200 text-green-800 rounded-full px-2 py-0.5">
              In room
            </span>
          </div>
        )}

        {actionError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
            {actionError}
          </div>
        )}

        {loading ? (
          <p className="text-gray-400 text-sm text-center py-8">Loading…</p>
        ) : error ? (
          <p className="text-red-500 text-sm text-center py-8">{error}</p>
        ) : rows.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">
            No appointments in this session.
          </p>
        ) : (
          <ul className="space-y-2">
            {rows.map((row) => (
              <li
                key={row.id}
                className="bg-white rounded-xl shadow-sm px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base font-semibold text-gray-700 w-8">
                    #{row.token}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {row.patient_name}
                    </p>
                    <p className="text-xs text-gray-400">{row.patient_phone}</p>
                  </div>
                  <span
                    className={`text-xs rounded-full px-2 py-0.5 font-medium ${
                      row.status === "in_room"
                        ? "bg-green-100 text-green-700"
                        : row.status === "done"
                        ? "bg-gray-100 text-gray-500"
                        : row.status === "absent"
                        ? "bg-red-100 text-red-600"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {STATUS_LABELS[row.status]}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {NEXT_STATUSES.filter((s) => s !== row.status).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSetStatus(row.id, s)}
                      className="text-xs px-3 py-1 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      → {STATUS_LABELS[s]}
                    </button>
                  ))}
                  {row.status === "waiting" && (
                    <button
                      onClick={() => openMoveDialog(row.id)}
                      className="text-xs px-3 py-1 rounded-full border border-orange-300 text-orange-600 hover:bg-orange-50 transition-colors"
                    >
                      Move up
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Move-with-reason dialog */}
      {moveDialogOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-4 sm:pb-0">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Move patient</h2>
            <form onSubmit={handleMove} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Move before
                </label>
                <select
                  required
                  value={moveBeforeId}
                  onChange={(e) => setMoveBeforeId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  <option value="">Select a patient…</option>
                  {waitingRows
                    .filter((r) => r.id !== moveTargetId)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        #{r.token} — {r.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-2">
                  Everyone in the queue can see this reason. Do not write medical details or full names.
                </p>
                <textarea
                  required
                  rows={3}
                  value={moveReason}
                  onChange={(e) => setMoveReason(e.target.value)}
                  placeholder="e.g. Patient is elderly and needs priority"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
              </div>

              {actionError && (
                <p className="text-sm text-red-600">{actionError}</p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMoveDialogOpen(false)}
                  className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={moving || !moveBeforeId || !moveReason.trim()}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-200 text-white font-semibold rounded-lg py-2 text-sm transition-colors"
                >
                  {moving ? "Moving…" : "Confirm move"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
