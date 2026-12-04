import type { ReactNode } from "react";
import JudgeTourButton from "../layout/JudgeTourButton";
import { isEmbedded } from "../../lib/embed";

interface Props {
  children: ReactNode;
  /** Show the language toggle in the header (legacy – kept for compat; SiteHeader handles its own toggle) */
  showLangToggle?: boolean;
  /** Extra items to render on the right side of the header (used by assistant/staff pages) */
  headerRight?: ReactNode;
  /** Override the default surface background */
  className?: string;
  /**
   * When true, PageShell does NOT render a header or footer.
   * Use this when the page provides its own (e.g. DoctorPage uses SiteHeader).
   */
  bare?: boolean;
  /** Custom header element – replaces the built-in header when provided. */
  header?: ReactNode;
  /** Custom footer element – replaces the built-in footer when provided. */
  footer?: ReactNode;
  /** Set false to suppress the floating JudgeTourButton (default: true). */
  showJudgeTour?: boolean;
}

export default function PageShell({
  children,
  headerRight,
  className = "",
  bare = false,
  header,
  footer,
  showJudgeTour = true,
}: Props) {
  if (isEmbedded) {
    return <div className={`min-h-screen bg-surface ${className}`}>{children}</div>;
  }
  return (
    <div className={`min-h-screen flex flex-col bg-surface ${className}`}>
      {/* Header: always render when a custom header is provided;
          when bare=false, fall back to the built-in header */}
      {header ? header : !bare && (
        <header className="sticky top-0 z-30 bg-surface-card/90 backdrop-blur-sm border-b border-ink-100 shadow-[0_1px_0_0_rgb(0_0_0/0.04)]">
          <div className="max-w-content mx-auto px-4 h-14 flex items-center justify-between gap-4">
            <span className="text-h2 font-bold text-brand-600 tracking-tight">
              Chamberly
            </span>
            {headerRight && (
              <div className="flex items-center gap-3">{headerRight}</div>
            )}
          </div>
        </header>
      )}

      {/* Main content — extra bottom padding on phones so the floating
          JudgeTourButton (48 px) + margin (16 px) + gap never covers text */}
      <main className={`flex-1 ${showJudgeTour ? "pb-20 sm:pb-0" : ""}`}>{children}</main>

      {/* Footer: always render when a custom footer is provided */}
      {footer ? footer : !bare && (
        <footer className="border-t border-ink-100 bg-surface-card">
          <div className="max-w-content mx-auto px-4 py-4 text-center text-small text-ink-400">
            Demo with fictional data. SMS messages are simulated.
          </div>
        </footer>
      )}

      {/* Floating judge tour button */}
      {showJudgeTour && <JudgeTourButton />}
    </div>
  );
}
