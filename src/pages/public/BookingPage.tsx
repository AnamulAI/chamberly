import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Clock, CheckCircle } from "lucide-react";
import { bookAppointment, listPublicQueue } from "../../lib/db/queue";
import { getOpenSessionForChamber } from "../../lib/db/sessions";
import {
  getChamberById,
  getSchedulesByChamberId,
} from "../../lib/db/doctors";
import { estimateEta } from "../../domain/queue/eta";
import { useI18n } from "../../i18n";
import { toBengaliDigits, formatTimeRange, formatWeekdays } from "../../domain/format";
import PageShell from "../../components/ui/PageShell";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import BackLink from "../../components/layout/BackLink";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import type { BookingResult } from "../../lib/db/queue";
import type { SessionWithChamber } from "../../lib/db/sessions";
import type { Chamber, ChamberSchedule } from "../../lib/db/doctors";

type FormState = "idle" | "submitting" | "success" | "error";

/** Group schedules that share the same start+end time into one row. */
function groupSchedulesByTime(
  schedules: ChamberSchedule[],
): Array<{ days: number[]; start: string; end: string }> {
  const map = new Map<string, number[]>();
  for (const s of schedules) {
    const key = `${s.start_time.slice(0, 5)}|${s.end_time.slice(0, 5)}`;
    const arr = map.get(key) ?? [];
    arr.push(s.weekday);
    map.set(key, arr);
  }
  return [...map.entries()].map(([key, days]) => {
    const [start, end] = key.split("|") as [string, string];
    return { days, start, end };
  });
}

// ── Chamber summary card ─────────────────────────────────────────────────────

