import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { bookAppointment } from "../../lib/db/queue";
import { getOpenSessionForChamber } from "../../lib/db/sessions";
import { useI18n } from "../../i18n";
import { toBengaliDigits } from "../../domain/format";
import PageShell from "../../components/ui/PageShell";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import BackLink from "../../components/layout/BackLink";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import type { BookingResult } from "../../lib/db/queue";
import type { SessionWithChamber } from "../../lib/db/sessions";

type FormState = "idle" | "submitting" | "success" | "error";

export default function BookingPage() {
  const { chamberId } = useParams<{ chamberId: string }>();
  const { lang, t } = useI18n();
  const bn = lang === "bn";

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
      getOpenSessionForChamber(chamberId)
        .then((s) => {
          if (s) {
            setSession({ ...s, id: sessionOverride });
          } else {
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
            err instanceof Error ? err.message : "Failed to load session.",
          ),
        )
        .finally(() => setSessionLoading(false));
    } else {
      getOpenSessionForChamber(chamberId)
        .then(setSession)
        .catch((err) =>
          setSessionError(
            err instanceof Error ? err.message : "Failed to load session.",
          ),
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
        "online",
      );
      setResult(booking);
      setFormState("success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking failed. Please try again.",
      );
      setFormState("error");
    }
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (formState === "success" && result) {
    const tokenStr = bn
      ? `#${toBengaliDigits(String(result.token))}`
      : `#${result.token}`;

    return (
      <PageShell showLangToggle>
        <div className="max-w-sm mx-auto px-4 py-16 flex flex-col items-center animate-fade-in">
          <Card padding="lg" className="w-full text-center">
            {/* Checkmark */}
            <div className="w-16 h-16 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center mx-auto mb-5">
              <svg
                className="w-8 h-8 text-brand-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-h1 font-bold text-ink-900 mb-1">
              {t.bookingConfirmedTitle}
            </h1>
            <p className="text-small text-ink-500 mb-5">{t.bookingConfirmedToken}</p>
            <p className="text-[64px] leading-none font-extrabold text-brand-600 tabular mb-5">
              {tokenStr}
            </p>
            <p className="text-small text-ink-500">{t.bookingConfirmedSms}</p>
          </Card>
        </div>
      </PageShell>
    );
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (sessionLoading) {
    return (
      <PageShell showLangToggle>
        <div className="max-w-sm mx-auto px-4 py-16 flex items-center justify-center">
          <span className="inline-block w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </PageShell>
    );
  }

  // ── Session error ─────────────────────────────────────────────────────────
  if (sessionError) {
    return (
      <PageShell showLangToggle>
        <div className="max-w-sm mx-auto px-4 py-16">
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small text-center"
          >
            {sessionError}
          </div>
        </div>
      </PageShell>
    );
  }

  // ── No session ────────────────────────────────────────────────────────────
  if (!session) {
    return (
      <PageShell showLangToggle>
        <div className="max-w-sm mx-auto px-4 py-16">
          <Card padding="lg" className="text-center">
            <p className="text-body font-semibold text-ink-700 mb-2">
              {t.noSessionTitle}
            </p>
            <p className="text-small text-ink-500 mb-5">{t.noSessionBody}</p>
            <Link to="/" className="text-brand-600 hover:underline text-small font-medium">
              {t.homePageLink}
            </Link>
          </Card>
        </div>
      </PageShell>
    );
  }

  // ── Booking form ──────────────────────────────────────────────────────────
  return (
    <PageShell showLangToggle>
      <div className="max-w-sm mx-auto px-4 py-10 animate-fade-in">
        {/* Breadcrumb + back */}
        <div className="flex flex-col gap-1 mb-5">
          <BackLink
            to={`/#chambers`}
            label={bn ? "চেম্বারে ফিরুন" : "Back to chambers"}
          />
          <Breadcrumbs
            crumbs={[
              { label: bn ? "মূল পাতা" : "Home", to: "/" },
              { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
              { label: bn ? "সিরিয়াল নিন" : "Book" },
            ]}
          />
        </div>

        <Card padding="lg">
          <h1 className="text-h1 font-bold text-ink-900 mb-1">
            {t.bookingTitle}
          </h1>
          <p className="text-small text-ink-500 mb-6">{session.chamber_name}</p>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="booking-name"
                className="block text-small font-semibold text-ink-700 mb-1.5"
              >
                {t.bookingNameLabel}
              </label>
              <input
                id="booking-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.bookingNamePlaceholder}
                className="w-full border border-ink-200 rounded-btn px-3 h-11 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
              />
            </div>

            <div>
              <label
                htmlFor="booking-phone"
                className="block text-small font-semibold text-ink-700 mb-1.5"
              >
                {t.bookingPhoneLabel}
              </label>
              <input
                id="booking-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.bookingPhonePlaceholder}
                className="w-full border border-ink-200 rounded-btn px-3 h-11 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
              />
            </div>

            {formState === "error" && error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 rounded-btn px-4 py-3 text-small"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={formState === "submitting"}
              className="w-full"
            >
              {formState === "submitting" ? t.bookingSubmitting : t.bookingSubmit}
            </Button>
          </form>
        </Card>
      </div>
    </PageShell>
  );
}
