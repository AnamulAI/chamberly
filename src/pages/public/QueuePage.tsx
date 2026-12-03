import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { listPublicQueue } from "../../lib/db/queue";
import type { PublicQueueEntry } from "../../lib/db/queue";

const POLL_INTERVAL_MS = 5_000;

export default function QueuePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [entries, setEntries] = useState<PublicQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    async function fetchQueue() {
      try {
        const data = await listPublicQueue(sessionId!);
        if (!cancelled) {
          setEntries(data);
          setError(null);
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
  }, [sessionId]);

  const inRoom = entries.find((e) => e.status === "in_room");
  const waiting = entries.filter((e) => e.status === "waiting");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-8">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Live Queue
        </h1>

        {/* Now serving */}
        <div className="bg-white rounded-2xl shadow p-5 mb-6 text-center">
          <p className="text-sm text-gray-500 uppercase tracking-wide mb-1">
            Now serving
          </p>
          {inRoom ? (
            <p className="text-5xl font-extrabold text-green-600">
              #{inRoom.token}
            </p>
          ) : (
            <p className="text-gray-400 text-lg mt-1">
              No one is being served yet.
            </p>
          )}
        </div>

        {/* Waiting list */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              Waiting
            </h2>
          </div>

          {loading ? (
            <div className="px-5 py-6 text-center text-gray-400 text-sm">
              Loading…
            </div>
          ) : error ? (
            <div className="px-5 py-6 text-center text-red-500 text-sm">
              {error}
            </div>
          ) : waiting.length === 0 ? (
            <div className="px-5 py-6 text-center text-gray-400 text-sm">
              Queue is empty.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {waiting.map((entry) => (
                <li
                  key={entry.token}
                  className="px-5 py-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-700 w-10">
                      #{entry.token}
                    </span>
                    <span className="text-gray-600 flex-1 ml-4">
                      {entry.maskedName}
                    </span>
                    {entry.moveReason !== null && (
                      <span className="ml-2 text-xs bg-purple-100 text-purple-700 font-medium rounded-full px-2 py-0.5 shrink-0">
                        Moved ahead
                      </span>
                    )}
                  </div>
                  {entry.moveReason !== null && (
                    <p className="text-xs text-purple-600 mt-1 ml-14 leading-snug">
                      {entry.moveReason}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          Auto-refreshes every 5 seconds
        </p>
      </div>
    </div>
  );
}