function ChamberSummaryCard({
  chamber,
  schedules,
  session,
}: {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  session: SessionWithChamber;
}) {
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  function fmtFee(amount: number) {
    return bn ? `${t.taka}${toBengaliDigits(String(amount))}` : `${t.taka}${amount}`;
  }

  const grouped = groupSchedulesByTime(schedules);

  return (
    <div className="bg-white rounded-card border border-ink-100 shadow-card overflow-hidden">
      {/* Header band */}
      <div className="bg-gradient-to-r from-brand-700 to-brand-600 px-5 py-4">
        <h2 className="text-h2 font-bold text-white">{chamber.name}</h2>
        <p className="text-small text-brand-100 mt-0.5">{session.session_date}</p>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Address */}
        <div className="flex gap-2 items-start text-small text-ink-600">
          <MapPin size={15} strokeWidth={1.75} className="text-ink-400 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{chamber.address}{chamber.room && `, ${chamber.room}`}</span>
        </div>

        {/* Today's hours */}
        {grouped.length > 0 && (
          <div className="space-y-1">
            {grouped.map(({ days, start, end }, idx) => (
              <div key={idx} className="flex items-start gap-2 text-small text-ink-600">
                <Clock size={14} strokeWidth={1.75} className="text-ink-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-medium text-ink-700">{formatWeekdays(days, lang)}</span>
                  {" · "}
                  {formatTimeRange(start, end, lang)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Fees */}
        <div className="border border-ink-100 rounded-btn overflow-hidden">
          <table className="w-full text-small">
            <tbody>
              <tr>
                <td className="px-3 py-2 text-ink-500 border-b border-ink-100">{t.newFeeLabel}</td>
                <td className="px-3 py-2 text-ink-800 font-bold tabular border-b border-ink-100 text-right">{fmtFee(chamber.new_fee)}</td>
              </tr>
              <tr className="bg-ink-50/60">
                <td className="px-3 py-2 text-ink-500">{t.followupFeeLabel}</td>
                <td className="px-3 py-2 text-ink-800 font-bold tabular text-right">{fmtFee(chamber.followup_fee)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function BookingPage() {
  const { chamberId } = useParams<{ chamberId: string }>();
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  const sessionOverride =
    new URLSearchParams(window.location.search).get("session") ?? null;

  const [session, setSession] = useState<SessionWithChamber | null>(null);
  const [chamber, setChamber] = useState<Chamber | null>(null);
  const [schedules, setSchedules] = useState<ChamberSchedule[]>([]);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  // Doctor name/monogram for the header
  const [doctorName] = useState("Chamberly");
  const [monogram] = useState("DR");

  useEffect(() => {
    if (!chamberId) {
      setSessionLoading(false);
      return;
    }

    async function load() {
      try {
        const [sess, ch, scheds] = await Promise.all([
          sessionOverride
            ? getOpenSessionForChamber(chamberId!).then((s) =>
                s
                  ? { ...s, id: sessionOverride }
                  : ({
                      id: sessionOverride,
                      chamber_id: chamberId!,
                      chamber_name: chamberId!,
                      session_date: "",
                      start_time: "",
                      status: "open" as const,
                    })
              )
            : getOpenSessionForChamber(chamberId!),
          getChamberById(chamberId!),
          getSchedulesByChamberId(chamberId!),
        ]);
        setSession(sess);
        setChamber(ch);
        setSchedules(scheds);
      } catch (err) {
        setSessionError(err instanceof Error ? err.message : "Failed to load session.");
      } finally {
        setSessionLoading(false);
      }
    }

    void load();
  }, [chamberId, sessionOverride]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [result, setResult] = useState<BookingResult | null>(null);
  const [etaTime, setEtaTime] = useState<Date | null>(null);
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

      // Compute ETA: fetch queue length to know how many are ahead
      try {
        const queue = await listPublicQueue(session.id);
        const waitingAhead = queue.filter((e) => e.status === "waiting" && e.token < booking.token).length;
        const avgMin = chamber?.avg_minutes ?? 15;
        const sessionStart = session.start_time
          ? new Date(`${session.session_date}T${session.start_time}`)
          : new Date();
        const eta = estimateEta(new Date(), sessionStart, waitingAhead, avgMin);
        setEtaTime(eta);
      } catch {
        // ETA is best-effort; swallow errors
      }

      setFormState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed. Please try again.");
      setFormState("error");
    }
  }

  const navItems = [
    { label: bn ? "মূল পাতা" : "Home", to: "/" },
    { label: bn ? "পরিচিতি" : "About", to: "/about" },
    { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
  ];

  const siteHeader = (
    <SiteHeader
      doctorName={doctorName}
      monogram={monogram}
      navItems={navItems}
      firstChamberId={chamberId}
    />
  );

  const siteFooter = <SiteFooter chambers={chamber ? [chamber] : []} />;

  // ── Success screen ──────────────────────────────────────────────────────

  if (formState === "success" && result) {
    const tokenStr = bn
      ? `#${toBengaliDigits(String(result.token))}`
      : `#${result.token}`;

    function fmtEta(d: Date): string {
      return d.toLocaleTimeString(bn ? "bn-BD" : "en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      });
    }

    const sessionId = session?.id ?? null;

    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
          <Card padding="lg" className="w-full">
            {/* Checkmark */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center">
                <CheckCircle size={36} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />
              </div>
            </div>

            <h1 className="text-h1 font-bold text-ink-900 text-center mb-1">
              {t.bookingConfirmedTitle}
            </h1>
            <p className="text-small text-ink-500 text-center mb-5">{t.bookingConfirmedToken}</p>

            {/* Token number */}
            <p className="text-[72px] leading-none font-extrabold text-brand-600 tabular text-center mb-5">
              {tokenStr}
            </p>

            {/* ETA */}
            {etaTime && (
              <div className="bg-brand-50 border border-brand-100 rounded-btn px-4 py-3 text-center mb-5">
                <p className="text-small font-semibold text-ink-700">
                  {bn ? "আনুমানিক সময়" : "Estimated time"}{": "}
                  <span className="text-brand-700 tabular">{fmtEta(etaTime)}</span>
                </p>
                <p className="text-small text-ink-400 mt-1">
                  {bn
                    ? "এটি একটি অনুমান এবং পরিবর্তন হতে পারে।"
                    : "This is an estimate and may change."}
                </p>
              </div>
            )}

            <p className="text-small text-ink-500 text-center mb-7">{t.bookingConfirmedSms}</p>

            {/* Three actions */}
            <div className="flex flex-col gap-3">
              {sessionId && (
                <Link to={`/q/${sessionId}`}>
                  <Button variant="primary" className="w-full">
                    {bn ? "লাইভ কিউ ট্র্যাক করুন" : "Track the live queue"}
                  </Button>
                </Link>
              )}
              {sessionId && (
                <Link to={`/demo/sms/${sessionId}`}>
                  <Button variant="secondary" className="w-full">
                    {bn ? "ডেমো ফোনে SMS দেখুন" : "See the SMS on the demo phone"}
                  </Button>
                </Link>
              )}
              <Link to="/">
                <Button variant="ghost" className="w-full">
                  {bn ? "ডাক্তারের পাতায় যান" : "Back to doctor"}
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </PageShell>
    );
  }

  // ── Loading ─────────────────────────────────────────────────────────────

  if (sessionLoading) {
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <div className="max-w-sm mx-auto px-4 py-16 flex items-center justify-center">
          <span className="inline-block w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" aria-label={t.loadingDoctor} />
        </div>
      </PageShell>
    );
  }

  // ── Session error ────────────────────────────────────────────────────────

  if (sessionError) {
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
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

  // ── No session ───────────────────────────────────────────────────────────

  if (!session) {
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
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

  // ── Booking form ─────────────────────────────────────────────────────────

  return (
    <PageShell header={siteHeader} footer={siteFooter}>
      <div className="max-w-content mx-auto px-4 py-10 animate-fade-in">
        {/* Breadcrumb + back */}
        <div className="flex flex-col gap-1 mb-6">
          <BackLink
            to="/#chambers"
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

        {/* Two-column on desktop, stacked on phone */}
        <div className="grid md:grid-cols-[1fr_380px] gap-8 items-start">

          {/* Booking form */}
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

          {/* Chamber summary — above form on phones, right column on desktop */}
          {chamber && (
            <div className="order-first md:order-last">
              <ChamberSummaryCard
                chamber={chamber}
                schedules={schedules}
                session={session}
              />
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
