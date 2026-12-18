const COLS = 9
const ROWS = 6

/** Point inside a four-cornered face; u and v run 0–1 across and down it. */
function pointOn([tl, tr, br, bl], u, v) {
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  return mix(mix(tl, tr, u), mix(bl, br, u), v)
}

const toPoints = (corners) => corners.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')

/** Window panes for one face of the building; a few are lit. */
function Windows({ face, cols, rows }) {
  return Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols
    const r = Math.floor(i / cols)
    const [u0, u1] = [(c + 0.08) / cols, (c + 0.92) / cols]
    const [v0, v1] = [(r + 0.12) / rows, (r + 0.88) / rows]
    const lit = (c * 7 + r * 5) % 11 < 2
    const corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => pointOn(face, u, v))
    return (
      <polygon
        key={i}
        points={toPoints(corners)}
        fill={lit ? '#fde68a' : '#bfdbfe'}
        opacity={lit ? 0.85 : 0.25 + ((c * 3 + r * 2) % 5) * 0.11}
      />
    )
  })
}

const FRONT = [[230, 22], [640, 72], [640, 200], [230, 200]]
const SIDE = [[90, 112], [230, 22], [230, 200], [90, 200]]

/** Decorative glass office building for the welcome banner. */
export default function OfficeIllustration({ className }) {
  return (
    <svg viewBox="0 0 640 180" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <polygon points="0,180 0,140 60,122 60,180" fill="#1e40af" opacity="0.25" />
      <polygon points={toPoints(SIDE)} fill="#1e3a8a" />
      <polygon points={toPoints(FRONT)} fill="#1d4ed8" />
      <Windows face={SIDE} cols={4} rows={ROWS} />
      <Windows face={FRONT} cols={COLS} rows={ROWS} />
      <polyline points="84,113 230,18 640,68" fill="none" stroke="#eff6ff" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
}
