import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { toBengaliDigits } from "../../domain/format";
import DoctorAvatar from "../illustrations/DoctorAvatar";
import Badge from "../ui/Badge";
import TodayCard from "./TodayCard";
import type { Doctor } from "../../lib/db/doctors";

interface Props {
  doctor: Doctor;
  isDemo: boolean;
  chamberIds: string[];
  firstChamberId?: string;
  /** ID of an open session today, to link the queue button to the right page */
  openSessionId?: string | null;
}

export default function HeroSection({ doctor, isDemo, chamberIds, firstChamberId, openSessionId }: Props) {
  const { lang, t } = useI18n();
  const bn = lang === "bn";

  const nameBn = doctor.name_bn;
  const nameEn = doctor.name_en;
  const tagline = bn ? doctor.profile.brand.tagline.bn : doctor.profile.brand.tagline.en;
  const profileTitle = bn ? doctor.profile.title.bn : doctor.profile.title.en;
  const experienceStr = doctor.experience_years !== null
    ? bn
      ? `${toBengaliDigits(String(doctor.experience_years))} ${t.experienceYears}`
      : `${doctor.experience_years} ${t.experienceYears}`
    : null;

  const bookTo = firstChamberId ? `/book/${firstChamberId}` : "/demo";
  const queueTo = openSessionId ? `/q/${openSessionId}` : "/demo";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-surface to-surface pt-14 pb-20 md:pt-20 md:pb-28">
      {/* Decorative background blobs */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-brand-100 opacity-40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-72 h-72 rounded-full bg-brand-200 opacity-20 blur-3xl" />

      <div className="relative max-w-content mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">

          {/* ── LEFT COLUMN ── */}
          <div className="order-2 md:order-1 animate-fade-in">
            {isDemo && (
              <div className="mb-5">
                <Badge variant="warn">{t.sampleBanner}</Badge>
              </div>
            )}

            {tagline && (
              <p className="text-brand-600 font-semibold text-body mb-4 leading-snug tracking-wide uppercase text-small">
                {tagline}
              </p>
            )}

            {/* Bengali name — headline */}
            <h1 className="text-[38px] md:text-[44px] leading-[1.12] font-bold text-ink-900 mb-1.5">
              {nameBn}
            </h1>
            {nameBn !== nameEn && (
              <p className="text-[22px] font-semibold text-ink-400 mb-3 leading-snug">{nameEn}</p>
            )}

            {/* Title */}
            {profileTitle && (
              <p className="text-brand-700 font-medium text-body mb-5">{profileTitle}</p>
            )}

            {/* BMDC + experience */}
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mb-6">
              {doctor.bmdc_no && (
                <span className="text-small text-ink-500 flex items-center gap-1">
                  <span className="font-medium">{t.bmdcLabel}:</span>
                  <span className="text-ink-700 font-bold tabular">{doctor.bmdc_no}</span>
                </span>
              )}
              {experienceStr && (
                <span className="text-small text-ink-700 font-bold">{experienceStr}</span>
              )}
            </div>

            {/* Expertise chips */}
            {doctor.expertise.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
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

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <Link
                to={bookTo}
                className="inline-flex items-center justify-center h-12 px-7 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-semibold text-body rounded-btn shadow-md hover:shadow-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {t.heroBookButton}
              </Link>
              <Link
                to={queueTo}
                className="inline-flex items-center justify-center h-12 px-7 bg-white hover:bg-brand-50 text-brand-700 border border-brand-200 font-semibold text-body rounded-btn shadow-sm hover:shadow-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {t.heroQueueButton}
              </Link>
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="order-1 md:order-2 flex justify-center md:justify-end">
            {/*
              Outer wrapper provides space for the floating cards.
              Padding-bottom makes room for the TodayCard below the circle.
              Padding-top / padding-right give the fees badge room top-right.
            */}
            <div className="relative pt-10 pb-2 px-6 md:px-8" style={{ animationDelay: "80ms" }}>
              {/* Teal blob behind avatar */}
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[55%] w-[280px] h-[280px] rounded-full bg-gradient-to-br from-brand-200 to-brand-100 opacity-70 blur-xl"
              />
              {/* Subtle ring */}
              <div
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[55%] w-[300px] h-[300px] rounded-full border-2 border-brand-200 opacity-40"
              />

              {/* Avatar */}
              <div className="relative z-10 drop-shadow-xl animate-fade-in" style={{ animationDelay: "120ms" }}>
                <DoctorAvatar size={280} photoUrl={doctor.photo_url} />
              </div>

              {/* TodayCard — in normal flow just below the avatar, so a taller card
                  (status banner) never covers the avatar */}
              <div
                className="relative z-20 -mt-4 mx-auto md:ml-0 md:-ml-2 w-64 animate-slide-up shadow-card-hover rounded-card"
                style={{ animationDelay: "250ms" }}
              >
                <TodayCard chamberIds={chamberIds} />
              </div>

              {/* Floating "Fees shown upfront" badge — top-right, outside the face */}
              <div
                className="absolute top-0 right-0 z-20 bg-white/85 backdrop-blur-md rounded-2xl border border-brand-100 shadow-card px-3.5 py-2.5 flex items-center gap-2 animate-slide-up"
                style={{ animationDelay: "300ms" }}
                aria-label={t.feesUpfront}
              >
                <span className="w-8 h-8 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 text-brand-600" aria-hidden="true">
                    <path d="M10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2Zm0 3.5v1M10 9v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                    <circle cx="10" cy="14.5" r=".5" fill="currentColor"/>
                  </svg>
                </span>
                <span className="text-small font-semibold text-ink-700 whitespace-nowrap leading-tight">{t.feesUpfront}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
