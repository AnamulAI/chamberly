import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listOpenSessions } from "../lib/db/sessions";
import type { SessionWithChamber } from "../lib/db/sessions";

function formatTime(time: string): string {
  // time is "HH:MM:SS" from Postgres — display as "HH:MM"
  return time.slice(0, 5);
}

export default function HomePage() {
  const [sessions, setSessions] = useState<SessionWithChamber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listOpenSessions()
      .then(setSessions)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load sessions.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Demo banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-800">
        Demo with fictional data. SMS messages are simulated.
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            Chamberly
          </h1>
          <p className="text-gray-500 text-lg">
            A doctor's own website with a fair, transparent patient queue.
          </p>
        </div>

        {/* Session cards */}
        {loading ? (
          <p className="text-center text-gray-400 py-12">Loading sessions…</p>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm text-center">
            {error}
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-10 text-center">
            <p className="text-gray-400 text-lg">No sessions are open right now.</p>
            <p className="text-gray-400 text-sm mt-2">
              Check back when a doctor opens their chamber for the day.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 px-5 py-5"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {session.chamber_name}
                    </h2>
                    <p className="text-sm text-gray-400 mt-0.5">
                      {session.session_date} · starts {formatTime(session.start_time)}
                    </p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 font-semibold rounded-full px-2.5 py-0.5 mt-1">
                    Open
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/book/${session.chamber_id}`}
                    className="flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg py-2 transition-colors"
                  >
                    Book a slot
                  </Link>

                  <Link
                    to={`/q/${session.id}`}
                    className="flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg py-2 transition-colors border border-blue-200"
                  >
                    Live queue
                  </Link>

                  <Link
                    to={`/assistant/${session.id}`}
                    className="flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 text-sm font-medium rounded-lg py-2 transition-colors border border-orange-200"
                  >
                    Staff login
                  </Link>

                  <Link
                    to={`/demo/sms/${session.id}`}
                    className="flex items-center justify-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-lg py-2 transition-colors"
                  >
                    Demo phone
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
