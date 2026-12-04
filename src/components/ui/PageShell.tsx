import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import LanguageToggle from "../LanguageToggle";

interface Props {
  children: ReactNode;
  /** Show the language toggle in the header */
  showLangToggle?: boolean;
  /** Extra items to render on the right side of the header */
  headerRight?: ReactNode;
  /** Override the default surface background */
  className?: string;
}

export default function PageShell({
  children,
  showLangToggle = false,
  headerRight,
  className = "",
}: Props) {
  return (
    <div className={`min-h-screen flex flex-col bg-surface ${className}`}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface-card/90 backdrop-blur-sm border-b border-ink-100 shadow-[0_1px_0_0_rgb(0_0_0/0.04)]">
        <div className="max-w-content mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="text-h2 font-bold text-brand-600 tracking-tight hover:text-brand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
            aria-label="Chamberly – home"
          >
            Chamberly
          </Link>

          <div className="flex items-center gap-3">
            {headerRight}
            {showLangToggle && <LanguageToggle />}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-ink-100 bg-surface-card">
        <div className="max-w-content mx-auto px-4 py-4 text-center text-small text-ink-400">
          Demo with fictional data. SMS messages are simulated.
        </div>
      </footer>
    </div>
  );
}
