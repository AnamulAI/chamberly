/**
 * SessionStatusBanner
 *
 * Displays a contextual banner for the current session status and optional
 * delay note. Used on the live queue page and in the TodayCard.
 *
 * Rules:
 *  - note present           → warn style with Clock icon
 *  - status open + no note  → green with LiveDot
 *  - status scheduled       → neutral with CalendarClock icon
 *  - status closed          → neutral/muted, no icon pulse
 */

import { Clock, CalendarClock, CheckCircle2 } from "lucide-react";
import LiveDot from "./LiveDot";
import { useI18n } from "../../i18n";
import { toBengaliDigits, bengaliPeriod } from "../../domain/format";
import type { SessionStatus } from "../../lib/db/sessions";

interface Props {
  sessionStatus: SessionStatus | null;
  /** Seconds since the last successful poll, forwarded to LiveDot. */
  secondsAgo?: number;
}

/** Format "HH:MM" time string for display in both languages. */
function formatStartTime(hhmm: string, lang: "bn" | "en"): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = parseInt(hStr ?? "0", 10);
  const m = mStr ?? "00";

  if (lang === "bn") {
    const period = bengaliPeriod(h);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${period} ${toBengaliDigits(String(h12))}:${toBengaliDigits(m)}`;
  }

  const period = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

export default function SessionStatusBanner({
  sessionStatus,
  secondsAgo = 0,
}: Props) {
  const { lang, t } = useI18n();

  if (!sessionStatus) return null;

  const { status, note, start_time } = sessionStatus;

  // ── Case 1: note present ─────────────────────────────────────────────────
  if (note) {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-card border border-warn-200 bg-warn-50 px-4 py-3 text-warn-700 animate-fade-in"
      >
        <Clock
          size={18}
          strokeWidth={1.75}
          className="mt-0.5 shrink-0 text-warn-600"
          aria-hidden="true"
        />
        <p className="text-small font-medium leading-snug">
          <span className="font-semibold">{t.sessionBannerRunningLate}: </span>
          {note}
        </p>
      </div>
    );
  }

  // ── Case 2: open, no note ────────────────────────────────────────────────
  if (status === "open") {
    return (
      <div
        role="status"
        className="flex items-center gap-2.5 rounded-card border border-green-200 bg-green-50 px-4 py-3 animate-fade-in"
      >
        <CheckCircle2
          size={18}
          strokeWidth={1.75}
          className="shrink-0 text-green-600"
          aria-hidden="true"
        />
        <p className="text-small font-semibold text-green-700 flex-1">
          {t.sessionBannerInChamber}
        </p>
        <LiveDot
          secondsAgo={secondsAgo}
          label={lang === "bn" ? "লাইভ" : "Live"}
          agoSuffix={lang === "bn" ? "আগে" : "ago"}
        />
      </div>
    );
  }

  // ── Case 3: scheduled ────────────────────────────────────────────────────
  if (status === "scheduled") {
    const timeStr = start_time ? formatStartTime(start_time, lang) : "";
    return (
      <div
        role="status"
        className="flex items-center gap-2.5 rounded-card border border-ink-200 bg-ink-50 px-4 py-3 animate-fade-in"
      >
        <CalendarClock
          size={18}
          strokeWidth={1.75}
          className="shrink-0 text-ink-400"
          aria-hidden="true"
        />
        <p className="text-small text-ink-600">
          {t.sessionBannerNotStarted}
          {timeStr ? <> <span className="font-semibold">{timeStr}</span></> : ""}
        </p>
      </div>
    );
  }

  // ── Case 4: closed (or cancelled) ───────────────────────────────────────
  return (
    <div
      role="status"
      className="flex items-center gap-2.5 rounded-card border border-ink-100 bg-ink-50 px-4 py-3 animate-fade-in"
    >
      <p className="text-small text-ink-500">{t.sessionBannerEnded}</p>
    </div>
  );
}
