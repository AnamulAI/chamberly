import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import DoctorMark from "../brand/DoctorMark";
import LanguageToggle from "../LanguageToggle";
import MobileMenu from "./MobileMenu";
import { useI18n } from "../../i18n";
import { isEmbedded } from "../../lib/embed";

interface NavItem {
  label: string;
  to: string;
}

interface Props {
  /** Doctor's display name (localised by caller) */
  doctorName: string;
  /** Monogram initials from profile.brand.monogram */
  monogram: string;
  navItems: NavItem[];
  /** ID of the first chamber for the Book button href. */
  firstChamberId?: string;
}

/**
 * SiteHeader – sticky public header with doctor brand mark, name, nav links,
 * "Book a serial" CTA and language toggle. Gains a blur+shadow on scroll.
 */
export default function SiteHeader({
  doctorName,
  monogram,
  navItems,
  firstChamberId,
}: Props) {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const bookTo = firstChamberId ? `/book/${firstChamberId}` : "/demo";

  if (isEmbedded) return null;

  return (
    <>
      <header
        className={`sticky top-0 z-30 transition-all duration-200
          ${scrolled
            ? "bg-surface-card/90 backdrop-blur-md shadow-[0_2px_12px_0_rgb(0_0_0/0.08)] border-b border-ink-100"
            : "bg-surface-card border-b border-ink-100"
          }`}
      >
        <div className="max-w-content mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Brand mark + name */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
            aria-label={`${doctorName} – home`}
          >
            <DoctorMark monogram={monogram} size={36} />
            <span className="text-h2 font-bold text-ink-900 group-hover:text-brand-700 transition-colors leading-none">
              {doctorName}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-3 py-2 rounded-btn text-small font-medium text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <LanguageToggle />
            </div>

            <Link
              to={bookTo}
              className="hidden sm:inline-flex items-center justify-center h-10 px-4 bg-brand-600 hover:bg-brand-700 text-white text-small font-semibold rounded-btn transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              {t.bookSerialButton}
            </Link>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="md:hidden p-2 rounded-btn text-ink-600 hover:text-ink-900 hover:bg-ink-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <Menu size={22} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        navItems={navItems}
        bookLabel={t.bookSerialButton}
        doctorName={doctorName}
      />
    </>
  );
}
