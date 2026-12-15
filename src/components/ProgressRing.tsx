/** Cercle de progrés accessible. `value` entre 0 i 1; null = encara sense dades. */
export function ProgressRing({
  value,
  size = 56,
  color,
  label,
}: {
  value: number | null;
  size?: number;
  color: string;
  label?: string;
}) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const pct = value === null ? 0 : Math.max(0, Math.min(1, value));
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? (value === null ? "Sense dades" : `${Math.round(pct * 100)}%`)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ece6f3" strokeWidth={7} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset .5s ease" }}
        />
      </svg>
      <span aria-hidden className="absolute inset-0 grid place-items-center text-[0.8rem] font-extrabold">
        {value === null ? "–" : `${Math.round(pct * 100)}`}
      </span>
    </div>
  );
}
