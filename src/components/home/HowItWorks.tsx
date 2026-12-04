import { Calendar, MessageSquare, Monitor, FileText } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";

const STEPS = [
  { icon: Calendar,       titleKey: "howStep1Title" as const, descKey: "howStep1Desc" as const },
  { icon: MessageSquare,  titleKey: "howStep2Title" as const, descKey: "howStep2Desc" as const },
  { icon: Monitor,        titleKey: "howStep3Title" as const, descKey: "howStep3Desc" as const },
  { icon: FileText,       titleKey: "howStep4Title" as const, descKey: "howStep4Desc" as const },
];

export default function HowItWorks() {
  const { t } = useI18n();
  const headerRef = useReveal();

  return (
    <section className="bg-brand-50 py-16 md:py-24">
      <div className="max-w-content mx-auto px-4">
        {/* Section header */}
        <div ref={headerRef} className="reveal text-center mb-14">
          <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-2">
            {t.howItWorksEyebrow}
          </p>
          <h2 className="text-h1 font-bold text-ink-900">{t.howItWorksTitle}</h2>
        </div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Connecting line (desktop only) — sits behind the step icons */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-7 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-200 via-brand-300 to-brand-200"
          />

          {STEPS.map(({ icon: Icon, titleKey, descKey }, i) => (
            <StepCard
              key={titleKey}
              number={i + 1}
              icon={<Icon size={22} strokeWidth={1.75} className="text-brand-600" aria-hidden="true" />}
              title={t[titleKey]}
              desc={t[descKey]}
              delay={i * 80}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({
  number,
  icon,
  title,
  desc,
  delay,
}: {
  number: number;
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay: number;
}) {
  const ref = useReveal();

  return (
    <div
      ref={ref}
      className="reveal flex flex-col items-center text-center group"
      style={{ transitionDelay: `${delay}ms` }}
    >
      {/* Number badge + icon */}
      <div className="relative mb-5 z-10">
        <div className="w-14 h-14 rounded-2xl bg-white border-2 border-brand-200 shadow-card flex items-center justify-center group-hover:border-brand-400 group-hover:shadow-card-hover transition-all duration-200">
          {icon}
        </div>
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center tabular shadow-sm">
          {number}
        </span>
      </div>
      <p className="text-body font-bold text-ink-900 mb-1.5">{title}</p>
      <p className="text-small text-ink-500 leading-relaxed">{desc}</p>
    </div>
  );
}
