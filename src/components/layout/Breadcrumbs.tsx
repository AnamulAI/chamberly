import { Link } from "react-router-dom";

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  crumbs: Crumb[];
}

/**
 * Breadcrumbs – accessible breadcrumb trail.
 * Last crumb is the current page (not a link).
 */
export default function Breadcrumbs({ crumbs }: Props) {
  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-small text-ink-400 flex-wrap">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true" className="text-ink-300 select-none">›</span>}
            {isLast || !crumb.to ? (
              <span
                className={isLast ? "text-ink-700 font-medium" : "text-ink-400"}
                aria-current={isLast ? "page" : undefined}
              >
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.to}
                className="hover:text-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
