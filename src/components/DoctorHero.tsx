import { useI18n } from '../i18n';
import type { Doctor } from '../lib/db/doctors';

interface Props {
  doctor: Doctor;
  isDemo: boolean;
}

export default function DoctorHero({ doctor, isDemo }: Props) {
  const { lang, t } = useI18n();

  const name = lang === 'bn' ? doctor.name_bn : doctor.name_en;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-8 mb-6">
      {isDemo && (
        <div className="mb-4 inline-block bg-amber-100 text-amber-800 text-xs font-semibold rounded-full px-3 py-1">
          {t.sampleBanner}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-5 items-start">
        {doctor.photo_url && (
          <img
            src={doctor.photo_url}
            alt={name}
            className="w-24 h-24 rounded-full object-cover border-2 border-green-100 flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
            {name}
          </h1>
          {doctor.title && (
            <p className="text-green-700 font-medium mt-1">{doctor.title}</p>
          )}
          {doctor.bmdc_no && (
            <p className="text-gray-500 text-sm mt-1">
              {t.bmdcLabel}: {doctor.bmdc_no}
            </p>
          )}
          {doctor.experience_years !== null && (
            <p className="text-gray-500 text-sm mt-1">
              {doctor.experience_years} {t.experienceYears}
            </p>
          )}

          {doctor.degrees.length > 0 && (
            <div className="mt-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {t.degreesLabel}
              </span>
              <p className="text-gray-700 text-sm mt-0.5">
                {doctor.degrees.join(', ')}
              </p>
            </div>
          )}

          {doctor.expertise.length > 0 && (
            <div className="mt-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                {t.expertiseLabel}
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {doctor.expertise.map((item) => (
                  <span
                    key={item}
                    className="bg-green-50 text-green-800 text-xs font-medium rounded-full px-2.5 py-0.5"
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
