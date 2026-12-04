interface Props {
  /** Seconds since last update */
  secondsAgo: number;
  /** e.g. "লাইভ" or "Live" */
  label?: string;
  /** e.g. "আগে আপডেট" or "ago" */
  agoSuffix?: string;
}

export default function LiveDot({
  secondsAgo,
  label = "Live",
  agoSuffix = "ago",
}: Props) {
  return (
    <span className="inline-flex items-center gap-1.5 text-small text-ink-500">
      <span
        className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse-dot shrink-0"
        aria-hidden="true"
      />
      <span>
        {label}
        {secondsAgo > 0 ? `, ${secondsAgo}s ${agoSuffix}` : ""}
      </span>
    </span>
  );
}
