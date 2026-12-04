import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Home } from "lucide-react";
import { useI18n } from "../../i18n";
import { isEmbedded } from "../../lib/embed";

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  /** Breadcrumb trail. Last item is the current page (not a link). */
  crumbs: Crumb[];
  /** Page title – rendered as an h1. */
  title: string;
  /** One-line subtitle below the title. */
  subtitle?: string;
  /** Where the back button navigates. Defaults to browser history back. */
  backTo?: string;
  /** Accessible label for the back button. */
  backLabel?: string;
}

/**
 * PageHeader – premium gradient band used on every page except the doctor home.
 *
 * Layout: soft teal gradient + subtle dot pattern · round back button (icon only) ·
 * breadcrumb pills with home icon and chevrons · page title + subtitle.
 * Fades in on load. Respects prefers-reduced-motion.
 */
export default function PageHeader({
  crumbs,
  title,
  subtitle,
  backTo,
  backLabel,
}: Props) {
  const { lang } = useI18n();
  const bn = lang === "bn";
  const navigate = useNavigate();

  const defaultBackLabel = bn ? "পিছনে যান" : "Go back";

  function handleBack(e: React.MouseEvent) {
    if (backTo) return; // let the Link handle it
    e.preventDefault();
    navigate(-1);
  }

  const BackWrapper = ({ children }: { children: React.ReactNode }) =>
    backTo ? (
      <Link
        to={backTo}
        aria-label={backLabel ?? defaultBackLabel}
        className="shrink-0 w-9 h-9 rounded-full bg-white/70 hover:bg-white border border-white/80 shadow-sm flex items-center justify-center text-brand-700 hover:text-brand-900 hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        {children}
      </Link>
    ) : (
      <button
        onClick={handleBack}
        aria-label={backLabel ?? defaultBackLabel}
        title={backLabel ?? defaultBackLabel}
        className="shrink-0 w-9 h-9 rounded-full bg-white/70 hover:bg-white border border-white/80 shadow-sm flex items-center justify-center text-brand-700 hover:text-brand-900 hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        {children}
      </button>
    );

  if (isEmbedded) return null;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-brand-50/60 to-surface border-b border-brand-100 animate-fade-in">
      {/* Subtle dot pattern overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, #0F766E18 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 rounded-full bg-brand-200 opacity-30 blur-3xl"
      />

      <div className="relative max-w-content mx-auto px-4 py-7">
        {/* Back button + breadcrumbs row */}
        <div className="flex items-center gap-3 mb-5">
          <BackWrapper>
            <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          </BackWrapper>

          {crumbs.length > 0 && (
            <nav
              aria-label={bn ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
              className="flex items-center gap-1 flex-wrap"
            >
              {crumbs.map((crumb, i) => {
                const isLast = i === crumbs.length - 1;
                return (
                  <span key={i} className="flex items-center gap-1">
                    {i > 0 && (
                      <ChevronRight
                        size={13}
                        strokeWidth={1.75}
                        className="text-brand-300 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {isLast || !crumb.to ? (
                      <span
                        className={`inline-flex items-center gap-1 text-small font-medium rounded-full px-2.5 py-0.5 leading-none
                          ${
                            isLast
                              ? "bg-brand-600/10 text-brand-700"
                              : "text-ink-400"
                          }`}
                        aria-current={isLast ? "page" : undefined}
                      >
                        {i === 0 && (
                          <Home
                            size={12}
                            strokeWidth={1.75}
                            className="shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        to={crumb.to}
                        className="inline-flex items-center gap-1 text-small font-medium text-ink-400 hover:text-brand-700 rounded-full px-2.5 py-0.5 leading-none hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                      >
                        {i === 0 && (
                          <Home
                            size={12}
                            strokeWidth={1.75}
                            className="shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          )}
        </div>

        {/* Title + subtitle */}
        <h1 className="text-h1 font-bold text-ink-900 mb-1">{title}</h1>
        {subtitle && (
          <p className="text-body text-ink-500 leading-relaxed">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
