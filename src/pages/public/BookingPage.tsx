import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { bookAppointment } from "../../lib/db/queue";
import { getOpenSessionForChamber } from "../../lib/db/sessions";
import type { BookingResult } from "../../lib/db/queue";
import type { SessionWithChamber } from "../../lib/db/sessions";

type FormState = "idle" | "submitting" | "success" | "error";

export default function BookingPage() {
  const { chamberId } = useParams<{ chamberId: string }>();

  // ?session= is an optional override for demos / deep links
  const sessionOverride =
    new URLSearchParams(window.location.search).get("session") ?? null;

  const [session, setSession] = useState<SessionWithChamber | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    if (!chamberId) {
      setSessionLoading(false);
      return;
    }

    if (sessionOverride) {
      // When a ?session= override is provided we still want the chamber name,
      // so we fetch the open session and then replace its id with the override.
      getOpenSessionForChamber(chamberId)
        .then((s) => {
          if (s) {
            setSession({ ...s, id: sessionOverride });
          } else {
            // No real open session — create a minimal placeholder so the form
            // can still be used with the override id.
            setSession({
              id: sessionOverride,
              chamber_id: chamberId,
              chamber_name: chamberId,
              session_date: "",
              start_time: "",
              status: "open",
            });
          }
        })
        .catch((err) =>
          setSessionError(
            err instanceof Error ? err.message : "Failed to load session."
          )
        )
        .finally(() => setSessionLoading(false));
    } else {
      getOpenSessionForChamber(chamberId)
        .then(setSession)
        .catch((err) =>
          setSessionError(
            err instanceof Error ? err.message : "Failed to load session."
          )
        )
        .finally(() => setSessionLoading(false));
    }
  }, [chamberId, sessionOverride]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [result, setResult] = useState<BookingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;

    setFormState("submitting");
    setError(null);

    try {
      const booking = await bookAppointment(
        session.id,
        name.trim(),
        phone.trim(),
        "online"
      );
      setResult(booking);
      setFormState("success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking failed. Please try again."
      );
      setFormState("error");
    }
  }

  if (formState === "success" && result) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm text-center">
          <div className="text-green-500 text-5xl mb-4">✓</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Booking confirmed
          </h1>
          <p className="text-gray-500 mb-6">Your token number is</p>
          <p className="text-6xl font-extrabold text-green-600 mb-6">
            #{result.token}
          </p>
          <p className="text-sm text-gray-400">
            You'll receive an SMS when your turn is near.
          </p>
        </div>
      </div>
    );
  }

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Loading…</p>
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm text-center max-w-sm">
          {sessionError}
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm text-center">
          <p className="text-gray-500 text-lg font-medium">
            No open session today
          </p>
          <p className="text-gray-400 text-sm mt-2">
            There is no active session for this chamber right now. Please check
            back later or visit{" "}
            <a href="/" className="text-green-600 underline">
              the home page
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Book your slot</h1>
        <p className="text-sm text-gray-400 mb-6">{session.chamber_name}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahim Khan"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 01712345678"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {formState === "error" && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={formState === "submitting"}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {formState === "submitting" ? "Booking…" : "Book slot"}
          </button>
        </form>
      </div>
    </div>
  );
}
