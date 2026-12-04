import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n";
import { useReveal } from "../motion/useReveal";
import type { FaqItem } from "../../lib/db/doctors";

interface Props {
  items: FaqItem[];
}

export default function FaqAccordion({ items }: Props) {
  const { lang, t } = useI18n();
  const headerRef = useReveal();

  if (items.length === 0) return null;

  return (
    <section className="bg-surface py-16 md:py-24">
      <div className="max-w-content mx-auto px-4">
        <div ref={headerRef} className="reveal text-center mb-12">
          <p className="text-small font-bold text-brand-600 uppercase tracking-widest mb-2">
            {t.faqEyebrow}
          </p>
          <h2 className="text-h1 font-bold text-ink-900">{t.faqTitle}</h2>
        </div>

        <div className="max-w-2xl mx-auto space-y-2">
          {items.map((item, i) => (
            <FaqEntry key={i} item={item} lang={lang} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqEntry({
  item,
  lang,
  index,
}: {
  item: FaqItem;
  lang: "bn" | "en";
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useReveal();
  const q = lang === "bn" ? item.q.bn : item.q.en;
  const a = lang === "bn" ? item.a.bn : item.a.en;
  const id = `faq-${index}`;

  return (
    <div
      ref={ref}
      className="reveal bg-white rounded-card border border-ink-100 shadow-card overflow-hidden hover:border-brand-200 transition-colors duration-150"
      style={{ transitionDelay: `${index * 60}ms` }}
    >
      <button
        id={`${id}-btn`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-inset"
      >
        <span className="text-body font-semibold text-ink-800">{q}</span>
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          className={`text-brand-500 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        id={id}
        role="region"
        aria-labelledby={`${id}-btn`}
        className={`overflow-hidden transition-all duration-200 ${open ? "max-h-96" : "max-h-0"}`}
      >
        <p className="px-5 pb-5 text-body text-ink-600 leading-relaxed border-t border-ink-100 pt-3">
          {a}
        </p>
      </div>
    </div>
  );
}
