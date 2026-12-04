import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import LanguageToggle from "../LanguageToggle";
import { useDemoLinks } from "../../lib/demoLinks";

interface NavItem {
  label: string;
  to: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  bookLabel: string;
  doctorName: string;
}

/**
 * MobileMenu – a slide-in sheet from the right for mobile navigation.
 * Traps focus while open and closes on Escape.
 */
export default function MobileMenu({
  open,
  onClose,
  navItems,
  bookLabel,
  doctorName,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const links = useDemoLinks();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-ink-900/40 z-40"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${doctorName} navigation`}
        className="fixed top-0 right-0 h-full w-72 max-w-[80vw] bg-surface-card shadow-modal z-50 flex flex-col animate-slide-right"
        style={{
          animation: "slideInRight 220ms ease-out both",
        }}
      >
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to   { transform: translateX(0);    opacity: 1; }
          }
          @media (prefers-reduced-motion: reduce) {
            .animate-slide-right { animation: none !important; }
          }
        `}</style>

        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
          <span className="text-h2 font-bold text-ink-900">{doctorName}</span>
          <button
            ref={closeRef}
            onClick={onClose}
            className="text-ink-500 hover:text-ink-800 p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            aria-label="Close menu"
          >
            <X size={22} strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-5 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className="block px-3 py-2.5 rounded-btn text-body font-medium text-ink-700 hover:bg-brand-50 hover:text-brand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              {item.label}
            </Link>
          ))}

          <div className="pt-4">
            <Link
              to={links.book}
              onClick={onClose}
              className="block w-full text-center bg-brand-600 hover:bg-brand-700 text-white font-semibold text-body py-3 px-4 rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              {bookLabel}
            </Link>
          </div>
        </nav>

        <div className="px-5 py-4 border-t border-ink-100">
          <LanguageToggle />
        </div>
      </div>
    </>
  );
}
