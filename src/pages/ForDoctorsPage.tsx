import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Globe,
  MapPin,
  Calendar,
  Hash,
  ShieldCheck,
  MessageSquare,
  Smartphone,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Code2,
} from "lucide-react";
import ChamberlyMark from "../components/brand/ChamberlyMark";
import LanguageToggle from "../components/LanguageToggle";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import { useReveal } from "../components/motion/useReveal";
import { useI18n } from "../i18n";
import { FOUNDER_LINKEDIN_URL, COMPANY_URL, FOUNDER_PHOTO_URL } from "../config/founder";

/* ------------------------------------------------------------------ */
/* Sub-components                                                       */
/* ------------------------------------------------------------------ */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block text-small font-semibold text-brand-600 tracking-widest uppercase mb-3">
      {children}
    </span>
  );
}

/** Three-panel hero visual: doctor card → queue card → SMS bubble */
function HeroVisual() {
  return (
    <div
      className="relative w-full max-w-xs mx-auto select-none"
      aria-hidden="true"
    >
      {/* Doctor card */}
      <div className="bg-white border border-ink-100 rounded-card shadow-card p-4 mb-3 animate-fade-in">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
            <span className="text-small font-bold text-brand-700">NA</span>
          </div>
          <div>
            <p className="text-small font-bold text-ink-900 leading-tight">
              Dr. Nomun Ahmed (Demo)
            </p>
            <p className="text-small text-ink-400 leading-tight">
              ENT Specialist · Chattogram
            </p>
          </div>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {["Sun · Tue · Thu", "Mon · Wed"].map((chip) => (
            <span
              key={chip}
              className="text-small bg-brand-50 text-brand-700 border border-brand-200 rounded-full px-2.5 py-0.5"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* Live queue card */}
      <div
        className="bg-white border border-ink-100 rounded-card shadow-card p-4 mb-3 animate-fade-in"
        style={{ animationDelay: "60ms" }}
      >
        <div className="flex items-center justify-between mb-2">
          <p className="text-small font-bold text-ink-900">Live queue</p>
          <span className="flex items-center gap-1.5 text-small text-brand-600">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse-dot shrink-0" />
            Live
          </span>
        </div>
        <div className="space-y-1.5">
          {[
            { tok: "04", name: "R*** K***", active: true },
            { tok: "05", name: "S*** B***", active: false },
          ].map((row) => (
            <div
              key={row.tok}
              className={`flex items-center gap-2 rounded-btn px-2 py-1.5 ${
                row.active
                  ? "bg-brand-50 border border-brand-200"
                  : "bg-ink-50 border border-ink-200"
              }`}
            >
              <span
                className={`text-small font-bold tabular w-6 text-center ${
                  row.active ? "text-brand-700" : "text-ink-500"
                }`}
              >
                {row.tok}
              </span>
              <span
                className={`text-small ${
                  row.active ? "text-ink-800 font-medium" : "text-ink-500"
                }`}
              >
                {row.name}
              </span>
              {row.active && (
                <span className="ml-auto text-small text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                  In room
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SMS bubble */}
      <div
        className="bg-white border border-ink-100 rounded-card shadow-card p-4 animate-fade-in"
        style={{ animationDelay: "120ms" }}
      >
        <p className="text-small font-bold text-ink-700 mb-2">SMS</p>
        <div className="bg-brand-600 text-white text-small rounded-xl rounded-tl-sm px-3 py-2 max-w-[90%]">
          Token 05: Your turn is 2 patients away. Please head to the chamber.
        </div>
      </div>

      {/* Decorative dot grid */}
      <div
        className="pointer-events-none absolute -top-6 -right-6 w-32 h-32 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #0F766E 1.5px, transparent 1.5px)",
          backgroundSize: "12px 12px",
        }}
      />
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex gap-4 items-start">
      <div className="shrink-0 w-10 h-10 rounded-btn bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600">
        {icon}
      </div>
      <div>
        <p className="text-body font-semibold text-ink-900 mb-1">{title}</p>
        <p className="text-small text-ink-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function Step({
  num,
  title,
  desc,
}: {
  num: number;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex gap-4 items-start">
      <div className="shrink-0 w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold tabular text-body leading-none">
        {num}
      </div>
      <div>
        <p className="text-body font-semibold text-ink-900 mb-1">{title}</p>
        <p className="text-small text-ink-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                               */
/* ------------------------------------------------------------------ */

function LandingHeader() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-200 ${
        scrolled
          ? "bg-surface-card/90 backdrop-blur-md shadow-[0_2px_12px_0_rgb(0_0_0/0.08)] border-b border-ink-100"
          : "bg-surface-card border-b border-ink-100"
      }`}
    >
      <div className="max-w-content mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/for-doctors"
          onClick={(e) => {
            // Already on Chamberly's home: go back to the top instead of doing nothing.
            if (window.location.pathname === "/for-doctors") {
              e.preventDefault();
              const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
              window.history.replaceState(null, "", "/for-doctors");
            }
          }}
          className="flex items-center gap-2.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
          aria-label="Chamberly – for doctors"
        >
          <ChamberlyMark size={28} />
          <span className="text-h2 font-bold text-ink-900 group-hover:text-brand-700 transition-colors leading-none">
            Chamberly
          </span>
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Chamberly navigation"
        >
          {[
            { label: t.fdHowItWorksNav, to: "#how-it-works" },
            { label: t.fdForPatientsNav, to: "/" },
            { label: t.fdFounderNav, to: "#founder" },
          ].map((item) => (
            <a
              key={item.to}
              href={item.to.startsWith("/") ? undefined : item.to}
              {...(item.to.startsWith("/")
                ? {}
                : { href: item.to })}
              onClick={
                item.to.startsWith("/")
                  ? undefined
                  : (e) => {
                      e.preventDefault();
                      document
                        .querySelector(item.to)
                        ?.scrollIntoView({ behavior: "smooth" });
                    }
              }
              className="px-3 py-2 rounded-btn text-small font-medium text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <LanguageToggle />
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center h-10 px-4 bg-brand-600 hover:bg-brand-700 text-white text-small font-semibold rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            {t.fdSeeLiveDemoBtn}
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

function LandingFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden" aria-label="Chamberly footer">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-brand-400 to-transparent"
      />
      <div className="bg-brand-900 relative">
        {/* Subtle dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative max-w-content mx-auto px-4 pt-14 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link
                to="/for-doctors"
                className="inline-flex items-center gap-3 group mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                aria-label="Chamberly home"
              >
                <ChamberlyMark size={36} />
                <span className="text-h2 font-bold text-white group-hover:text-brand-200 transition-colors leading-tight">
                  Chamberly
                </span>
              </Link>
              <p className="text-small text-brand-200 leading-relaxed max-w-[220px]">
                {t.fdFooterTagline}
              </p>
            </div>

            {/* Quick links */}
            <div>
              <p className="text-small font-bold text-brand-200 uppercase tracking-widest mb-4">
                {t.fdFooterLinks}
              </p>
              <ul className="space-y-2.5">
                {[
                  { label: t.fdFooterForDoctors, to: "/for-doctors" },
                  { label: t.fdFooterDemoProduct, to: "/" },
                  { label: t.footerJudgeTour, to: "/demo" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                    >
                      <ArrowRight
                        size={13}
                        strokeWidth={1.75}
                        className="text-brand-500 shrink-0"
                        aria-hidden="true"
                      />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Open source */}
            <div>
              <p className="text-small font-bold text-brand-200 uppercase tracking-widest mb-4">
                {t.fdOpenSourceEyebrow}
              </p>
              <ul className="space-y-2.5">
                <li>
                  <a
                    href="https://github.com/AnamulAI/chamberly"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                  >
                    <ExternalLink
                      size={13}
                      strokeWidth={1.75}
                      className="text-brand-500 shrink-0"
                      aria-hidden="true"
                    />
                    {t.footerGitHub}
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.anamulhoque.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                  >
                    <ExternalLink
                      size={13}
                      strokeWidth={1.75}
                      className="text-brand-500 shrink-0"
                      aria-hidden="true"
                    />
                    {t.fdFounderWebsiteLink}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative border-t border-brand-800">
          <div className="max-w-content mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-small text-brand-400">
            <span>{t.footerDemoDisclaimer}</span>
            <span className="flex items-center gap-2">
              <ChamberlyMark size={16} />
              <span className="text-brand-300">Chamberly</span>
              <span className="text-brand-600 select-none">·</span>
              <span className="tabular">{year}</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

export default function ForDoctorsPage() {
  const { t } = useI18n();

  const heroRef = useReveal();
  const problemRef = useReveal();
  const featuresRef = useReveal();
  const howWorksRef = useReveal();
  const modelRef = useReveal();
  const openSourceRef = useReveal();
  const founderRef = useReveal();

  const features = [
    {
      icon: <Globe size={20} strokeWidth={1.75} />,
      title: t.fdFeatureWebsite,
      desc: t.fdFeatureWebsiteDesc,
    },
    {
      icon: <MapPin size={20} strokeWidth={1.75} />,
      title: t.fdFeatureChambers,
      desc: t.fdFeatureChambersDesc,
    },
    {
      icon: <Hash size={20} strokeWidth={1.75} />,
      title: t.fdFeatureBooking,
      desc: t.fdFeatureBookingDesc,
    },
    {
      icon: <ShieldCheck size={20} strokeWidth={1.75} />,
      title: t.fdFeatureFairQueue,
      desc: t.fdFeatureFairQueueDesc,
    },
    {
      icon: <MessageSquare size={20} strokeWidth={1.75} />,
      title: t.fdFeatureSms,
      desc: t.fdFeatureSmsDesc,
    },
    {
      icon: <Smartphone size={20} strokeWidth={1.75} />,
      title: t.fdFeatureAssistant,
      desc: t.fdFeatureAssistantDesc,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <LandingHeader />

      <main className="flex-1 pb-20 sm:pb-0">
        {/* ── 1. Hero ── */}
        <section
          className="max-w-content mx-auto px-4 pt-16 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          aria-labelledby="hero-heading"
        >
          <div ref={heroRef} className="reveal">
            <Badge variant="brand" className="mb-5">
              <Calendar size={13} strokeWidth={1.75} aria-hidden="true" />
              Chamberly for Doctors
            </Badge>
            <h1
              id="hero-heading"
              className="text-hero font-bold text-ink-900 leading-tight mb-5"
            >
              {t.fdHeroHeadline}
            </h1>
            <p className="text-body text-ink-500 leading-relaxed mb-8 max-w-lg">
              {t.fdHeroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 h-12 px-6 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {t.fdHeroDemoSiteBtn}
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 h-12 px-6 bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 font-semibold rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {t.fdHeroJudgeTourBtn}
              </Link>
            </div>
          </div>

          {/* Visual */}
          <div className="hidden lg:flex items-center justify-center">
            <HeroVisual />
          </div>
        </section>

        {/* ── 2. The problem ── */}
        <section
          id="problem"
          className="bg-ink-50 border-y border-ink-200 py-16"
          aria-labelledby="problem-heading"
        >
          <div
            ref={problemRef}
            className="reveal max-w-content mx-auto px-4"
          >
            <Eyebrow>{t.fdProblemEyebrow}</Eyebrow>
            <h2
              id="problem-heading"
              className="text-h1 font-bold text-ink-900 mb-8 max-w-2xl"
            >
              {t.fdProblemTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[t.fdProblemP1, t.fdProblemP2, t.fdProblemP3].map(
                (para, i) => (
                  <Card key={i} padding="md">
                    <p className="text-body text-ink-600 leading-relaxed">
                      {para}
                    </p>
                  </Card>
                )
              )}
            </div>
          </div>
        </section>

        {/* ── 3. What a doctor gets ── */}
        <section
          id="features"
          className="py-16"
          aria-labelledby="features-heading"
        >
          <div
            ref={featuresRef}
            className="reveal max-w-content mx-auto px-4"
          >
            <Eyebrow>{t.fdWhatDoctorGetsEyebrow}</Eyebrow>
            <h2
              id="features-heading"
              className="text-h1 font-bold text-ink-900 mb-10 max-w-xl"
            >
              {t.fdWhatDoctorGetsTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((f) => (
                <FeatureItem
                  key={f.title}
                  icon={f.icon}
                  title={f.title}
                  desc={f.desc}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. How it works ── */}
        <section
          id="how-it-works"
          className="bg-brand-50 border-y border-brand-100 py-16"
          aria-labelledby="how-works-heading"
        >
          <div
            ref={howWorksRef}
            className="reveal max-w-content mx-auto px-4"
          >
            <Eyebrow>{t.fdHowWorksEyebrow}</Eyebrow>
            <h2
              id="how-works-heading"
              className="text-h1 font-bold text-ink-900 mb-10"
            >
              {t.fdHowWorksTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl">
              <Step num={1} title={t.fdHowStep1Title} desc={t.fdHowStep1Desc} />
              <Step num={2} title={t.fdHowStep2Title} desc={t.fdHowStep2Desc} />
              <Step num={3} title={t.fdHowStep3Title} desc={t.fdHowStep3Desc} />
            </div>
          </div>
        </section>

        {/* ── 5. Model and status ── */}
        <section className="py-16" aria-labelledby="model-heading">
          <div
            ref={modelRef}
            className="reveal max-w-content mx-auto px-4 max-w-2xl"
          >
            <Eyebrow>{t.fdModelEyebrow}</Eyebrow>
            <h2
              id="model-heading"
              className="text-h1 font-bold text-ink-900 mb-5"
            >
              {t.fdModelTitle}
            </h2>
            <p className="text-body text-ink-600 leading-relaxed mb-6">
              {t.fdModelBody}
            </p>
            <Card padding="md" className="flex items-start gap-3">
              <CheckCircle2
                size={20}
                strokeWidth={1.75}
                className="text-brand-600 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-small font-bold text-ink-900 mb-0.5">
                  {t.fdStatusLabel}
                </p>
                <p className="text-small text-ink-500 leading-relaxed">
                  {t.fdStatusBody}
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* ── 6. Open source ── */}
        <section
          className="bg-ink-50 border-y border-ink-200 py-16"
          aria-labelledby="oss-heading"
        >
          <div
            ref={openSourceRef}
            className="reveal max-w-content mx-auto px-4"
          >
            <Eyebrow>{t.fdOpenSourceEyebrow}</Eyebrow>
            <h2
              id="oss-heading"
              className="text-h1 font-bold text-ink-900 mb-4"
            >
              {t.fdOpenSourceTitle}
            </h2>
            <p className="text-body text-ink-600 leading-relaxed mb-6 max-w-xl">
              {t.fdOpenSourceBody}
            </p>
            <a
              href="https://github.com/AnamulAI/chamberly"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-11 px-5 bg-ink-900 hover:bg-ink-800 text-white text-small font-semibold rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-700 focus-visible:ring-offset-2"
            >
              <Code2 size={18} strokeWidth={1.75} aria-hidden="true" />
              {t.fdOpenSourceLink}
              <ExternalLink
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="opacity-60"
              />
            </a>
          </div>
        </section>

        {/* ── 7. Founder ── */}
        <section
          id="founder"
          className="py-16"
          aria-labelledby="founder-heading"
        >
          <div
            ref={founderRef}
            className="reveal max-w-content mx-auto px-4 max-w-2xl"
          >
            <Eyebrow>{t.fdFounderEyebrow}</Eyebrow>
            <Card padding="lg">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <img
                  src={FOUNDER_PHOTO_URL}
                  alt="Mohammad Anamul Hoque, founder of Chamberly and Lcino"
                  width={96}
                  height={96}
                  loading="lazy"
                  className="shrink-0 w-24 h-24 rounded-full object-cover ring-4 ring-brand-100 shadow-card"
                />
                <div className="flex-1 min-w-0">
                  <h2
                    id="founder-heading"
                    className="text-h2 font-bold text-ink-900 mb-1"
                  >
                    {t.fdFounderTitle}
                  </h2>
                  <p className="text-small text-ink-500 mb-3">
                    {t.fdFounderSubtitle}
                  </p>
                  <p className="text-small text-ink-600 mb-4 max-w-prose">
                    {t.fdCompanyLine}{" "}
                    <a
                      href={COMPANY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-600 hover:text-brand-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
                    >
                      {t.fdCompanyLink}
                    </a>
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="https://www.anamulhoque.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-small font-semibold text-brand-600 hover:text-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
                    >
                      <Globe
                        size={15}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      {t.fdFounderWebsiteLink}
                      <ExternalLink
                        size={12}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="opacity-60"
                      />
                    </a>
                    <a
                      href={FOUNDER_LINKEDIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-small font-semibold text-brand-600 hover:text-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
                    >
                      {t.fdFounderLinkedInLink}
                      <ExternalLink
                        size={12}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="opacity-60"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <LandingFooter />

      {/* Floating judge tour button (reuses the standard one) */}
      {/* Rendered via a small inline button so we don't need PageShell */}
      <_FloatingJudgeTour />
    </div>
  );
}

/** Minimal floating "Judge tour" link for this page (doesn't use PageShell). */
function _FloatingJudgeTour() {
  return (
    <Link
      to="/demo"
      aria-label="Judge tour"
      className="fixed bottom-4 right-4 z-50 bg-brand-600 hover:bg-brand-700 text-white shadow-modal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2
        w-12 h-12 rounded-full flex items-center justify-center
        sm:w-auto sm:h-11 sm:rounded-btn sm:flex sm:items-center sm:gap-2 sm:px-4 sm:text-small sm:font-semibold"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M3 7l9 6 9-6" />
      </svg>
      <span className="hidden sm:inline">Judge tour</span>
    </Link>
  );
}
