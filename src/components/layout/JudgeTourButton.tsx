import { useState } from "react";
import { Link } from "react-router-dom";
import { Map, X, ArrowRight } from "lucide-react";

/**
 * JudgeTourButton – a floating button that opens a small panel with judge-tour
 * step links. Appears on every page via PageShell.
 *
 * On phones (< 640 px) it renders as a 48 px round icon button to avoid
 * covering content. On larger screens it shows the full "Judge tour" label.
 */
export default function JudgeTourButton() {
  const [open, setOpen] = useState(false);

  const steps = [
    { label: "Doctor website", to: "/" },
    { label: "Book a serial", to: "/demo" },
    { label: "Live queue", to: "/demo" },
    { label: "Staff login", to: "/login" },
    { label: "Demo hub", to: "/demo" },
  ];

  return (
    <>
      {/* Floating trigger — icon-only on phones, labelled on desktop */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Judge tour"
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-50 bg-brand-600 hover:bg-brand-700 text-white shadow-modal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2
          w-12 h-12 rounded-full flex items-center justify-center
          sm:w-auto sm:h-11 sm:rounded-btn sm:flex sm:items-center sm:gap-2 sm:px-4 sm:text-small sm:font-semibold"
      >
        <Map size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        <span className="hidden sm:inline">Judge tour</span>
      </button>

      {/* Panel */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Judge tour steps"
            className="fixed bottom-20 right-4 z-50 bg-surface-card border border-ink-100 rounded-card shadow-modal w-64 p-4 animate-slide-up"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-small font-bold text-ink-900">Judge tour</p>
              <button
                onClick={() => setOpen(false)}
                className="text-ink-400 hover:text-ink-700 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                aria-label="Close judge tour panel"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>
            <ol className="space-y-1">
              {steps.map((step, i) => (
                <li key={i}>
                  <Link
                    to={step.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-2 py-2 rounded-btn text-small text-ink-700 hover:bg-brand-50 hover:text-brand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                  >
                    <span className="text-brand-600 font-bold w-5 tabular shrink-0">
                      {i + 1}.
                    </span>
                    <span className="flex-1">{step.label}</span>
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
            <Link
              to="/demo"
              onClick={() => setOpen(false)}
              className="mt-3 block text-center text-small font-semibold text-brand-600 hover:text-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded py-1"
            >
              Full judge tour →
            </Link>
          </div>
        </>
      )}
    </>
  );
}
