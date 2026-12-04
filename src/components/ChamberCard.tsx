import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { formatWeekdays, formatTimeRange, toBengaliDigits } from '../domain/format';
import Button from './ui/Button';
import type { Chamber, ChamberSchedule } from '../lib/db/doctors';

interface Props {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  openSessionId: string | null;
}

function FeeRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="text-ink-500 text-small">{label}</span>
      <span className="text-ink-800 text-small font-semibold tabular">{value}</span>
    </>
  );
}

export default function ChamberCard({ chamber, schedules, openSessionId }: Props) {
  const { lang, t } = useI18n();

  const bn = lang === 'bn';

  function formatFee(amount: number): string {
    return bn
      ? `${t.taka}${toBengaliDigits(String(amount))}`
      : `${t.taka}${amount}`;
  }

  function formatDays(days: number): string {
    return bn
      ? `${toBengaliDigits(String(days))} ${t.followupValidityDays}`
      : `${days} ${t.followupValidityDays}`;
  }

  function formatPhone(phone: string): string {
    return bn ? toBengaliDigits(phone) : phone;
  }

  return (
    <div className="bg-surface-card rounded-card border border-ink-100 shadow-card overflow-hidden animate-fade-in">
      {/* Chamber name header */}
      <div className="px-5 pt-5 pb-4 border-b border-ink-100">
        <h2 className="text-h2 font-bold text-ink-900">{chamber.name}</h2>

        <div className="mt-2 space-y-1">
          <p className="text-small text-ink-600">
            <span className="font-medium text-ink-500">{t.addressLabel}: </span>
            {chamber.address}
            {chamber.room && `, ${/room/i.test(chamber.room) ? chamber.room : `${t.roomLabel} ${chamber.room}`}`}
          </p>
          {chamber.phone && (
            <p className="text-small text-ink-600">
              <span className="font-medium text-ink-500">{t.serialPhoneLabel}: </span>
              <a
                href={`tel:${chamber.phone}`}
                className="text-brand-600 hover:underline font-medium tabular"
              >
                {formatPhone(chamber.phone)}
              </a>
            </p>
          )}
        </div>
      </div>

      {/* Schedule */}
      {schedules.length > 0 && (
        <div className="px-5 py-4 border-b border-ink-100">
          <p className="text-small font-semibold text-ink-400 uppercase tracking-wide mb-3">
            {t.scheduleLabel}
          </p>
          <div className="space-y-2">
            {schedules.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4">
                <span className="text-small font-medium text-ink-600 w-20 shrink-0">
                  {formatWeekdays([s.weekday], lang)}
                </span>
                <span className="text-small text-ink-700 tabular">
                  {formatTimeRange(s.start_time.slice(0, 5), s.end_time.slice(0, 5), lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fees */}
      <div className="px-5 py-4 border-b border-ink-100">
        <p className="text-small font-semibold text-ink-400 uppercase tracking-wide mb-3">
          {t.feesLabel}
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          <FeeRow label={t.newFeeLabel} value={formatFee(chamber.new_fee)} />
          <FeeRow label={t.followupFeeLabel} value={formatFee(chamber.followup_fee)} />
          {chamber.report_fee !== null && (
            <FeeRow label={t.reportFeeLabel} value={formatFee(chamber.report_fee)} />
          )}
          <FeeRow label={t.followupValidityLabel} value={formatDays(chamber.followup_days)} />
          <FeeRow
            label={t.dailyCapLabel}
            value={bn
              ? `${toBengaliDigits(String(chamber.daily_cap))} ${t.dailyCapUnit}`
              : `${chamber.daily_cap} ${t.dailyCapUnit}`}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-5 py-4 flex flex-col sm:flex-row gap-3">
        <Link to={`/book/${chamber.id}`} className="flex-1">
          <Button variant="primary" className="w-full">
            {t.bookSerialButton}
          </Button>
        </Link>

        {openSessionId && (
          <Link to={`/q/${openSessionId}`} className="flex-1">
            <Button variant="secondary" className="w-full">
              {t.seeQueueLink}
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
