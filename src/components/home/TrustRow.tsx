import { Users, MessageSquare, BadgeDollarSign } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";

const ITEMS = [
  {
    icon: Users,
    titleKey: "trustFairQueue" as const,
    descKey: "trustFairQueueDesc" as const,
  },
  {
    icon: MessageSquare,
    titleKey: "trustSms" as const,
    descKey: "trustSmsDesc" as const,
  },
  {
    icon: BadgeDollarSign,
    titleKey: "trustFees" as const,
    descKey: "trustFeesDesc" as const,
  },
];

export default function TrustRow() {
  const { t } = useI18n();
  const ref = useReveal();

  return (
    <section className="bg-white border-b border-ink-100 py-10 md:py-14">
      <div ref={ref} className="reveal max-w-content mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-10 divide-y sm:divide-y-0 sm:divide-x divide-ink-100">
          {ITEMS.map(({ icon: Icon, titleKey, descKey }, i) => (
            <TrustItem
              key={titleKey}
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

function TrustItem({
  icon,
  title,
  desc,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay: number;
}) {
  const ref = useReveal();
  return (
    <div
      ref={ref}
      className="reveal flex gap-4 items-start px-0 sm:px-6 first:pl-0 last:pr-0 pt-6 sm:pt-0 first:pt-0"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-body font-bold text-ink-900 mb-1">{title}</p>
        <p className="text-small text-ink-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
