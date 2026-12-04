/**
 * DoctorMark – monogram logo for the doctor.
 * A rounded square with a brand gradient, the initials from `monogram` prop,
 * and a subtle stethoscope curve in the background.
 */

interface Props {
  /** One or two initials, e.g. "RA" */
  monogram: string;
  /** Size in px. Default 40. */
  size?: number;
  className?: string;
}

export default function DoctorMark({ monogram, size = 40, className = "" }: Props) {
  const id = `dm-${monogram}`;
  const r = size * 0.28; // corner radius
  const cx = size / 2;
  const cy = size / 2;
  const fontSize = size * (monogram.length > 1 ? 0.36 : 0.44);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2={size} y2={size} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>

      {/* Rounded square background */}
      <rect
        x={0}
        y={0}
        width={size}
        height={size}
        rx={r}
        ry={r}
        fill={`url(#${id}-g)`}
      />

      {/* Stethoscope curve (decorative, light) */}
      <path
        d={`M ${cx * 0.4} ${cy * 0.5}
           Q ${cx * 0.4} ${cy * 1.2} ${cx * 0.9} ${cy * 1.2}
           Q ${cx * 1.4} ${cy * 1.2} ${cx * 1.4} ${cy * 0.7}
           Q ${cx * 1.4} ${cy * 0.3} ${cx * 1.1} ${cy * 0.3}`}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={size * 0.07}
        strokeLinecap="round"
        fill="none"
      />
      {/* Earpiece dot */}
      <circle
        cx={cx * 1.1}
        cy={cy * 0.26}
        r={size * 0.055}
        fill="rgba(255,255,255,0.22)"
      />

      {/* Initials */}
      <text
        x={cx}
        y={cy + fontSize * 0.36}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="700"
        fontFamily="Inter, Hind Siliguri, sans-serif"
        fill="white"
        letterSpacing={monogram.length > 1 ? "-0.5" : "0"}
      >
        {monogram.slice(0, 2).toUpperCase()}
      </text>
    </svg>
  );
}
