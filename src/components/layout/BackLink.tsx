import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface Props {
  to: string;
  label: string;
}

/**
 * BackLink – a back-navigation link with a left arrow icon.
 */
export default function BackLink({ to, label }: Props) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-small font-medium text-ink-500 hover:text-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded py-0.5"
    >
      <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
      {label}
    </Link>
  );
}
