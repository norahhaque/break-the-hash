/**
 * Decorations in the style of the presentation slides: puzzle-piece stickers (outlined or flat),
 * a star, dashed white squiggles, the round "play" dot and the mustard check bullet.
 * All shapes are drawn here from scratch.
 */
import type { CSSProperties } from 'react'

export const PAL = {
  royal: '#1D21B5',
  sage: '#7DB7A2',
  mustard: '#F6CE7F',
  teal: '#276076',
  sky: '#C2E1FC',
  pink: '#F6B9D7',
  lilac: '#857ACA',
  white: '#FFFFFF',
  ink: '#111233',
}

type Edge = 1 | -1 | 0 // 1 = knob sticks out, -1 = hole, 0 = flat

// One knob, in edge-local coordinates: t runs along the edge (0..100), n points outward.
const KNOB: [number, number][][] = [
  [[37, 0]],
  [[41, 0], [41, 8], [36, 13]],
  [[29, 22], [39, 29], [50, 29]],
  [[61, 29], [71, 22], [64, 13]],
  [[59, 8], [59, 0], [63, 0]],
  [[100, 0]],
]

function edgePath(e: Edge, map: (t: number, n: number) => [number, number]) {
  const f = (p: [number, number]) => map(p[0], p[1] * e).map((v) => +v.toFixed(1)).join(' ')
  if (e === 0) return `L ${f([100, 0])}`
  return KNOB.map((seg) => (seg.length === 1 ? `L ${f(seg[0])}` : `C ${seg.map(f).join(', ')}`)).join(' ')
}

/** Path of a 100×100 puzzle piece (knobs reach out to about -29 / 129). */
export function piecePath(edges: [Edge, Edge, Edge, Edge]) {
  const [top, right, bottom, left] = edges
  return [
    'M 0 0',
    edgePath(top, (t, n) => [t, -n]),
    edgePath(right, (t, n) => [100 + n, t]),
    edgePath(bottom, (t, n) => [100 - t, 100 + n]),
    edgePath(left, (t, n) => [-n, 100 - t]),
    'Z',
  ].join(' ')
}

export function PuzzlePiece({
  size = 80,
  color = PAL.sage,
  edges = [1, -1, 1, 1],
  outlined = true,
  rotate = 0,
  className = '',
  style,
}: {
  size?: number
  color?: string
  edges?: [Edge, Edge, Edge, Edge]
  outlined?: boolean
  rotate?: number
  className?: string
  style?: CSSProperties
}) {
  const d = piecePath(edges)
  return (
    <svg
      viewBox="-36 -36 172 172"
      width={size}
      height={size}
      className={className}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
      aria-hidden
    >
      {outlined && <path d={d} fill={PAL.ink} transform="translate(5 6)" />}
      <path
        d={d}
        fill={color}
        stroke={outlined ? PAL.ink : 'none'}
        strokeWidth={outlined ? 5 : 0}
        strokeLinejoin="round"
      />
      {/* shine marks */}
      <path d="M 14 34 Q 14 16 30 14" fill="none" stroke="#fff" strokeWidth={outlined ? 6 : 8} strokeLinecap="round" />
      {outlined && <path d="M 84 70 L 84 82" fill="none" stroke={PAL.ink} strokeWidth="4" strokeLinecap="round" opacity="0.8" />}
    </svg>
  )
}

