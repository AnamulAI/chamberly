import { Link } from "react-router-dom";
import { CalendarDays, BookOpen, Award, Languages } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";
import DoctorAvatar from "../illustrations/DoctorAvatar";
import Button from "../ui/Button";
import type { Doctor } from "../../lib/db/doctors";

interface Props {
  doctor: Doctor;
  firstChamberId?: string;
}

/**
 * AboutSection – the full "About the doctor" section embedded on the home page.
 * Has id="about" for hash navigation.
 *
 * Layout:
 *  - Large DoctorAvatar with three floating badge overlays
 *  - About text, education timeline, expertise chips, Book CTA
 */
export default function AboutSection({ doctor, firstChamberId }: Props) {
  const { lang, t } = useI18n();
  const bn = lang === "bn";
  const heroRef = useReveal();
  const detailsRef = useReveal();

  const name = bn ? doctor.name_bn : doctor.name_en;
  const about = bn ? doctor.profile.about.bn : doctor.profile.about.en;
  const languages = bn ? doctor.profile.languages.bn : doctor.profile.languages.en;
  const profileTitle = bn ? doctor.profile.title.bn : doctor.profile.title.en;
  const bookTo = firstChamberId ? `/book/${firstChamberId}` : "/demo";

  return (
    <section
      id="about"
      className="bg-brand-50 py-16 md:py-24 scroll-mt-20"
      aria-labelledby="about-heading"
    >
      <div className="max-w-content mx-auto px-4">

        {/* Section eyebrow */}
        <div className="text-center mb-10 md:mb-14">
          <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-2">
            {t.aboutSectionEyebrow}
          </p>
          <h2 id="about-heading" className="text-h1 font-bold text-ink-900">
            {t.aboutSectionTitle}
          </h2>
        </div>

        {/* Two-column: avatar + text */}
        <div
          ref={heroRef}
          className="reveal flex flex-col md:flex-row gap-12 md:gap-16 items-center md:items-start max-w-4xl mx-auto"
        >
          {/* Avatar with floating badges */}
          <div className="shrink-0 relative flex justify-center w-full md:w-auto">
            {/* Soft glow behind avatar */}
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-brand-200 opacity-50 blur-2xl"
            />

            <div className="relative">
              <DoctorAvatar size={220} photoUrl={doctor.photo_url} />

              {/* Badge: experience */}
              {doctor.experience_years !== null && (
                <div
                  className="absolute -right-4 top-6 bg-white rounded-xl border border-brand-100 shadow-card px-3 py-2 flex items-center gap-1.5 text-small font-semibold text-ink-800"
                  aria-hidden="true"
                >
                  <Award size={14} strokeWidth={1.75} className="text-brand-600 shrink-0" />
                  <span className="tabular">{doctor.experience_years}+</span>
                  <span className="text-ink-500 font-normal text-[11px] leading-tight max-w-[48px]">
                    {t.aboutSectionBadgeExperience}
                  </span>
                </div>
              )}

              {/* Badge: BMDC */}
              {doctor.bmdc_no && (
                <div
                  className="absolute -left-4 bottom-10 bg-white rounded-xl border border-brand-100 shadow-card px-3 py-2 flex items-center gap-1.5 text-small font-semibold text-ink-800"
                  aria-hidden="true"
                >
                  <BookOpen size={14} strokeWidth={1.75} className="text-brand-600 shrink-0" />
                  <span className="text-ink-500 font-normal text-[11px] leading-tight">
                    {t.aboutSectionBadgeBmdc}
                  </span>
                </div>
              )}

              {/* Badge: languages */}
              {languages && (
                <div
                  className="absolute -right-2 bottom-4 bg-white rounded-xl border border-brand-100 shadow-card px-3 py-2 flex items-center gap-1.5 text-small font-semibold text-ink-800"
                  aria-hidden="true"
                >
                  <Languages size={14} strokeWidth={1.75} className="text-brand-600 shrink-0" />
                  <span className="text-ink-500 font-normal text-[11px] leading-tight max-w-[56px] truncate">
                    {languages}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Text block */}
          <div className="flex-1 min-w-0">
            <h3 className="text-[32px] leading-[1.15] font-bold text-ink-900 mb-1">
              {name}
            </h3>
            {profileTitle && (
              <p className="text-brand-700 font-semibold text-body mb-4">
                {profileTitle}
              </p>
            )}

            {doctor.bmdc_no && (
              <p className="text-small text-ink-500 mb-5">
                {t.bmdcLabel}:{" "}
                <span className="font-bold text-ink-700 tabular">
                  {doctor.bmdc_no}
                </span>
              </p>
            )}

            {about && (
              <p className="text-body text-ink-600 leading-relaxed mb-6 max-w-prose">
                {about}
              </p>
            )}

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

            {/* Education timeline */}
            {doctor.profile.education.length > 0 && (
              <div ref={detailsRef} className="reveal mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen
                    size={18}
                    strokeWidth={1.75}
                    className="text-brand-600"
                    aria-hidden="true"
                  />
                  <h4 className="text-h2 font-bold text-ink-900">
                    {t.aboutSectionEducation}
                  </h4>
                </div>
                <ol className="relative pl-5 border-l-2 border-brand-100 space-y-4">
                  {doctor.profile.education.map((item, i) => {
                    const instituteName =
                      typeof item.institute === "object"
                        ? bn
                          ? item.institute.bn
                          : item.institute.en
                        : String(item.institute);
                    return (
                      <li key={i} className="relative">
                        <span
                          className="absolute -left-[21px] top-3 w-3 h-3 rounded-full bg-brand-600 border-2 border-brand-50 ring-2 ring-brand-100"
                          aria-hidden="true"
                        />
                        <div className="bg-white rounded-card border border-ink-100 shadow-card px-4 py-3 hover:border-brand-200 hover:shadow-card-hover transition-all duration-150">
                          <p className="text-small font-bold text-ink-900">
                            {item.degree}
                          </p>
                          <p className="text-small text-ink-600 mt-0.5">
                            {instituteName}
                          </p>
                          {item.year && (
                            <div className="mt-1 inline-flex items-center gap-1 text-small text-ink-400 tabular">
                              <CalendarDays
                                size={11}
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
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

            {/* Languages row */}
            {languages && (
              <p className="text-small text-ink-600 mb-8">
                <span className="font-semibold text-ink-700">
                  {t.aboutSectionLanguages}:{" "}
                </span>
                {languages}
              </p>
            )}

            {/* Book CTA */}
            <Link to={bookTo}>
              <Button variant="primary" size="lg">
                {t.aboutSectionBook}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
