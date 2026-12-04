import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Clock, CheckCircle, CalendarDays, Users } from "lucide-react";
import { bookAppointment, listPublicQueue } from "../../lib/db/queue";
import { listUpcomingSlots, ensureSession } from "../../lib/db/slots";
import { getChamberById, getSchedulesByChamberId, getChambersByDoctor } from "../../lib/db/doctors";
import { estimateEta } from "../../domain/queue/eta";
import { useI18n } from "../../i18n";
import {
  toBengaliDigits,
  formatTimeRange,
  formatWeekdays,
  bengaliPeriod,
} from "../../domain/format";
import PageShell from "../../components/ui/PageShell";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import PageHeader from "../../components/layout/PageHeader";
import type { BookingResult } from "../../lib/db/queue";
import type { SessionWithChamber } from "../../lib/db/sessions";
import type { Chamber, ChamberSchedule } from "../../lib/db/doctors";
import type { UpcomingSlot } from "../../lib/db/slots";
import { useDoctorBrand } from "../../lib/useDoctorBrand";
import { useDemoLinks } from "../../lib/demoLinks";

type FormState = "idle" | "submitting" | "success" | "error";

/** Group schedules by time window into display rows. */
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

// ── Date label helpers ───────────────────────────────────────────────────────

function dhakaToday(): string {
  return new Date()
    .toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
}

function dhakaTomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
}

const WEEKDAY_EN_FULL: Record<number, string> = {
  0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday",
  4: "Thursday", 5: "Friday", 6: "Saturday",
};
const WEEKDAY_BN_FULL: Record<number, string> = {
  0: "রবিবার", 1: "সোমবার", 2: "মঙ্গলবার", 3: "বুধবার",
  4: "বৃহস্পতিবার", 5: "শুক্রবার", 6: "শনিবার",
};

function slotDayLabel(isoDate: string, lang: "bn" | "en", t: Record<string, string>): string {
  const today = dhakaToday();
  const tomorrow = dhakaTomorrow();
  if (isoDate === today) return t.slotToday ?? (lang === "bn" ? "আজ" : "Today");
  if (isoDate === tomorrow) return t.slotTomorrow ?? (lang === "bn" ? "আগামীকাল" : "Tomorrow");
  const dow = new Date(isoDate + "T12:00:00+06:00").getDay();
  return lang === "bn" ? WEEKDAY_BN_FULL[dow] ?? isoDate : WEEKDAY_EN_FULL[dow] ?? isoDate;
}

function formatIsoDateDisplay(isoDate: string, lang: "bn" | "en"): string {
  // e.g. "25 May" or "২৫ মে"
  const d = new Date(isoDate + "T12:00:00+06:00");
  const day = String(d.getDate());
  const monthsEn = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthsBn = ["জানু","ফেব্রু","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টে","অক্টো","নভে","ডিসে"];
  const month = lang === "bn" ? monthsBn[d.getMonth()] : monthsEn[d.getMonth()];
  const dayStr = lang === "bn" ? toBengaliDigits(day) : day;
  return `${dayStr} ${month ?? ""}`;
}

