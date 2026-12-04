import { Link } from "react-router-dom";
import ChamberlyMark from "../brand/ChamberlyMark";
import { Phone } from "lucide-react";
import type { Chamber } from "../../lib/db/doctors";

interface Props {
  chambers?: Chamber[];
}

/**
 * SiteFooter – appears on every public page.
 * Shows chamber quick-info, quick links, Chamberly attribution and legal line.
 */
export default function SiteFooter({ chambers = [] }: Props) {
  return (
    <footer className="border-t border-ink-100 bg-surface-card mt-16">
      <div className="max-w-content mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        {/* Chambers column */}
        {chambers.length > 0 && (
          <div>
            <p className="text-small font-semibold text-ink-700 mb-3">Chambers</p>
            <ul className="space-y-2">
              {chambers.map((ch) => (
                <li key={ch.id} className="text-small text-ink-500">
                  <p className="font-medium text-ink-700">{ch.name}</p>
                  {ch.phone && (
                    <a
                      href={`tel:${ch.phone}`}
                      className="inline-flex items-center gap-1 hover:text-brand-600 transition-colors mt-0.5"
                    >
                      <Phone size={12} strokeWidth={1.75} aria-hidden="true" />
                      {ch.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Quick links */}
        <div>
          <p className="text-small font-semibold text-ink-700 mb-3">Quick links</p>
          <ul className="space-y-1.5">
            <li>
              <Link to="/" className="text-small text-ink-500 hover:text-brand-600 transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-small text-ink-500 hover:text-brand-600 transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link to="/#chambers" className="text-small text-ink-500 hover:text-brand-600 transition-colors">
                Chambers
              </Link>
            </li>
            <li>
              <Link to="/demo" className="text-small text-ink-500 hover:text-brand-600 transition-colors">
                Judge tour
              </Link>
            </li>
          </ul>
        </div>

        {/* Attribution */}
        <div className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ChamberlyMark size={18} />
              <span className="text-small text-ink-400">Powered by Chamberly</span>
            </div>
            <p className="text-small text-ink-400 leading-relaxed">
              Demo with fictional data. SMS messages are simulated.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
