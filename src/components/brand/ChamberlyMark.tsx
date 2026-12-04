/**
 * ChamberlyMark – small product mark used in "Powered by Chamberly".
 * A compact teal square with a stylised "C" letterform.
 */

interface Props {
  size?: number;
  className?: string;
}

export default function ChamberlyMark({ size = 20, className = "" }: Props) {
  const r = size * 0.3;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="cm-g" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <rect width="20" height="20" rx={r} fill="url(#cm-g)" />
      {/* Stylised "C" */}
      <path
        d="M13.5 7.2A4 4 0 1 0 13.5 12.8"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