function formatStartTime(hhmm: string, lang: "bn" | "en"): string {
  const h = parseInt(hhmm.slice(0, 2), 10);
  const m = hhmm.slice(3, 5);
  if (lang === "bn") {
    const period = bengaliPeriod(h);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${period} ${toBengaliDigits(String(h12))}:${toBengaliDigits(m)}`;
  }
  const period = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

// ── Slot card ────────────────────────────────────────────────────────────────

function SlotCard({
  slot,
  selected,
  onSelect,
  lang,
  t,
}: {
  slot: UpcomingSlot;
  selected: boolean;
  onSelect: () => void;
  lang: "bn" | "en";
  t: Record<string, string>;
}) {
  const bn = lang === "bn";
  const isFull = slot.booked >= slot.capacity;
  const fillPct = Math.min(100, Math.round((slot.booked / slot.capacity) * 100));
  const dayLabel = slotDayLabel(slot.slot_date, lang, t);
  const dateLabel = formatIsoDateDisplay(slot.slot_date, lang);
  const timeLabel = formatStartTime(slot.start_time.slice(0, 5), lang);
  const bookedStr = bn ? toBengaliDigits(String(slot.booked)) : String(slot.booked);
  const capStr = bn ? toBengaliDigits(String(slot.capacity)) : String(slot.capacity);

  return (
    <button
      type="button"
      disabled={isFull}
      onClick={onSelect}
      aria-pressed={selected}
      className={[
        "w-full text-left rounded-card border px-4 py-3.5 transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
        isFull
          ? "opacity-50 cursor-not-allowed border-ink-200 bg-ink-50"
          : selected
            ? "border-brand-600 bg-brand-50 shadow-sm"
            : "border-ink-200 bg-white hover:border-brand-400 hover:bg-brand-50/40",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="font-bold text-ink-900 text-body">
            {dayLabel}
          </span>
          <span className="text-small text-ink-500 ml-1.5">{dateLabel}</span>
        </div>
        {isFull ? (
          <Badge variant="neutral" className="shrink-0">
            {t.slotFull}
          </Badge>
        ) : slot.session_status === "open" ? (
          <Badge variant="success" className="shrink-0">{t.slotOpen}</Badge>
        ) : (
          <Badge variant="brand" className="shrink-0">
            {t.slotScheduled}
          </Badge>
        )}
      </div>

      {/* Chamber name */}
      <p className="text-small text-ink-600 mb-2">{slot.chamber_name}</p>

      {/* Time */}
      <div className="flex items-center gap-1.5 text-small text-ink-500 mb-2.5">
        <Clock size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
        <span>{timeLabel}</span>
      </div>

      {/* Capacity bar */}
      <div>
        <div className="flex justify-between items-center text-small text-ink-500 mb-1">
          <span>
            {bookedStr}{t.slotOf}{capStr} {t.slotBooked}
          </span>
          {selected && !isFull && (
            <span className="text-brand-600 font-semibold text-small">✓</span>
          )}
        </div>
        <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
          <div
            className={[
              "h-full rounded-full transition-all duration-300",
              fillPct >= 90 ? "bg-red-400" : fillPct >= 60 ? "bg-warn-400" : "bg-brand-500",
            ].join(" ")}
            style={{ width: `${fillPct}%` }}
            aria-hidden="true"
          />
        </div>
      </div>
    </button>
  );
}

// ── Chamber summary card ─────────────────────────────────────────────────────

function ChamberSummaryCard({
  chamber,
  schedules,
  selectedDate,
}: {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  selectedDate?: string;
}) {
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  function fmtFee(amount: number) {
    return bn ? `${t.taka}${toBengaliDigits(String(amount))}` : `${t.taka}${amount}`;
  }

  const grouped = groupSchedulesByTime(schedules);
  const displayDate = selectedDate
    ? (bn
        ? toBengaliDigits(selectedDate)
        : selectedDate)
    : null;

  return (
    <div className="bg-white rounded-card border border-ink-100 shadow-card overflow-hidden">
      <div className="bg-gradient-to-r from-brand-700 to-brand-600 px-5 py-4">
        <h2 className="text-h2 font-bold text-white">{chamber.name}</h2>
        {displayDate && (
          <p className="text-small text-brand-100 mt-0.5">{displayDate}</p>
        )}
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="flex gap-2 items-start text-small text-ink-600">
          <MapPin size={15} strokeWidth={1.75} className="text-ink-400 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{chamber.address}{chamber.room && `, ${chamber.room}`}</span>
        </div>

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

        <div className="border border-ink-100 rounded-btn overflow-hidden">
          <table className="w-full text-small">
            <tbody>
              <tr>
                <td className="px-3 py-2 text-ink-500 border-b border-ink-100">{t.newFeeLabel}</td>
                <td className="px-3 py-2 text-ink-800 font-bold tabular border-b border-ink-100 text-right">
                  {fmtFee(chamber.new_fee)}
                </td>
              </tr>
              <tr className="bg-ink-50/60">
                <td className="px-3 py-2 text-ink-500">{t.followupFeeLabel}</td>
                <td className="px-3 py-2 text-ink-800 font-bold tabular text-right">
                  {fmtFee(chamber.followup_fee)}
                </td>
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

  // ── Resolved booking target ────────────────────────────────────────────
  // After slot selection ensureSession is called; selectedSession holds the result.
  const [selectedSession, setSelectedSession] = useState<SessionWithChamber | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<UpcomingSlot | null>(null);

  // ── Chamber + schedules for the URL chamber ────────────────────────────
  const [chamber, setChamber] = useState<Chamber | null>(null);
  const [schedules, setSchedules] = useState<ChamberSchedule[]>([]);

  // ── Slot picker data ───────────────────────────────────────────────────
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [thisChambersSlots, setThisChambersSlots] = useState<UpcomingSlot[]>([]);
  const [otherChambersSlots, setOtherChambersSlots] = useState<UpcomingSlot[]>([]);

  // ── Session resolve state ──────────────────────────────────────────────
  const [resolvingSession, setResolvingSession] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  // Doctor brand for the header and footer (same as the doctor home page)
  const brand = useDoctorBrand();
  const demoLinks = useDemoLinks();
  const [doctorId, setDoctorId] = useState<string | null>(null);

  // ── Load chamber + slots ───────────────────────────────────────────────
  useEffect(() => {
    if (!chamberId) {
      setSlotsLoading(false);
      return;
    }

    async function load() {
      try {
        const [ch, scheds] = await Promise.all([
          getChamberById(chamberId!),
          getSchedulesByChamberId(chamberId!),
        ]);
        setChamber(ch);
        setSchedules(scheds);

        if (!ch) {
          setSlotsLoading(false);
          return;
        }

        setDoctorId(ch.doctor_id);

        // If ?session= override provided, skip slot picker and use that session directly
        if (sessionOverride) {
          setSelectedSession({
            id: sessionOverride,
            chamber_id: chamberId!,
            chamber_name: ch.name,
            session_date: dhakaToday(),
            start_time: scheds[0]?.start_time ?? "",
            status: "open",
          });
          setSlotsLoading(false);
          return;
        }

        // Load upcoming slots for this doctor
        const allSlots = await listUpcomingSlots(ch.doctor_id, 7);

        const thisSlots = allSlots.filter((s) => s.chamber_id === chamberId);
        const otherSlots = allSlots.filter((s) => s.chamber_id !== chamberId);

        setThisChambersSlots(thisSlots);
        setOtherChambersSlots(otherSlots);

        // Auto-select today's open session if present
        const todayOpen = thisSlots.find(
          (s) => s.slot_date === dhakaToday() && s.session_status === "open",
        );
        if (todayOpen) {
          setSelectedSlot(todayOpen);
        }
      } catch (err) {
        setSlotsError(err instanceof Error ? err.message : t.slotLoadError);
      } finally {
        setSlotsLoading(false);
      }
    }

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chamberId, sessionOverride]);

  // When a slot is chosen and the user clicks Continue, resolve the session
  async function handleContinueToForm() {
    if (!selectedSlot || !chamberId) return;
    setResolvingSession(true);
    setResolveError(null);
    try {
      // If the slot already has a session_id it may still need a create for
      // 'scheduled' status – ensureSession is idempotent.
      const targetChamberId = selectedSlot.chamber_id;
      const sessionId = await ensureSession(targetChamberId, selectedSlot.slot_date);

      // Fetch the chamber name for the selected slot's chamber (may differ from URL param)
      let chamberName = selectedSlot.chamber_name;
      if (targetChamberId !== chamberId) {
        // Optionally fetch a fresh name, but we already have it from the slot
        chamberName = selectedSlot.chamber_name;
      }

      setSelectedSession({
        id: sessionId,
        chamber_id: targetChamberId,
        chamber_name: chamberName,
        session_date: selectedSlot.slot_date,
        start_time: selectedSlot.start_time,
        status: selectedSlot.session_status,
      });
    } catch (err) {
      setResolveError(err instanceof Error ? err.message : t.slotLoadError);
    } finally {
      setResolvingSession(false);
    }
  }

  // ── Form state ─────────────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [result, setResult] = useState<BookingResult | null>(null);
  const [etaTime, setEtaTime] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSession) return;

    setFormState("submitting");
    setError(null);

    try {
      const booking = await bookAppointment(
        selectedSession.id,
        name.trim(),
        phone.trim(),
        "online",
      );
      setResult(booking);

      // ETA only makes sense for today's open sessions
      const isToday = selectedSession.session_date === dhakaToday();
      if (isToday && selectedSession.status === "open") {
        try {
          // Determine avg_minutes: use the chamber of the session
          let avgMin = 15;
          if (selectedSession.chamber_id === chamberId && chamber) {
            avgMin = chamber.avg_minutes;
          } else if (selectedSession.chamber_id !== chamberId && doctorId) {
            // We don't have that chamber's avg_minutes loaded, use 15 as safe default
            avgMin = 15;
          }
          const queue = await listPublicQueue(selectedSession.id);
          const waitingAhead = queue.filter(
            (e) => e.status === "waiting" && e.token < booking.token,
          ).length;
          const sessionStart = new Date(
            `${selectedSession.session_date}T${selectedSession.start_time}`,
          );
          const eta = estimateEta(new Date(), sessionStart, waitingAhead, avgMin);
          setEtaTime(eta);
        } catch {
          // best-effort
        }
      }

      setFormState("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed. Please try again.");
      setFormState("error");
    }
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
      firstChamberId={chamberId}
    />
  );

  const siteFooter = (
    <SiteFooter doctor={brand?.doctor ?? null} chambers={brand?.chambers ?? (chamber ? [chamber] : [])} />
  );

  // ── Success confirmation ───────────────────────────────────────────────

  if (formState === "success" && result && selectedSession) {
    const tokenStr = bn
      ? `#${toBengaliDigits(String(result.token))}`
      : `#${result.token}`;
    const isToday = selectedSession.session_date === dhakaToday();

    function fmtEta(d: Date): string {
      return d.toLocaleTimeString(bn ? "bn-BD" : "en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      });
    }

    const sessionId = selectedSession.id;

    // Build the future-date note
    const dateDisplay = formatIsoDateDisplay(selectedSession.session_date, lang);
    const timeDisplay = formatStartTime(selectedSession.start_time.slice(0, 5), lang);
    const futureDateNote = t.bookingFutureNote
      .replace(
        "{date}",
        `${slotDayLabel(selectedSession.session_date, lang, t as Record<string, string>)}, ${formatIsoDateDisplay(selectedSession.session_date, lang)}`,
      )
      .replace("{time}", timeDisplay);

    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
          <Card padding="lg" className="w-full">
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center">
                <CheckCircle size={36} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />
              </div>
            </div>

            <h1 className="text-h1 font-bold text-ink-900 text-center mb-1">
              {t.bookingConfirmedTitle}
            </h1>
            <p className="text-small text-ink-500 text-center mb-5">
              {t.bookingConfirmedToken}
            </p>

            {/* Token number */}
            <p className="text-[72px] leading-none font-extrabold text-brand-600 tabular text-center mb-5">
              {tokenStr}
            </p>

            {/* Chamber + date info */}
            <div className="bg-brand-50 border border-brand-100 rounded-btn px-4 py-3 mb-5 space-y-1.5">
              <div className="flex items-center gap-2 text-small text-ink-700">
                <MapPin size={14} strokeWidth={1.75} className="text-brand-600 shrink-0" aria-hidden="true" />
                <span className="font-semibold">{selectedSession.chamber_name}</span>
              </div>
              <div className="flex items-center gap-2 text-small text-ink-600">
                <CalendarDays size={14} strokeWidth={1.75} className="text-brand-600 shrink-0" aria-hidden="true" />
                <span>{dateDisplay} · {timeDisplay}</span>
              </div>
            </div>

            {/* ETA or future-date note */}
            {isToday && etaTime ? (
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
            ) : !isToday ? (
              <div className="bg-brand-50 border border-brand-100 rounded-btn px-4 py-3 text-center mb-5">
                <p className="text-small text-ink-700">{futureDateNote}</p>
              </div>
            ) : null}

            <p className="text-small text-ink-500 text-center mb-7">{t.bookingConfirmedSms}</p>

            <div className="flex flex-col gap-3">
              {isToday && (
                <Link to={`/q/${sessionId}?token=${result.token}`}>
                  <Button variant="primary" className="w-full">
                    {bn ? "লাইভ কিউ ট্র্যাক করুন" : "Track the live queue"}
                  </Button>
                </Link>
              )}
              {isToday && (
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

  // ── Loading ───────────────────────────────────────────────────────────

  if (slotsLoading) {
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <div className="max-w-sm mx-auto px-4 py-16 flex items-center justify-center">
          <span
            className="inline-block w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"
            aria-label={t.loadingDoctor}
          />
        </div>
      </PageShell>
    );
  }

  // ── Slot load error ──────────────────────────────────────────────────

  if (slotsError) {
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <div className="max-w-sm mx-auto px-4 py-16">
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small text-center"
          >
            {slotsError}
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Slot picker (no resolved session yet) ────────────────────────────

  const allSlots = [...thisChambersSlots, ...otherChambersSlots];
  const hasSlots = allSlots.length > 0;

  if (!selectedSession) {
    // Fetch other chambers data for display (we have slots with names already)
    return (
      <PageShell header={siteHeader} footer={siteFooter}>
        <PageHeader
          backTo="/#chambers"
          backLabel={bn ? "চেম্বারে ফিরুন" : "Back to chambers"}
          title={t.slotPickerTitle}
          subtitle={chamber?.name ?? ""}
          crumbs={[
            { label: bn ? "মূল পাতা" : "Home", to: "/" },
            { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
            { label: bn ? "স্লট বেছে নিন" : "Choose slot" },
          ]}
        />

        <div className="max-w-content mx-auto px-4 pt-8 pb-10 animate-fade-in">
          <div className="grid md:grid-cols-[1fr_380px] gap-8 items-start">

            {/* Slot picker column */}
            <div className="space-y-8">
              {!hasSlots && (
                <Card padding="lg" className="text-center">
                  <p className="text-body font-semibold text-ink-700 mb-2">
                    {t.noSessionTitle}
                  </p>
                  <p className="text-small text-ink-500 mb-5">{t.noSessionBody}</p>
                  <Link to="/" className="text-brand-600 hover:underline text-small font-medium">
                    {t.homePageLink}
                  </Link>
                </Card>
              )}

              {/* This chamber's slots */}
              {thisChambersSlots.length > 0 && (
                <div>
                  <h2 className="text-h2 font-bold text-ink-900 mb-3">
                    {t.slotPickerThisChamber}
                  </h2>
                  <div className="space-y-3">
                    {thisChambersSlots.map((slot) => (
                      <SlotCard
                        key={`${slot.chamber_id}-${slot.slot_date}`}
                        slot={slot}
                        selected={
                          selectedSlot?.chamber_id === slot.chamber_id &&
                          selectedSlot?.slot_date === slot.slot_date
                        }
                        onSelect={() => setSelectedSlot(slot)}
                        lang={lang}
                        t={t as Record<string, string>}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other chambers' slots */}
              {otherChambersSlots.length > 0 && (
                <div>
                  <h2 className="text-h2 font-bold text-ink-900 mb-3">
                    {t.slotPickerOtherChambers}
                  </h2>
                  <div className="space-y-3">
                    {otherChambersSlots.map((slot) => (
                      <SlotCard
                        key={`${slot.chamber_id}-${slot.slot_date}`}
                        slot={slot}
                        selected={
                          selectedSlot?.chamber_id === slot.chamber_id &&
                          selectedSlot?.slot_date === slot.slot_date
                        }
                        onSelect={() => setSelectedSlot(slot)}
                        lang={lang}
                        t={t as Record<string, string>}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Resolve error */}
              {resolveError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-700 rounded-btn px-4 py-3 text-small"
                >
                  {resolveError}
                </div>
              )}

              {/* Continue button */}
              {hasSlots && (
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={!selectedSlot}
                    loading={resolvingSession}
                    onClick={handleContinueToForm}
                  >
                    {resolvingSession ? (bn ? "লোড হচ্ছে…" : "Loading…") : t.slotContinue}
                  </Button>
                  {!selectedSlot && hasSlots && (
                    <p className="text-small text-ink-400 text-center mt-2">
                      {t.slotSelectPrompt}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Chamber summary — right column on desktop, top on phone */}
            {chamber && (
              <div className="order-first md:order-last">
                <ChamberSummaryCard
                  chamber={chamber}
                  schedules={schedules}
                />
              </div>
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Booking form (session resolved) ─────────────────────────────────

  // Determine which chamber data to show in the summary
  const isOtherChamber = selectedSession.chamber_id !== chamberId;
  const displayChamber = isOtherChamber ? null : chamber;
  const displaySchedules = isOtherChamber ? [] : schedules;

  return (
    <PageShell header={siteHeader} footer={siteFooter}>
      <PageHeader
        backTo="/#chambers"
        backLabel={bn ? "চেম্বারে ফিরুন" : "Back to chambers"}
        title={t.bookingTitle}
        subtitle={selectedSession.chamber_name}
        crumbs={[
          { label: bn ? "মূল পাতা" : "Home", to: "/" },
          { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
          { label: bn ? "সিরিয়াল নিন" : "Book" },
        ]}
      />

      <div className="max-w-content mx-auto px-4 pt-8 pb-10 animate-fade-in">
        <div className="grid md:grid-cols-[1fr_380px] gap-8 items-start">

          {/* Booking form */}
          <Card padding="lg">
            {/* Selected slot summary */}
            <div className="flex items-center gap-3 mb-5 pb-5 border-b border-ink-100">
              <div className="flex-1 min-w-0">
                <p className="text-small font-semibold text-ink-700 truncate">
                  {selectedSession.chamber_name}
                </p>
                <div className="flex items-center gap-2 text-small text-ink-500 mt-0.5">
                  <CalendarDays size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                  <span>
                    {slotDayLabel(selectedSession.session_date, lang, t as Record<string, string>)}
                    {", "}
                    {formatIsoDateDisplay(selectedSession.session_date, lang)}
                    {" · "}
                    {formatStartTime(selectedSession.start_time.slice(0, 5), lang)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="text-small text-brand-600 hover:underline font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded px-1"
              >
                {bn ? "পরিবর্তন করুন" : "Change"}
              </button>
            </div>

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

          {/* Chamber summary */}
          {displayChamber && (
            <div className="order-first md:order-last">
              <ChamberSummaryCard
                chamber={displayChamber}
                schedules={displaySchedules}
                selectedDate={selectedSession.session_date}
              />
            </div>
          )}

          {/* For other chambers, show a minimal info card */}
          {isOtherChamber && selectedSlot && (
            <div className="order-first md:order-last">
              <div className="bg-white rounded-card border border-ink-100 shadow-card overflow-hidden">
                <div className="bg-gradient-to-r from-brand-700 to-brand-600 px-5 py-4">
                  <h2 className="text-h2 font-bold text-white">{selectedSession.chamber_name}</h2>
                  <p className="text-small text-brand-100 mt-0.5">
                    {slotDayLabel(selectedSession.session_date, lang, t as Record<string, string>)},{" "}
                    {formatIsoDateDisplay(selectedSession.session_date, lang)}
                  </p>
                </div>
                <div className="px-5 py-4 space-y-3">
                  <div className="flex items-center gap-2 text-small text-ink-600">
                    <Clock size={14} strokeWidth={1.75} className="text-ink-400 shrink-0" aria-hidden="true" />
                    <span>{formatStartTime(selectedSession.start_time.slice(0, 5), lang)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-small text-ink-600">
                    <Users size={14} strokeWidth={1.75} className="text-ink-400 shrink-0" aria-hidden="true" />
                    <span>
                      {bn
                        ? `${toBengaliDigits(String(selectedSlot.booked))}/${toBengaliDigits(String(selectedSlot.capacity))} ${t.slotBooked}`
                        : `${selectedSlot.booked}/${selectedSlot.capacity} ${t.slotBooked}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
