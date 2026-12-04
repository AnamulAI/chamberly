/**
 * DoctorAvatar – original flat SVG illustration of a doctor in a white coat
 * with a stethoscope. Neutral face, brand colours, soft circular teal background.
 * No real person. No photo.
 */

import { useState } from "react";

interface Props {
  size?: number;
  className?: string;
  /** Optional photo (doctors.photo_url). Falls back to the illustration if missing or broken. */
  photoUrl?: string | null;
}

export default function DoctorAvatar({ size = 200, className = "", photoUrl = null }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);

  if (photoUrl && !photoFailed) {
    return (
      <img
        src={photoUrl}
        alt="AI-generated sample photo of the fictional demo doctor"
        width={size}
        height={size}
        loading="eager"
        onError={() => setPhotoFailed(true)}
        className={`rounded-full object-cover object-top ring-4 ring-white shadow-card-hover bg-brand-50 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustrated doctor avatar"
      className={className}
    >
      {/* Soft circular background */}
      <circle cx="100" cy="100" r="100" fill="#CCFBF1" />
      <circle cx="100" cy="100" r="88" fill="#99F6E4" opacity="0.35" />

      {/* White coat body */}
      <path
        d="M55 200 L55 148 Q55 130 72 126 L100 118 L128 126 Q145 130 145 148 L145 200 Z"
        fill="white"
      />
      {/* Coat lapels */}
      <path
        d="M100 118 L84 148 L100 155 L116 148 Z"
        fill="#E0F2FE"
        opacity="0.6"
      />

      {/* Shirt / scrub under coat */}
      <path
        d="M82 128 Q100 136 118 128 L118 200 L82 200 Z"
        fill="#5EEAD4"
        opacity="0.5"
      />

      {/* Neck */}
      <rect x="90" y="104" width="20" height="20" rx="4" fill="#FDDCBF" />

      {/* Head */}
      <ellipse cx="100" cy="88" rx="26" ry="28" fill="#FDDCBF" />

      {/* Hair */}
      <path
        d="M74 82 Q76 58 100 56 Q124 58 126 82 Q122 68 100 68 Q78 68 74 82 Z"
        fill="#1E293B"
      />

      {/* Eyes */}
      <ellipse cx="91" cy="86" rx="3.5" ry="4" fill="#1E293B" />
      <ellipse cx="109" cy="86" rx="3.5" ry="4" fill="#1E293B" />
      {/* Eye shine */}
      <circle cx="92.5" cy="84.5" r="1.2" fill="white" />
      <circle cx="110.5" cy="84.5" r="1.2" fill="white" />

      {/* Eyebrows */}
      <path d="M87 80 Q91 78 95 80" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M105 80 Q109 78 113 80" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" fill="none" />

      {/* Nose */}
      <path d="M100 90 Q98 95 100 97 Q102 95 100 90" fill="#E8B99A" opacity="0.7" />

      {/* Mouth – calm smile */}
      <path d="M94 102 Q100 107 106 102" stroke="#C97A5A" strokeWidth="1.8" strokeLinecap="round" fill="none" />

      {/* Stethoscope */}
      {/* Earpieces */}
      <circle cx="80" cy="136" r="3.5" fill="#0F766E" />
      <circle cx="120" cy="136" r="3.5" fill="#0F766E" />
      {/* Tube going down */}
      <path
        d="M80 136 Q76 155 85 165 Q94 174 100 174 Q106 174 115 165 Q124 155 120 136"
        stroke="#0F766E"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* Chest piece (diaphragm) */}
      <circle cx="100" cy="174" r="7" fill="#0F766E" />
      <circle cx="100" cy="174" r="4.5" fill="#14B8A6" />

      {/* Pocket on coat */}
      <rect x="62" y="150" width="18" height="14" rx="3" fill="#E0F2FE" stroke="#99F6E4" strokeWidth="1" />
      {/* Pen in pocket */}
      <rect x="68" y="148" width="2.5" height="10" rx="1" fill="#0F766E" />
    </svg>
  );
}