/** Two pieces locked together, half sage and half mustard, like the clusters on the slides. */
export function PuzzlePair({ size = 120, rotate = 0, className = '', style, colors = [PAL.mustard, PAL.sage] }: {
  size?: number
  rotate?: number
  className?: string
  style?: CSSProperties
  colors?: [string, string]
}) {
  const a = piecePath([0, 1, 1, 0])
  const b = piecePath([0, 0, 1, -1])
  return (
    <svg
      viewBox="-30 -30 260 172"
      width={size}
      height={(size * 172) / 260}
      className={className}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
      aria-hidden
    >
      <g transform="translate(6 7)" fill={PAL.ink}>
        <path d={a} />
        <path d={b} transform="translate(100 0)" />
      </g>
      <path d={a} fill={colors[0]} stroke={PAL.ink} strokeWidth="5" strokeLinejoin="round" />
      <path d={b} transform="translate(100 0)" fill={colors[1]} stroke={PAL.ink} strokeWidth="5" strokeLinejoin="round" />
      <path d="M 14 34 Q 14 16 30 14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M 186 70 Q 186 86 170 88" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

export function Star({ size = 60, color = PAL.mustard, rotate = 0, className = '', style }: {
  size?: number
  color?: string
  rotate?: number
  className?: string
  style?: CSSProperties
}) {
  // Slightly rounded five-point star.
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? 46 : 21
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`)
  }
  return (
    <svg viewBox="0 0 106 106" width={size} height={size} className={className} style={{ transform: `rotate(${rotate}deg)`, ...style }} aria-hidden>
      <polygon points={pts.join(' ')} fill={PAL.ink} transform="translate(4 5)" strokeLinejoin="round" stroke={PAL.ink} strokeWidth="6" />
      <polygon points={pts.join(' ')} fill={color} stroke={PAL.ink} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
}

const SQUIGGLES = [
  // loop-de-loop
  'M 10 190 C 60 200, 110 150, 90 110 C 75 80, 40 95, 55 125 C 70 155, 150 140, 170 80 C 185 35, 150 10, 120 15',
  // lazy S
  'M 5 20 C 60 0, 90 60, 60 100 C 30 140, 80 190, 150 180',
  // single loop going off to the side
  'M 0 120 C 50 140, 110 120, 120 80 C 128 45, 80 40, 85 75 C 90 110, 150 115, 195 95',
  // hook
  'M 180 10 C 190 70, 150 110, 100 100 C 60 92, 40 130, 60 190',
]

export function Squiggle({ variant = 0, width = 200, className = '', style, flip = false }: {
  variant?: number
  width?: number
  className?: string
  style?: CSSProperties
  flip?: boolean
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={width}
      height={width}
      className={className}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
      aria-hidden
    >
      <path
        d={SQUIGGLES[variant % SQUIGGLES.length]}
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="9 9"
      />
    </svg>
  )
}

/** The round sage "play" button that sits next to NEXT on the slides. */
export function PlayDot({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 44 44" width={size} height={size} className={className} aria-hidden>
      <circle cx="22" cy="22" r="22" fill={PAL.sage} />
      <path d="M18 15 L29 22 L18 29 Z" fill={PAL.royal} strokeLinejoin="round" stroke={PAL.royal} strokeWidth="1.5" />
    </svg>
  )
}

/** Mustard circle with a check, used as the heading bullet on the slides. */
export function CheckDot({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden>
      <circle cx="12" cy="12" r="11" fill={PAL.mustard} />
      <path d="M7 12.5 L10.5 16 L17 8.5" fill="none" stroke={PAL.royal} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A NEXT-style pill with the play dot beside it. */
export function NextButton({
  children,
  onClick,
  className = '',
  autoFocus,
}: {
  children: React.ReactNode
  onClick: () => void
  className?: string
  autoFocus?: boolean
}) {
  return (
    <button type="button" onClick={onClick} autoFocus={autoFocus} className={`group inline-flex items-center gap-3 ${className}`}>
      <span className="btn-primary min-w-[11rem] group-hover:bg-sage-light">{children}</span>
      <span className="transition-transform group-hover:translate-x-1">
        <PlayDot />
      </span>
    </button>
  )
}

/* ---------------- Background layouts ---------------- */

type Place = CSSProperties & { '--r'?: string }

function At({ style, children, drift = false, always = false }: { style: Place; children: React.ReactNode; drift?: boolean; always?: boolean }) {
  // On phones, text runs the full width, so only the title and map keep their stickers there.
  return (
    <div className={`absolute ${always ? '' : 'hidden md:block'} ${drift ? 'drift' : ''}`} style={style}>
      {children}
    </div>
  )
}

/**
 * Stickers and dashed lines scattered around the edges of the screen, behind everything.
 * Each screen gets its own arrangement so it feels like a different slide.
 */
export function Backdrop({ layout }: { layout: 'title' | 'map' | 'level' | 'complete' | 'finale' }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {layout === 'title' && (
        <>
          <At always style={{ top: '-2%', left: '20%' }}>
            <Squiggle variant={3} width={150} />
          </At>
          <At always style={{ bottom: '-4%', right: '14%' }}>
            <Squiggle variant={1} width={190} />
          </At>
          <At always style={{ bottom: '6%', left: '-3%' }}>
            <Squiggle variant={2} width={170} />
          </At>
          <At always style={{ top: '3%', left: '44%', '--r': '-8deg' }} drift>
            <PuzzlePair size={150} rotate={-28} colors={[PAL.sage, PAL.sage]} />
          </At>
          <At always style={{ top: '12%', right: '-2%', '--r': '20deg' }} drift>
            <PuzzlePair size={120} rotate={30} colors={[PAL.white, PAL.mustard]} />
          </At>
          <At always style={{ bottom: '-3%', left: '13%' }}>
            <PuzzlePair size={170} rotate={-20} colors={[PAL.white, PAL.mustard]} />
          </At>
          <At always style={{ top: '11%', left: '6%' }}>
            <PlayDot size={52} />
          </At>
          <At always style={{ top: '11%', right: '6%' }}>
            <PlayDot size={52} />
          </At>
          <At always style={{ top: '9%', left: '50%' }}>
            <Star size={44} rotate={12} />
          </At>
        </>
      )}

      {layout === 'map' && (
        <>
          <At always style={{ top: '2%', left: '2%' }}>
            <Squiggle variant={1} width={190} />
          </At>
          <At always style={{ bottom: '4%', right: '1%' }}>
            <Squiggle variant={2} width={240} flip />
          </At>
          <At always style={{ top: '-3%', right: '-2%' }}>
            <PuzzlePiece size={240} color={PAL.sage} outlined={false} rotate={-10} edges={[0, 1, -1, 1]} />
          </At>
          <At always style={{ top: '20%', right: '-5%' }}>
            <PuzzlePiece size={230} color={PAL.mustard} outlined={false} rotate={-14} edges={[-1, 0, 1, 1]} />
          </At>
          <At always style={{ bottom: '-6%', left: '-5%' }}>
            <PuzzlePiece size={280} color={PAL.sage} outlined={false} rotate={18} edges={[1, -1, 0, 0]} />
          </At>
          <At always style={{ bottom: '-10%', left: '10%' }}>
            <PuzzlePiece size={240} color={PAL.teal} outlined={false} rotate={-12} edges={[-1, 1, 0, 1]} />
          </At>
          <At always style={{ top: '55%', right: '22%' }} drift>
            <PuzzlePiece size={48} color={PAL.sage} rotate={14} />
          </At>
        </>
      )}

      {layout === 'level' && (
        <>
          <At style={{ top: '38%', right: '-2%' }}>
            <Squiggle variant={0} width={200} />
          </At>
          <At style={{ bottom: '-2%', left: '30%' }}>
            <Squiggle variant={3} width={170} />
          </At>
          <At style={{ bottom: '-9%', right: '-6%' }}>
            <PuzzlePiece size={260} color={PAL.mustard} outlined={false} rotate={22} edges={[1, -1, 1, 0]} />
          </At>
          <At style={{ bottom: '8%', right: '-7%' }}>
            <PuzzlePiece size={200} color={PAL.sage} outlined={false} rotate={-24} edges={[1, 0, -1, 1]} />
          </At>
          <At style={{ top: '16%', left: '-4%' }}>
            <PuzzlePiece size={150} color={PAL.mustard} outlined={false} rotate={40} edges={[1, -1, 0, 1]} />
          </At>
          <At style={{ top: '62%', left: '1%', '--r': '-10deg' }} drift>
            <PuzzlePiece size={44} color={PAL.sage} rotate={-10} />
          </At>
        </>
      )}

      {layout === 'complete' && (
        <>
          <At style={{ top: '-2%', left: '-1%' }}>
            <Squiggle variant={1} width={200} />
          </At>
          <At style={{ bottom: '6%', right: '0%' }}>
            <Squiggle variant={2} width={230} flip />
          </At>
          <At style={{ top: '-4%', right: '-4%', '--r': '28deg' }} drift>
            <PuzzlePair size={250} rotate={40} />
          </At>
          <At style={{ bottom: '-6%', left: '-5%' }}>
            <PuzzlePair size={260} rotate={-30} colors={[PAL.sage, PAL.sage]} />
          </At>
          <At style={{ bottom: '18%', left: '5%', '--r': '-8deg' }} drift>
            <Star size={70} rotate={-8} />
          </At>
          <At style={{ top: '30%', left: '6%', '--r': '12deg' }} drift>
            <PuzzlePiece size={56} color={PAL.mustard} rotate={12} edges={[1, -1, 1, 1]} />
          </At>
        </>
      )}

      {layout === 'finale' && (
        <>
          <At style={{ top: '0%', left: '0%' }}>
            <Squiggle variant={0} width={210} />
          </At>
          <At style={{ bottom: '0%', right: '2%' }}>
            <Squiggle variant={3} width={190} />
          </At>
          <At style={{ top: '4%', right: '-3%', '--r': '25deg' }} drift>
            <PuzzlePair size={220} rotate={25} colors={[PAL.white, PAL.mustard]} />
          </At>
          <At style={{ bottom: '-4%', left: '-4%' }}>
            <PuzzlePair size={240} rotate={-20} />
          </At>
          <At style={{ top: '40%', right: '4%' }} drift>
            <Star size={60} rotate={10} />
          </At>
          <At style={{ top: '22%', left: '3%' }} drift>
            <PuzzlePiece size={60} color={PAL.pink} rotate={-16} />
          </At>
        </>
      )}
    </div>
  )
}
