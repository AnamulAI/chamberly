import { Link } from "react-router-dom";
import ChamberlyMark from "../brand/ChamberlyMark";
import DoctorMark from "../brand/DoctorMark";
import { Phone, ChevronRight, ExternalLink } from "lucide-react";
import { useI18n } from "../../i18n";
import type { Doctor, Chamber } from "../../lib/db/doctors";
import { isEmbedded } from "../../lib/embed";
import { useDemoLinks } from "../../lib/demoLinks";

interface Props {
  doctor?: Doctor | null;
  chambers?: Chamber[];
}

/**
 * SiteFooter – deep teal background with four columns:
 * (a) Doctor brand + tagline · (b) Chambers · (c) Quick links · (d) For judges.
 * Bottom bar: disclaimer + Chamberly attribution + year.
 */
export default function SiteFooter({ doctor = null, chambers = [] }: Props) {
  const { t, lang } = useI18n();
  const bn = lang === "bn";

  const doctorName = doctor
    ? bn
      ? doctor.name_bn
      : doctor.name_en
    : "Chamberly";
  const monogram = doctor?.profile?.brand?.monogram ?? "DR";
  const tagline = doctor?.profile?.brand?.tagline
    ? bn
      ? doctor.profile.brand.tagline.bn
      : doctor.profile.brand.tagline.en
    : t.footerTaglineDefault;

  const year = new Date().getFullYear();

  const links = useDemoLinks();
  if (isEmbedded) return null;

  return (
    <footer className="relative overflow-hidden" aria-label="Site footer">
      {/* Thin gradient separator line */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-brand-400 to-transparent"
      />

      {/* Deep teal body */}
      <div className="bg-brand-900">
        {/* Subtle pattern */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* ── Column A: Doctor brand ── */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link
                to="/"
                className="inline-flex items-center gap-3 group mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                aria-label={bn ? "মূল পাতায় যান" : "Go to home page"}
              >
                <DoctorMark monogram={monogram} size={40} />
                <span className="text-h2 font-bold text-white group-hover:text-brand-200 transition-colors leading-tight">
                  {doctorName}
                </span>
              </Link>
              {tagline && (
                <p className="text-small text-brand-200 leading-relaxed mb-3 max-w-[220px]">
                  {tagline}
                </p>
              )}
              <span className="inline-block text-small text-brand-300 bg-brand-800/60 border border-brand-700 rounded-full px-3 py-0.5">
                {t.sampleBanner}
              </span>
            </div>

            {/* ── Column B: Chambers ── */}
            <div>
              <p className="text-small font-bold text-brand-200 uppercase tracking-widest mb-4">
                {t.footerChambers}
              </p>
              {chambers.length === 0 ? (
                <p className="text-small text-brand-400">—</p>
              ) : (
                <ul className="space-y-4">
                  {chambers.map((ch) => (
                    <li key={ch.id} className="text-small text-brand-300">
                      <p className="font-semibold text-brand-100 mb-0.5">{ch.name}</p>
                      {ch.phone && (
                        <a
                          href={`tel:${ch.phone}`}
                          className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-200 transition-colors mt-0.5"
                        >
                          <Phone size={12} strokeWidth={1.75} aria-hidden="true" />
                          {ch.phone}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* ── Column C: Quick links ── */}
            <div>
              <p className="text-small font-bold text-brand-200 uppercase tracking-widest mb-4">
                {t.footerQuickLinks}
              </p>
              <ul className="space-y-2.5">
                {[
                  { label: bn ? "মূল পাতা" : "Home", to: "/" },
                  { label: bn ? "পরিচিতি" : "About", to: "/#about" },
                  { label: bn ? "চেম্বার" : "Chambers", to: "/#chambers" },
                  { label: t.footerLiveQueue, to: links.queue },
                  { label: t.bookSerialButton, to: links.book },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                    >
                      <ChevronRight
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

            {/* ── Column D: For judges ── */}
            <div>
              <p className="text-small font-bold text-brand-200 uppercase tracking-widest mb-4">
                {t.footerForJudges}
              </p>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    to="/demo"
                    className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                  >
                    <ChevronRight
                      size={13}
                      strokeWidth={1.75}
                      className="text-brand-500 shrink-0"
                      aria-hidden="true"
                    />
                    {t.footerJudgeTour}
                  </Link>
                </li>
                <li>
                  <Link
                    to={links.studio}
                    className="inline-flex items-center gap-1.5 text-small text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
                  >
                    <ChevronRight
                      size={13}
                      strokeWidth={1.75}
                      className="text-brand-500 shrink-0"
                      aria-hidden="true"
                    />
                    {t.footerDemoStudio}
                  </Link>
                </li>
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
              </ul>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="relative border-t border-brand-800">
          <div className="max-w-content mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-small text-brand-400">
            <span>{t.footerDemoDisclaimer}</span>

            <span className="flex items-center gap-2">
              <ChamberlyMark size={16} />
              <Link
                to="/for-doctors"
                className="text-brand-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded"
              >
                {t.footerPoweredBy}
              </Link>
              <span className="text-brand-600 select-none">·</span>
              <span className="tabular">{year}</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
