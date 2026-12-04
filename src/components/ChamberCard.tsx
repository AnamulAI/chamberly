import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { formatWeekdays, formatTimeRange } from '../domain/format';
import type { Chamber, ChamberSchedule } from '../lib/db/doctors';

interface Props {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  openSessionId: string | null;
}

export default function ChamberCard({ chamber, schedules, openSessionId }: Props) {
  const { lang, t } = useI18n();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-5 py-6">
      <h2 className="text-lg font-bold text-gray-900 mb-1">{chamber.name}</h2>

      <div className="space-y-1 text-sm text-gray-600 mb-4">
        <p>
          <span className="font-medium text-gray-500">{t.addressLabel}: </span>
          {chamber.address}
          {chamber.room && `, ${t.roomLabel} ${chamber.room}`}
        </p>
        {chamber.phone && (
          <p>
            <span className="font-medium text-gray-500">{t.serialPhoneLabel}: </span>
            <a href={`tel:${chamber.phone}`} className="text-green-700 hover:underline">
              {chamber.phone}
            </a>
          </p>
        )}
      </div>

      {/* Schedule table */}
      {schedules.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            {t.scheduleLabel}
          </p>
          <div className="space-y-1">
            {schedules.map((s) => (
              <div key={s.id} className="flex justify-between text-sm text-gray-700">
                <span className="text-gray-500">
                  {formatWeekdays([s.weekday], lang)}
                </span>
                <span>{formatTimeRange(s.start_time.slice(0, 5), s.end_time.slice(0, 5), lang)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fees */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          {t.feesLabel}
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <span className="text-gray-500">{t.newFeeLabel}</span>
          <span className="font-semibold text-gray-800">{t.taka}{chamber.new_fee}</span>

          <span className="text-gray-500">{t.followupFeeLabel}</span>
          <span className="font-semibold text-gray-800">{t.taka}{chamber.followup_fee}</span>

          {chamber.report_fee !== null && (
            <>
              <span className="text-gray-500">{t.reportFeeLabel}</span>
              <span className="font-semibold text-gray-800">{t.taka}{chamber.report_fee}</span>
            </>
          )}

          <span className="text-gray-500">{t.followupValidityLabel}</span>
          <span className="text-gray-700">{chamber.followup_days} {t.followupValidityDays}</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Link
          to={`/book/${chamber.id}`}
          className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg py-2.5 transition-colors"
        >
          {t.bookSerialButton}
        </Link>

        {openSessionId && (
          <Link
            to={`/q/${openSessionId}`}
            className="flex-1 flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg py-2.5 transition-colors border border-blue-200"
          >
            {t.seeQueueLink}
          </Link>
        )}
      </div>
    </div>
  );
}
