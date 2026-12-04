import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Languages, BookOpen } from "lucide-react";
import { useI18n } from "../../i18n";
import PageShell from "../../components/ui/PageShell";
import DocumentHead from "../../components/DocumentHead";
import SiteHeader from "../../components/layout/SiteHeader";
import SiteFooter from "../../components/layout/SiteFooter";
import DoctorAvatar from "../../components/illustrations/DoctorAvatar";
import BackLink from "../../components/layout/BackLink";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { useReveal } from "../../components/motion/useReveal";
import {
  getDoctorBySlug,
  getChambersByDoctor,
} from "../../lib/db/doctors";
import type { Doctor, Chamber } from "../../lib/db/doctors";

const DEMO_SLUG = "demo-doctor";

function LoadingSkeleton() {
  return (
    <div className="max-w-content mx-auto px-4 py-16 space-y-6 animate-pulse">
      <div className="bg-surface-card rounded-card border border-ink-100 h-64" />
      <div className="bg-surface-card rounded-card border border-ink-100 h-48" />
    </div>
  );
}

export default function AboutPage() {
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [chambers, setChambers] = useState<Chamber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const doc = await getDoctorBySlug(DEMO_SLUG);
        if (cancelled) return;
        if (!doc) { setError(t.doctorNotFound); return; }
        setDoctor(doc);
        const chs = await getChambersByDoctor(doc.id);
        if (!cancelled) setChambers(chs);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : t.errorLoadingDoctor);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doctorName = doctor
    ? bn ? doctor.name_bn : doctor.name_en
    : "About";

  const navItems = [
    { label: bn ? "মূল পাতা" : "Home", to: "/" },
    { label: bn ? "পরিচিতি" : "About", to: "/about" },
    { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
    { label: bn ? "লাইভ কিউ" : "Live Queue", to: "/demo" },
  ];

  const monogram = doctor?.profile?.brand?.monogram ?? "DR";
  const firstChamberId = chambers[0]?.id;

  const siteHeader = (
    <SiteHeader
      doctorName={doctorName}
      monogram={monogram}
      navItems={navItems}
      firstChamberId={firstChamberId}
    />
  );

  return (
    <PageShell bare header={siteHeader} footer={<SiteFooter chambers={chambers} />}>
      <DocumentHead
        title={`${t.aboutPageTitle} – ${doctorName}`}
        description={doctor ? (bn ? doctor.profile.about.bn : doctor.profile.about.en) : ""}
      />

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div className="max-w-content mx-auto px-4 py-16">
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small text-center">
            {error}
          </div>
        </div>
      ) : doctor ? (
        <AboutContent doctor={doctor} lang={lang} t={t} firstChamberId={firstChamberId} />
      ) : null}
    </PageShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function AboutContent({
  doctor,
  lang,
  t,
  firstChamberId,
}: {
  doctor: Doctor;
  lang: "bn" | "en";
  t: ReturnType<typeof useI18n>["t"];
  firstChamberId?: string;
}) {
  const bn = lang === "bn";
  const heroRef = useReveal();
  const detailsRef = useReveal();
  const ctaRef = useReveal();

  const name = bn ? doctor.name_bn : doctor.name_en;
  const about = bn ? doctor.profile.about.bn : doctor.profile.about.en;
  const languages = bn ? doctor.profile.languages.bn : doctor.profile.languages.en;
  const profileTitle = bn ? doctor.profile.title.bn : doctor.profile.title.en;
  const bookTo = firstChamberId ? `/book/${firstChamberId}` : "/demo";

  return (
    <div className="bg-surface">

      {/* ── Hero band ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-surface to-surface pt-10 pb-16 md:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-24 w-80 h-80 rounded-full bg-brand-100 opacity-50 blur-3xl" />

        <div className="relative max-w-content mx-auto px-4">
          {/* Nav */}
          <div className="flex flex-col gap-1 mb-8">
            <BackLink to="/" label={t.aboutBackLink} />
            <Breadcrumbs
              crumbs={[
                { label: bn ? "মূল পাতা" : "Home", to: "/" },
                { label: t.aboutPageTitle },
              ]}
            />
          </div>

          {/* Sample banner */}
          <div className="mb-6">
            <Badge variant="warn">{t.sampleBanner}</Badge>
          </div>

          {/* Two-column: avatar + text */}
          <div
            ref={heroRef}
            className="reveal flex flex-col md:flex-row gap-10 md:gap-16 items-center md:items-start"
          >
            {/* Avatar with blob */}
            <div className="shrink-0 relative flex justify-center w-full md:w-auto">
              <div aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-brand-200 opacity-40 blur-2xl" />
              <div className="relative">
                <DoctorAvatar size={200} />
              </div>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-1">
                {t.aboutPageEyebrow}
              </p>
              <h1 className="text-[36px] leading-[1.15] font-bold text-ink-900 mb-1">{name}</h1>
              {profileTitle && (
                <p className="text-brand-700 font-semibold text-body mb-4">{profileTitle}</p>
              )}

              {doctor.bmdc_no && (
                <p className="text-small text-ink-500 mb-5">
                  {t.bmdcLabel}:{" "}
                  <span className="font-bold text-ink-700 tabular">{doctor.bmdc_no}</span>
                </p>
              )}

              {about && (
                <p className="text-body text-ink-600 leading-relaxed max-w-prose">{about}</p>
              )}

              {/* Expertise chips inline */}
              {doctor.expertise.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {doctor.expertise.map((item) => (
                    <span
                      key={item}
                      className="bg-white text-brand-700 border border-brand-200 text-small font-semibold rounded-full px-3.5 py-1 shadow-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Details section ── */}
      <section className="bg-surface py-14 md:py-20">
        <div className="max-w-content mx-auto px-4">
          <div
            ref={detailsRef}
            className="reveal max-w-2xl mx-auto space-y-12"
          >

            {/* Education timeline */}
            {doctor.profile.education.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <BookOpen size={20} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />
                  <h2 className="text-h2 font-bold text-ink-900">{t.educationTitle}</h2>
                </div>
                <ol className="relative pl-6 border-l-2 border-brand-100 space-y-6">
                  {doctor.profile.education.map((item, i) => {
                    const instituteName = typeof item.institute === "object"
                      ? (bn ? item.institute.bn : item.institute.en)
                      : String(item.institute);
                    return (
                      <li
                        key={i}
                        className="relative"
                        style={{ animationDelay: `${i * 80}ms` }}
                      >
                        {/* Timeline dot */}
                        <span
                          className="absolute -left-[25px] top-3 w-3.5 h-3.5 rounded-full bg-brand-600 border-2 border-surface ring-2 ring-brand-100"
                          aria-hidden="true"
                        />
                        <div className="bg-white rounded-card border border-ink-100 shadow-card px-5 py-4 hover:border-brand-200 hover:shadow-card-hover transition-all duration-150">
                          <p className="text-body font-bold text-ink-900">{item.degree}</p>
                          <p className="text-small text-ink-600 mt-0.5">{instituteName}</p>
                          {item.year && (
                            <div className="mt-1.5 inline-flex items-center gap-1 text-small text-ink-400 tabular">
                              <CalendarDays size={12} strokeWidth={1.75} aria-hidden="true" />
                              {item.year}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Languages */}
            {languages && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Languages size={20} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />
                  <h2 className="text-h2 font-bold text-ink-900">{t.languagesLabel}</h2>
                </div>
                <p className="text-body text-ink-600 pl-7">{languages}</p>
              </div>
            )}

            {/* Degrees (from the degrees column) */}
            {doctor.degrees.length > 0 && (
              <div>
                <h2 className="text-h2 font-bold text-ink-900 mb-3">{t.degreesLabel}</h2>
                <p className="text-body text-ink-600">{doctor.degrees.join(", ")}</p>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* ── CTA band ── */}
      <section className="bg-brand-50 py-14 md:py-20">
        <div className="max-w-content mx-auto px-4">
          <div
            ref={ctaRef}
            className="reveal max-w-lg mx-auto text-center"
          >
            <h2 className="text-h1 font-bold text-ink-900 mb-3">{t.bookSerialButton}</h2>
            <p className="text-body text-ink-500 mb-7 leading-relaxed">
              {bn
                ? "অনলাইনে সিরিয়াল নিন। টোকেন নম্বর ও এসএমএস পাবেন।"
                : "Book online and get a token number with SMS confirmation."}
            </p>
            <Link to={bookTo}>
              <Button variant="primary" size="lg">
                {t.aboutBookCta}
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
