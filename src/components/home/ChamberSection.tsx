import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, Users, CalendarDays } from "lucide-react";
import { useI18n } from "../../i18n";
import { toBengaliDigits, formatTimeRange, formatWeekdays } from "../../domain/format";
import { useReveal } from "../motion/useReveal";
import WeekStrip from "./WeekStrip";
import Button from "../ui/Button";
import type { Chamber, ChamberSchedule } from "../../lib/db/doctors";
import type { UpcomingSlot } from "../../lib/db/slots";

interface ChamberData {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  openSessionId: string | null;
  /** Nearest upcoming bookable slot for this chamber (may be null if none in range). */
  nextSlot?: UpcomingSlot | null;
}

interface Props {
  chambers: ChamberData[];
}

/** Group schedules that share the same start+end time into one slot. */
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

export default function ChamberSection({ chambers }: Props) {
  const { t } = useI18n();
  const headerRef = useReveal();

  if (chambers.length === 0) return null;

  return (
    <section id="chambers" className="bg-brand-50 py-16 md:py-24 scroll-mt-16">
      <div className="max-w-content mx-auto px-4">
        <div ref={headerRef} className="reveal text-center mb-12">
          <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-2">
            {t.chambersEyebrow}
          </p>
          <h2 className="text-h1 font-bold text-ink-900">{t.chamberSectionTitle}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {chambers.map(({ chamber, schedules, openSessionId, nextSlot }, i) => (
            <ChamberCard
              key={chamber.id}
              chamber={chamber}
              schedules={schedules}
              openSessionId={openSessionId}
              nextSlot={nextSlot}
              delay={i * 80}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ChamberCard({
  chamber,
  schedules,
  openSessionId,
  nextSlot,
  delay,
}: ChamberData & { delay: number }) {
  const { lang, t } = useI18n();
  const ref = useReveal();
  const bn = lang === "bn";

  const scheduledDays = new Set(schedules.map((s) => s.weekday));

  function fmtFee(amount: number) {
    return bn ? `${t.taka}${toBengaliDigits(String(amount))}` : `${t.taka}${amount}`;
  }

  // Build the "Next:" label for the upcoming slot
  const WEEKDAY_EN_SHORT: Record<number, string> = {
    0: "Sun", 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat",
  };
  const WEEKDAY_BN_SHORT: Record<number, string> = {
    0: "রবি", 1: "সোম", 2: "মঙ্গল", 3: "বুধ", 4: "বৃহ", 5: "শুক্র", 6: "শনি",
  };

  function nextSlotLabel(): string | null {
    if (!nextSlot) return null;
    const todayIso = new Date()
      .toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrowIso = tomorrowDate.toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });

    if (nextSlot.slot_date === todayIso) {
      return bn ? "আজ" : "Today";
    }
    if (nextSlot.slot_date === tomorrowIso) {
      return bn ? "আগামীকাল" : "Tomorrow";
    }
    const dow = new Date(nextSlot.slot_date + "T12:00:00+06:00").getDay();
    const dayStr = bn ? WEEKDAY_BN_SHORT[dow] : WEEKDAY_EN_SHORT[dow];
    // Format date portion: day month
    const d = new Date(nextSlot.slot_date + "T12:00:00+06:00");
    const monthsEn = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const monthsBn = ["জানু","ফেব্রু","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টে","অক্টো","নভে","ডিসে"];
    const dayNum = bn ? toBengaliDigits(String(d.getDate())) : String(d.getDate());
    const mon = bn ? (monthsBn[d.getMonth()] ?? "") : (monthsEn[d.getMonth()] ?? "");
    return `${dayStr ?? ""}, ${dayNum} ${mon}`;
  }

  const nextLabel = nextSlotLabel();

  return (
    <div
      ref={ref}
      className="reveal bg-white rounded-card border border-ink-100 shadow-card overflow-hidden hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200"
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Header band */}
      <div className="bg-gradient-to-r from-brand-700 to-brand-600 px-5 py-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-h2 font-bold text-white">{chamber.name}</h3>
          {openSessionId ? (
            <span className="inline-flex items-center gap-1.5 mt-1 text-small font-semibold text-brand-100">
              <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse-dot" aria-hidden="true" />
              {lang === "bn" ? "আজ খোলা" : "Open today"}
            </span>
          ) : nextLabel ? (
            <span className="inline-flex items-center gap-1.5 mt-1 text-small text-brand-200">
              <CalendarDays size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
              {lang === "bn" ? "পরের: " : "Next: "}
              {nextLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="px-5 py-5 space-y-5">
        {/* Address + phone */}
        <div className="space-y-1.5">
          <div className="flex gap-2 items-start text-small text-ink-600">
            <MapPin size={15} strokeWidth={1.75} className="text-ink-400 mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {chamber.address}
              {chamber.room && `, ${chamber.room}`}
            </span>
          </div>
          {chamber.phone && (
            <div className="flex gap-2 items-center text-small">
              <Phone size={15} strokeWidth={1.75} className="text-ink-400 shrink-0" aria-hidden="true" />
              <a
                href={`tel:${chamber.phone}`}
                className="text-brand-600 font-semibold hover:underline tabular"
              >
                {bn ? toBengaliDigits(chamber.phone) : chamber.phone}
              </a>
            </div>
          )}
        </div>

        {/* Week strip */}
        <WeekStrip scheduledDays={scheduledDays} />

        {/* Schedule rows — group days that share the same hours */}
        {schedules.length > 0 && (
          <div className="space-y-1.5">
            {groupSchedulesByTime(schedules).map(({ days, start, end }, idx) => (
              <div key={idx} className="flex items-start gap-2 text-small text-ink-600">
                <Clock size={14} strokeWidth={1.75} className="text-ink-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <span className="font-medium text-ink-700">
                    {formatWeekdays(days, lang)}
                  </span>
                  {" · "}
                  {formatTimeRange(start, end, lang)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Fees table */}
        <div className="border border-ink-100 rounded-btn overflow-hidden">
          <table className="w-full text-small">
            <tbody>
              <FeeRow label={t.newFeeLabel} value={fmtFee(chamber.new_fee)} />
              <FeeRow label={t.followupFeeLabel} value={fmtFee(chamber.followup_fee)} shade />
              {chamber.report_fee !== null && (
                <FeeRow label={t.reportFeeLabel} value={fmtFee(chamber.report_fee)} />
              )}
              <FeeRow
                label={t.followupValidityLabel}
                value={bn
                  ? `${toBengaliDigits(String(chamber.followup_days))} ${t.followupValidityDays}`
                  : `${chamber.followup_days} ${t.followupValidityDays}`}
                shade={chamber.report_fee === null}
              />
            </tbody>
          </table>
        </div>

        {/* Capacity */}
        <div className="flex gap-2 items-center text-small text-ink-500">
          <Users size={14} strokeWidth={1.75} className="text-ink-400 shrink-0" aria-hidden="true" />
          <span>
            {t.dailyCapLabel}:{" "}
            <span className="font-bold text-ink-700 tabular">
              {bn
                ? `${toBengaliDigits(String(chamber.daily_cap))} ${t.dailyCapUnit}`
                : `${chamber.daily_cap} ${t.dailyCapUnit}`}
            </span>
          </span>
        </div>

        {/* Action buttons — Book works for every chamber (slot picker handles no-session case) */}
        <div className="flex gap-3 pt-1">
          <Link to={`/book/${chamber.id}`} className="flex-1">
            <Button variant="primary" className="w-full">
              {t.chamberBookAction}
            </Button>
          </Link>
          {openSessionId && (
            <Link to={`/q/${openSessionId}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                {t.chamberQueueAction}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function FeeRow({ label, value, shade = false }: { label: string; value: string; shade?: boolean }) {
  return (
    <tr className={shade ? "bg-ink-50/60" : "bg-white"}>
      <td className="px-3 py-2 text-ink-500 border-b border-ink-100 last:border-0">{label}</td>
      <td className="px-3 py-2 text-ink-800 font-bold tabular border-b border-ink-100 last:border-0 text-right">{value}</td>
    </tr>
  );
}
