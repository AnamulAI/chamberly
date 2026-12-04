import { Ear, Wind, Mic, FileText, Stethoscope, Heart, Eye, Activity } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";
import type { ServiceItem } from "../../lib/db/doctors";

// Map string icon names from the profile to lucide components
const ICON_MAP: Record<string, LucideIcon> = {
  ear: Ear,
  wind: Wind,
  mic: Mic,
  "file-text": FileText,
  stethoscope: Stethoscope,
  heart: Heart,
  eye: Eye,
  activity: Activity,
};

function ServiceIcon({ name }: { name: string }) {
  const Icon = ICON_MAP[name] ?? Stethoscope;
  return <Icon size={22} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />;
}

interface Props {
  services: ServiceItem[];
}

export default function ServicesGrid({ services }: Props) {
  const { lang, t } = useI18n();
  const headerRef = useReveal();

  if (services.length === 0) return null;

  return (
    <section className="bg-surface py-16 md:py-24">
      <div className="max-w-content mx-auto px-4">
        <div ref={headerRef} className="reveal text-center mb-12">
          <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-2">
            {t.servicesEyebrow}
          </p>
          <h2 className="text-h1 font-bold text-ink-900">{t.servicesTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((svc, i) => (
            <ServiceCard key={i} service={svc} lang={lang} delay={i * 60} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  lang,
  delay,
}: {
  service: ServiceItem;
  lang: "bn" | "en";
  delay: number;
}) {
  const ref = useReveal();
  const label = lang === "bn" ? service.bn : service.en;

  return (
    <div
      ref={ref}
      className="reveal bg-white rounded-card border border-ink-100 shadow-card p-5 flex gap-4 items-start hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 cursor-default"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
        <ServiceIcon name={service.icon} />
      </div>
      <p className="text-body font-semibold text-ink-800 leading-snug mt-1">{label}</p>
    </div>
  );
}
