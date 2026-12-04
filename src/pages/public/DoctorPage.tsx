import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n';
import PageShell from '../../components/ui/PageShell';
import DocumentHead from '../../components/DocumentHead';
import SiteHeader from '../../components/layout/SiteHeader';
import SiteFooter from '../../components/layout/SiteFooter';
import HeroSection from '../../components/home/HeroSection';
import TrustRow from '../../components/home/TrustRow';
import HowItWorks from '../../components/home/HowItWorks';
import ServicesGrid from '../../components/home/ServicesGrid';
import ChamberSection from '../../components/home/ChamberSection';
import FaqAccordion from '../../components/home/FaqAccordion';
import AboutSection from '../../components/home/AboutSection';
import {
  getDoctorBySlug,
  getChambersByDoctor,
  getSchedulesByChamberId,
} from '../../lib/db/doctors';
import { getOpenSessionForChamber } from '../../lib/db/sessions';
import { listUpcomingSlots } from '../../lib/db/slots';
import type { Doctor, Chamber, ChamberSchedule } from '../../lib/db/doctors';
import type { UpcomingSlot } from '../../lib/db/slots';
import { useDemoLinks } from '../../lib/demoLinks';

const DEMO_SLUG = 'demo-doctor';

interface ChamberData {
  chamber: Chamber;
  schedules: ChamberSchedule[];
  openSessionId: string | null;
  nextSlot?: UpcomingSlot | null;
}

function LoadingSkeleton() {
  return (
    <div className="max-w-content mx-auto px-4 py-16 space-y-8 animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="bg-surface-card rounded-card border border-ink-100 h-72" />
      <div className="bg-surface-card rounded-card border border-ink-100 h-24" />
      <div className="bg-surface-card rounded-card border border-ink-100 h-48" />
    </div>
  );
}

export default function DoctorPage() {
  const { lang, t } = useI18n();
  const links = useDemoLinks();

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

        // Fetch chamber data and upcoming slots in parallel
        const [chamberDataRaw, allSlots] = await Promise.all([
          Promise.all(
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
          ),
          listUpcomingSlots(doc.id, 7).catch(() => [] as UpcomingSlot[]),
        ]);

        // Attach the nearest upcoming slot per chamber
        const chamberData: ChamberData[] = chamberDataRaw.map((cd) => {
          const slotForChamber = allSlots.filter(
            (s) => s.chamber_id === cd.chamber.id,
          );
          const nextSlot = slotForChamber.length > 0 ? slotForChamber[0] : null;
          return { ...cd, nextSlot };
        });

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

  const doctorName = doctor
    ? lang === 'bn' ? doctor.name_bn : doctor.name_en
    : 'Chamberly';
  const expertise = doctor?.expertise.join(', ') ?? '';
  const pageTitle = doctor ? `${doctorName} – Chamberly` : 'Chamberly';
  const pageDescription = doctor
    ? expertise ? `${doctorName} | ${expertise}` : doctorName
    : 'Chamberly';

  const navItems = [
    { label: lang === 'bn' ? 'মূল পাতা' : 'Home', to: '/' },
    { label: lang === 'bn' ? 'পরিচিতি' : 'About', to: '/#about' },
    { label: lang === 'bn' ? 'চেম্বার' : 'Chambers', to: '/#chambers' },
    { label: lang === 'bn' ? 'লাইভ কিউ' : 'Live Queue', to: links.queue },
  ];

  const firstChamberId = chambers[0]?.chamber.id;
  const chamberIds = chambers.map(({ chamber }) => chamber.id);
  const monogram = doctor?.profile?.brand?.monogram ?? 'DR';

  const siteHeader = (
    <SiteHeader
      doctorName={doctorName}
      monogram={monogram}
      navItems={navItems}
      firstChamberId={firstChamberId}
    />
  );

  const siteFooter = (
    <SiteFooter
      doctor={doctor}
      chambers={chambers.map(({ chamber }) => chamber)}
    />
  );

  return (
    <PageShell bare header={siteHeader} footer={siteFooter}>
      <DocumentHead title={pageTitle} description={pageDescription} />

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div className="max-w-content mx-auto px-4 py-16">
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small text-center"
          >
            {error}
          </div>
        </div>
      ) : doctor ? (
        <>
          <HeroSection
            doctor={doctor}
            isDemo={doctor.slug === DEMO_SLUG}
            chamberIds={chamberIds}
            firstChamberId={firstChamberId}
            openSessionId={chambers.find((c) => c.openSessionId !== null)?.openSessionId ?? null}
          />
          <TrustRow />
          <HowItWorks />
          <ServicesGrid services={doctor.profile.services} />
          <ChamberSection chambers={chambers} />
          <FaqAccordion items={doctor.profile.faq} />
          <AboutSection doctor={doctor} firstChamberId={firstChamberId} />
        </>
      ) : null}
    </PageShell>
  );
}
