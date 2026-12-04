import { useI18n } from '../i18n';
import { toBengaliDigits } from '../domain/format';
import type { Doctor } from '../lib/db/doctors';

interface Props {
  doctor: Doctor;
  isDemo: boolean;
}

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => [...w][0] ?? '')
    .join('');

  return (
    <div
      className="w-24 h-24 rounded-full bg-brand-600 text-white flex items-center justify-center text-2xl font-bold flex-shrink-0 select-none"
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export default function DoctorHero({ doctor, isDemo }: Props) {
  const { lang, t } = useI18n();

  const name = lang === 'bn' ? doctor.name_bn : doctor.name_en;
  const experienceDisplay =
    doctor.experience_years !== null
      ? lang === 'bn'
        ? `${toBengaliDigits(String(doctor.experience_years))} ${t.experienceYears}`
        : `${doctor.experience_years} ${t.experienceYears}`
      : null;

  return (
    <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-6 py-8 mb-6 animate-fade-in">
      {isDemo && (
        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 bg-warn-50 text-warn-700 border border-warn-200 text-small font-semibold rounded-full px-3 py-1">
            {t.sampleBanner}
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-6 items-start">
        <InitialsAvatar name={name} />

        <div className="flex-1 min-w-0">
          <h1 className="text-h1 font-bold text-ink-900 leading-tight">{name}</h1>

          {doctor.title && (
            <p className="text-brand-600 font-semibold mt-1 text-body">{doctor.title}</p>
          )}

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
            {doctor.bmdc_no && (
              <p className="text-small text-ink-500">
                {t.bmdcLabel}: <span className="text-ink-700 font-medium">{doctor.bmdc_no}</span>
              </p>
            )}
            {experienceDisplay && (
              <p className="text-small text-ink-500">
                <span className="text-ink-700 font-medium">{experienceDisplay}</span>
              </p>
            )}
          </div>

          {doctor.degrees.length > 0 && (
            <div className="mt-4">
              <p className="text-small font-semibold text-ink-400 uppercase tracking-wide mb-1">
                {t.degreesLabel}
              </p>
              <p className="text-small text-ink-700 leading-relaxed">
                {doctor.degrees.join(', ')}
              </p>
            </div>
          )}

          {doctor.expertise.length > 0 && (
            <div className="mt-4">
              <p className="text-small font-semibold text-ink-400 uppercase tracking-wide mb-2">
                {t.expertiseLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {doctor.expertise.map((item) => (
                  <span
                    key={item}
                    className="bg-brand-50 text-brand-700 border border-brand-200 text-small font-medium rounded-full px-3 py-1"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
