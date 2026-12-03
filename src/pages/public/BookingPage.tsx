import { useState } from "react";
import { useParams } from "react-router-dom";
import { bookAppointment } from "../../lib/db/queue";
import type { BookingResult } from "../../lib/db/queue";

type FormState = "idle" | "submitting" | "success" | "error";

export default function BookingPage() {
  const { chamberId } = useParams<{ chamberId: string }>();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // sessionId is derived from the chamberId in a real app via a session-lookup
  // call; for now we accept it as a URL search param for the MVP.
  const sessionId =
    new URLSearchParams(window.location.search).get("session") ?? "";

  const [formState, setFormState] = useState<FormState>("idle");
  const [result, setResult] = useState<BookingResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId) {
      setError("No session selected. Please use a valid booking link.");
      setFormState("error");
      return;
    }

    setFormState("submitting");
    setError(null);

    try {
      const booking = await bookAppointment(sessionId, name.trim(), phone.trim(), "online");
      setResult(booking);
      setFormState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed. Please try again.");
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Book your slot</h1>
        {chamberId && (
          <p className="text-sm text-gray-400 mb-6">Chamber: {chamberId}</p>
        )}

        {!sessionId && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg px-4 py-3 text-sm mb-4">
            No session ID found in the URL. Please use a valid booking link.
          </div>
        )}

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
            disabled={formState === "submitting" || !sessionId}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {formState === "submitting" ? "Booking…" : "Book slot"}
          </button>
        </form>
      </div>
    </div>
  );
}
