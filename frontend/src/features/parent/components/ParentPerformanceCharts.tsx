import type { ChipVariant } from '../../../components/ui';

export function scorePct(counted: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((counted / max) * 100)));
}

export function pctChipVariant(pct: number): ChipVariant {
  if (pct >= 75) return 'success';
  if (pct >= 55) return 'butter';
  return 'danger';
}

export function MasteryRingSvg({ percent, ariaLabel }: { percent: number; ariaLabel: string }) {
  const safePercent = Math.min(100, Math.max(0, percent));
  const r = 48;
  const c = 2 * Math.PI * r;
  const dashOffset = c - (safePercent / 100) * c;

  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={ariaLabel}>
      <title>{ariaLabel}</title>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-subtle)" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="var(--brand-teal)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 60 60)"
      />
      <text
        x="60"
        y="65"
        textAnchor="middle"
        fontSize="22"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="800"
        fill="var(--text)"
      >
        {safePercent}%
      </text>
    </svg>
  );
}

export function ScoreTrendSvg({
  items,
  title,
}: {
  items: { id: string; label: string; pct: number; kind: 'quiz' | 'mockExam' }[];
  title: string;
}) {
  if (items.length === 0) return null;
  const barSlot = 46;
  const width = Math.max(240, items.length * barSlot + 24);
  const height = 104;
  const chartHeight = 62;
  const baseY = 78;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-secondary)]">
        <span>{title}</span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]" dir="ltr">
          0–100%
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-24 w-full min-w-[240px]"
          role="img"
          aria-label={title}
        >
          <title>{title}</title>
          <line
            x1="10"
            x2={width - 10}
            y1={baseY - chartHeight * 0.75}
            y2={baseY - chartHeight * 0.75}
            stroke="var(--border)"
            strokeDasharray="4 4"
          />
          {items.map((item, idx) => {
            const barH = Math.max(6, Math.round((item.pct / 100) * chartHeight));
            const x = 16 + idx * barSlot;
            const y = baseY - barH;
            const fill =
              item.pct >= 75
                ? 'var(--brand-teal)'
                : item.pct >= 55
                  ? 'var(--butter-pill)'
                  : 'var(--danger-ink)';
            return (
              <g key={item.id}>
                <title>{`${item.label}: ${item.pct}%`}</title>
                <rect x={x} y={y} width="26" height={barH} rx="8" fill={fill} />
                <text
                  x={x + 13}
                  y={Math.max(11, y - 4)}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="var(--text)"
                >
                  {item.pct}%
                </text>
                <text
                  x={x + 13}
                  y={baseY + 15}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--text-muted)"
                >
                  #{idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

