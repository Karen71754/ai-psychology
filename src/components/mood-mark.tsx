type MoodMarkProps = { level: number; className?: string };

const expressions = [
  "M8 16 Q12 11 16 16",
  "M8.5 15 Q12 13 15.5 15",
  "M8 15 H16",
  "M8 14 Q12 17 16 14",
  "M7.5 13 Q12 18 16.5 13",
];

export function MoodMark({ level, className }: MoodMarkProps) {
  const mouth = expressions[Math.max(0, Math.min(4, Math.round(level) - 1))];
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9.25" />
      <circle cx="8.6" cy="9.3" r=".75" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="9.3" r=".75" fill="currentColor" stroke="none" />
      <path d={mouth} />
    </svg>
  );
}
