// Decorative line art for the landing page. Pure SVG, colour from CSS variables,
// hidden from assistive tech.

export function CloudSwirl({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 56" fill="none" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M4 44h52c8 0 12-5 12-10s-4-9-9-9c-6 0-9 4-9 8 0 3 2 5 5 5" />
      <path d="M50 25c0-9 7-15 16-15 10 0 16 7 16 15 0 7-5 11-10 11-4 0-7-3-7-6" />
      <path d="M80 30c2-6 8-10 14-10 8 0 13 6 13 12 0 5-4 8-8 8" />
      <path d="M92 50h64" />
      <path d="M40 52h40" />
    </svg>
  )
}

export function PlumBranch({ className }: { className?: string }) {
  const blossoms: [number, number, number][] = [
    [62, 30, 7], [96, 52, 6], [40, 66, 5.5], [128, 34, 6.5], [150, 70, 5], [22, 96, 6], [78, 88, 4.5],
  ]
  return (
    <svg className={className} viewBox="0 0 200 160" aria-hidden="true" focusable="false">
      <g fill="none" stroke="var(--lp-ink)" strokeLinecap="round">
        <path d="M-6 132C30 110 52 84 70 58s42-36 76-34" strokeWidth={5} />
        <path d="M58 76c18 4 34 14 46 30" strokeWidth={3} />
        <path d="M96 36c10-12 22-18 36-20" strokeWidth={2.5} />
        <path d="M30 110c-6-10-8-20-6-30" strokeWidth={2.5} />
        <path d="M120 44c10 6 22 14 30 26" strokeWidth={2} />
      </g>
      {blossoms.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map(a => (
            <circle key={a} cx={0} cy={-r * 0.62} r={r * 0.5} fill="var(--red)" opacity={0.88}
              transform={`rotate(${a})`} />
          ))}
          <circle r={r * 0.28} fill="var(--gold)" />
        </g>
      ))}
    </svg>
  )
}

export function BrushUnderline({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M4 12C70 5 170 3 296 7c-60 1-150 4-230 8-30 1-50 0-62-3z" fill="var(--gold)" opacity={0.85} />
    </svg>
  )
}

/** Ink-wash mountains for the phone lock screen. */
export function InkLandscape({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f6556" />
          <stop offset="0.55" stopColor="#a8987c" />
          <stop offset="1" stopColor="#d9c9a8" />
        </linearGradient>
      </defs>
      <rect width="200" height="360" fill="url(#lp-sky)" />
      <path d="M0 250c30-40 50-70 80-60s40 40 70 20 40-30 50-20v170H0z" fill="#8a7b63" opacity={0.6} />
      <path d="M0 290c20-20 40-50 70-40 20 7 30 30 60 26s50-26 70-16v100H0z" fill="#5d5243" opacity={0.75} />
      <path d="M0 330c40-16 80-24 120-14s60 10 80 4v40H0z" fill="#3c342a" />
      <g stroke="#2b251e" strokeWidth={2.5} fill="none" strokeLinecap="round">
        <path d="M150 330c0-30 4-56 14-76" />
        <path d="M158 284c-12-6-24-6-36 0M163 266c10-8 22-10 32-8" />
      </g>
      <g fill="#2b251e" opacity={0.85}>
        <ellipse cx="120" cy="282" rx="16" ry="5" />
        <ellipse cx="196" cy="256" rx="14" ry="4.5" />
        <ellipse cx="150" cy="250" rx="18" ry="5" />
      </g>
    </svg>
  )
}
