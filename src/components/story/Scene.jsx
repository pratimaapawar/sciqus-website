import { useId } from 'react'

/*
  One painted world, drawn as a static SVG: a gradient sky, an optional
  sun glow, stars at night, and three ridges of rolling land. Every window
  (container) shows the same world at a different hour, so the six read as
  views onto one place rather than six cards.

  Ported 1:1 from the approved storyboard (same skies, same ridge maths).
  Drawn once per render, never animated by repainting: motion elsewhere
  moves whole layers with transform and opacity only.

  Purely decorative: aria-hidden.
*/

// Sky gradient (top → horizon), ridge colours (far → near), ground, sun.
const SKIES = {
  pre: { s: ['#0c0718', '#171030', '#261a43', '#3a2552', '#55345f', '#704563'], r: ['#33264f', '#231a3d', '#140d27'], g: '#100a1e', sun: null },
  dawn: { s: ['#1b1031', '#33205a', '#56397c', '#83568f', '#c27e98', '#f0bcae'], r: ['#7a64a8', '#56407f', '#33225a'], g: '#22153d', sun: '#fff1e6' },
  morn: { s: ['#8e86d4', '#b7acea', '#dccdf0', '#f2dbe6', '#fbeee4'], r: ['#b3a7db', '#8d7cc2', '#6a58a2'], g: '#f6f1f7', sun: '#fffaf2' },
  noon: { s: ['#7ea3e3', '#9fbdee', '#c8daf6', '#e6eefa', '#f1f2f9'], r: ['#a4b4da', '#7684ba', '#4b4e87'], g: '#3b3d72', sun: '#ffffff' },
  after: { s: ['#9d8ad6', '#bea9e4', '#e0c8e6', '#f3d6dc', '#f9e3cd'], r: ['#b39ad0', '#8a6db2', '#62478d'], g: '#f8f2f4', sun: '#fff1de' },
  dusk: { s: ['#2e1952', '#6a2f73', '#b2507a', '#e88a78', '#f6b77c'], r: ['#6b3b7b', '#48265f', '#2b153f'], g: '#24112f', sun: '#ffe2b0' },
  night: { s: ['#06040d', '#0d0920', '#160f2e', '#1f1540', '#2b1c4c'], r: ['#22163d', '#170f2d', '#0d081c'], g: '#0b0718', sun: null },
}

const ridge = (x, base, a1, a2, ph) =>
  base + Math.sin(x / 150 + ph) * a1 + Math.sin(x / 61 + ph * 2.3) * a2

function ridgePath(w, h, off, base, a1, a2, ph) {
  let d = `M0 ${h}`
  for (let x = 0; x <= w; x += 6) d += ` L${x} ${ridge(x + off, base, a1, a2, ph).toFixed(1)}`
  return `${d} L${w} ${h} Z`
}

function starField(w, h, hz, off) {
  let seed = 11 + off
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  const stars = []
  for (let i = 0; i < Math.round((w * h) / 2300); i++) {
    stars.push([(rnd() * w).toFixed(1), (rnd() * h * hz).toFixed(1), (rnd() * 1.1 + 0.3).toFixed(2), (rnd() * 0.6 + 0.2).toFixed(2)])
  }
  return stars
}

/*
  w, h     drawing size (the viewBox)
  sky      a key of SKIES
  off      horizontal offset into the endless ridge, so neighbouring
           windows continue the same land
  hz       horizon, as a share of h
  gap      spacing between the three ridges, as a share of h
  sunX     sun position (px in the drawing); sun: false hides it
  ground   y (share of h) below which a solid ground fills
  fit      'slice' (cover the box, cropping) or 'none' (stretch)
  children extra SVG drawn on top (paths, objects), in drawing units
*/
export default function Scene({
  w = 1440,
  h = 820,
  sky = 'dawn',
  off = 0,
  hz = 0.6,
  gap = 0.09,
  sunX,
  sun = true,
  stars = false,
  ground,
  groundSoft = 0.06,
  fit = 'slice',
  className = 'scene',
  children,
}) {
  const id = useId().replace(/:/g, '')
  const k = SKIES[sky]
  const sx = sunX ?? w * 0.6
  const sy = h * hz - 4
  const showSun = k.sun && sun !== false
  const showStars = sky === 'night' || stars

  return (
    <svg
      className={className}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio={fit === 'slice' ? 'xMidYMid slice' : 'none'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2={h * hz} gradientUnits="userSpaceOnUse">
          {k.s.map((c, i) => (
            <stop key={i} offset={i / (k.s.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        {showSun && (
          <radialGradient id={`g${id}`}>
            <stop offset="0" stopColor={k.sun} stopOpacity=".75" />
            <stop offset=".35" stopColor={k.sun} stopOpacity=".25" />
            <stop offset="1" stopColor={k.sun} stopOpacity="0" />
          </radialGradient>
        )}
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity={sky === 'night' ? 0.06 : 0.32} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {ground && (
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={k.g} stopOpacity="0" />
            <stop offset={groundSoft} stopColor={k.g} />
            <stop offset="1" stopColor={k.g} />
          </linearGradient>
        )}
      </defs>

      <rect width={w} height={h} fill={k.s[k.s.length - 1]} />
      <rect width={w} height={h * hz + 2} fill={`url(#s${id})`} />
      {showStars &&
        starField(w, h, hz, off).map(([cx, cy, r, o], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity={o} />
        ))}
      {showSun && (
        <g className="scene__sun">
          <circle cx={sx} cy={sy} r={Math.max(w, h) * 0.42} fill={`url(#g${id})`} />
          <circle cx={sx} cy={sy} r={Math.min(w, h) * 0.045} fill={k.sun} opacity=".85" />
        </g>
      )}
      <path d={ridgePath(w, h, off, h * hz, 12, 5, 0.4)} fill={k.r[0]} />
      <rect y={h * hz - 14} width={w} height={h * 0.1} fill={`url(#m${id})`} />
      <path d={ridgePath(w, h, off, h * (hz + gap), 15, 6, 1.7)} fill={k.r[1]} />
      <path d={ridgePath(w, h, off, h * (hz + gap * 2.2), 18, 7, 3.1)} fill={k.r[2]} />
      {ground && <rect y={h * ground} width={w} height={h} fill={`url(#f${id})`} />}
      {children}
    </svg>
  )
}
