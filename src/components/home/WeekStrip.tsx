/**
 * WeekStrip – 7-day strip (Sun–Sat) highlighting the chamber's scheduled days
 * and distinguishing today's day.
 */

import { useI18n } from "../../i18n";

const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];

interface Props {
  /** Set of weekday numbers (0=Sun … 6=Sat) this chamber operates on. */
  scheduledDays: Set<number>;
}

export default function WeekStrip({ scheduledDays }: Props) {
  const { lang, t } = useI18n();
  const days = lang === "bn" ? DAYS_BN : DAYS_EN;
  const todayIndex = new Date().getDay(); // 0–6

  return (
    <div className="flex gap-1" role="list" aria-label={lang === "bn" ? "সাপ্তাহিক সময়সূচি" : "Weekly schedule"}>
      {days.map((label, i) => {
        const isScheduled = scheduledDays.has(i);
        const isToday = i === todayIndex;

        return (
          <div
            key={i}
            role="listitem"
            title={isToday ? (lang === "bn" ? `আজ (${label})` : `Today (${label})`) : label}
            className={[
              "flex flex-col items-center rounded-lg px-1.5 py-1.5 min-w-[32px] select-none",
              isScheduled && isToday
                ? "bg-brand-600 text-white"
                : isScheduled
                ? "bg-brand-50 text-brand-700 border border-brand-200"
                : "bg-ink-50 text-ink-300",
            ].join(" ")}
          >
            <span className="text-[10px] font-semibold leading-none">{label}</span>
            {isToday && (
              <span
                className={`mt-0.5 w-1 h-1 rounded-full ${isScheduled ? "bg-white" : "bg-brand-400"}`}
                aria-label={t.weekStripToday}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
