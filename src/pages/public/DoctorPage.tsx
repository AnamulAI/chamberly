import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';
import LanguageToggle from '../../components/LanguageToggle';
import DoctorHero from '../../components/DoctorHero';
import ChamberCard from '../../components/ChamberCard';
import DocumentHead from '../../components/DocumentHead';
import {
  getDoctorBySlug,
  getChambersByDoctor,
  getSchedulesByChamberId,
} from '../../lib/db/doctors';
import { getOpenSessionForChamber } from '../../lib/db/sessions';
import type { Doctor, Chamber, ChamberSchedule } from '../../lib/db/doctors';

const DEMO_SLUG = 'demo-doctor';

interface ChamberData {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  openSessionId: string | null;
}

export default function DoctorPage() {
  const { lang, t } = useI18n();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [chambers, setChambers] = useState<ChamberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const doc = await getDoctorBySlug(DEMO_SLUG);
        if (cancelled) return;
        if (!doc) {
          setError(t.doctorNotFound);
          return;
        }
        setDoctor(doc);

        const chamberList = await getChambersByDoctor(doc.id);
        if (cancelled) return;

        const chamberData = await Promise.all(
          chamberList.map(async (ch) => {
            const [schedules, session] = await Promise.all([
              getSchedulesByChamberId(ch.id),
              getOpenSessionForChamber(ch.id),
            ]);
            return {
              chamber: ch,
              schedules,
              openSessionId: session?.id ?? null,
            };
          }),
        );

        if (!cancelled) setChambers(chamberData);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t.errorLoadingDoctor);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Build page title and description from doctor data
  const doctorName = doctor
    ? lang === 'bn'
      ? doctor.name_bn
      : doctor.name_en
    : 'Chamberly';

  const expertise = doctor?.expertise.join(', ') ?? '';
  const pageTitle = doctor ? `${doctorName} – Chamberly` : 'Chamberly';
  const pageDescription = doctor
    ? expertise
      ? `${doctorName} | ${expertise}`
      : doctorName
    : 'Chamberly';

  return (
    <div className="min-h-screen bg-gray-50">
      <DocumentHead title={pageTitle} description={pageDescription} />

      {/* Top bar */}
      <div className="max-w-2xl mx-auto px-4 pt-4 flex justify-end">
        <LanguageToggle />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {loading ? (
          <p className="text-center text-gray-400 py-16">{t.loadingDoctor}</p>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm text-center">
            {error}
          </div>
        ) : doctor ? (
          <>
            <DoctorHero doctor={doctor} isDemo={doctor.slug === DEMO_SLUG} />

            <h2 className="text-lg font-bold text-gray-700 mb-3">
              {t.chamberSectionTitle}
            </h2>

            <div className="space-y-4">
              {chambers.map(({ chamber, schedules, openSessionId }) => (
                <ChamberCard
                  key={chamber.id}
                  chamber={chamber}
                  schedules={schedules}
                  openSessionId={openSessionId}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto px-4 pb-8 mt-6 text-center text-xs text-gray-400 space-y-1">
        <p>{t.pageFooterNote}</p>
        <Link to="/demo" className="text-green-600 hover:underline">
          {t.demoHubLink}
        </Link>
      </footer>
    </div>
  );
}
