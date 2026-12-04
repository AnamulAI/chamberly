import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";
import DoctorAvatar from "../illustrations/DoctorAvatar";
import type { Doctor } from "../../lib/db/doctors";

interface Props {
  doctor: Doctor;
}

export default function AboutTeaser({ doctor }: Props) {
  const { lang, t } = useI18n();
  const ref = useReveal();
  const about = lang === "bn" ? doctor.profile.about.bn : doctor.profile.about.en;

  if (!about) return null;

  return (
    <section className="bg-brand-50 py-16 md:py-24">
      <div className="max-w-content mx-auto px-4">
        <div
          ref={ref}
          className="reveal max-w-3xl mx-auto bg-white rounded-card border border-brand-100 shadow-card p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200"
        >
          {/* Avatar */}
          <div className="shrink-0 relative">
            <div aria-hidden="true" className="absolute inset-0 rounded-full bg-brand-100 blur-xl opacity-60 scale-110" />
            <div className="relative">
              <DoctorAvatar size={140} />
            </div>
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-1">
              {t.aboutTeaserEyebrow}
            </p>
            <h2 className="text-h1 font-bold text-ink-900 mb-3">{t.aboutTeaserTitle}</h2>
            <p className="text-body text-ink-600 leading-relaxed line-clamp-3 mb-5">
              {about}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-body font-bold text-brand-600 hover:text-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
            >
              {t.aboutTeaserLink}
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
