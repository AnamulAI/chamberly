import { Link } from "react-router-dom";
import ChamberlyMark from "../brand/ChamberlyMark";
import { useI18n } from "../../i18n";

type Variant = "staff" | "demo";

interface Props {
  variant: Variant;
  /** Override the right-side content (e.g. a sign-out button). */
  right?: React.ReactNode;
}

/**
 * StaffHeader – shared sticky header for staff and demo pages
 * (/login, /assistant, /assistant/:id, /demo, /demo/studio/:id, /demo/sms/:id).
 *
 * Left side: ChamberlyMark + "Chamberly" wordmark (links to "/") + "Staff" or "Demo" pill.
 * Right side: "Doctor's website" link (default) or a custom `right` slot.
 */
export default function StaffHeader({ variant, right }: Props) {
  const { t, lang } = useI18n();
  const bn = lang === "bn";

  const pillLabel =
    variant === "staff"
      ? bn
        ? "স্টাফ"
        : "Staff"
      : bn
      ? "ডেমো"
      : "Demo";

  const pillClass =
    variant === "staff"
      ? "bg-brand-50 text-brand-700 border border-brand-200"
      : "bg-warn-50 text-warn-700 border border-warn-200";

  return (
    <header className="sticky top-0 z-30 bg-surface-card/95 backdrop-blur-md border-b border-ink-100 shadow-[0_1px_0_0_rgb(0_0_0/0.05)]">
      <div className="max-w-content mx-auto px-4 h-14 flex items-center justify-between gap-3">
        {/* Left: Chamberly mark + name + pill */}
        <Link
          to="/"
          className="flex items-center gap-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
          aria-label={bn ? "মূল পাতায় যান" : "Go to doctor website"}
        >
          <ChamberlyMark size={22} />
          <span className="text-body font-bold text-brand-700 group-hover:text-brand-900 transition-colors tracking-tight leading-none">
            Chamberly
          </span>
          <span
            className={`ml-1 text-small font-semibold rounded-full px-2.5 py-0.5 leading-none ${pillClass}`}
            aria-label={pillLabel}
          >
            {pillLabel}
          </span>
        </Link>

        {/* Right: custom slot or default "Doctor's website" link */}
        {right !== undefined ? (
          right
        ) : (
          <Link
            to="/"
            className="text-small font-medium text-ink-500 hover:text-brand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
          >
            {t.staffDoctorWebsite}
          </Link>
        )}
      </div>
    </header>
  );
}
