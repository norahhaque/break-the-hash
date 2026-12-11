import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import type { MachineSkin } from '../lib/levels'
import { clean } from '../lib/hashes'
import { sfx } from '../lib/sound'

interface Props {
  skin: MachineSkin
  /** Turn the (raw) input into the printed hash. */
  hashFn: (input: string) => string
  /** Levels 0–3: show the cleaned A–Z text that actually gets hashed. */
  cleaned?: boolean
  value?: string
  onChange?: (v: string) => void
  /** Called (debounced) whenever a new hash is printed. */
  onHashed?: (input: string, output: string) => void
  placeholder?: string
  label?: string
  /** Something to render inside the panel, above the input (e.g. a salt field). */
  top?: React.ReactNode
  /** Something to render below the ticket (e.g. a breakdown). */
  below?: (input: string, output: string) => React.ReactNode
  /** Wrap long hashes on the ticket. */
  longOutput?: boolean
  /** Change this to re-hash when something outside the input changes (e.g. the salt). */
  rehashKey?: string
}

function Gear({ x, y, r, spin, rev, color }: { x: number; y: number; r: number; spin: boolean; rev?: boolean; color: string }) {
  const teeth = 8
  const pts: string[] = []
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth
    const rr = i % 2 === 0 ? r : r * 0.78
    pts.push(`${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`)
  }
  return (
    <g className={`gear ${spin ? (rev ? 'gear-spin-rev' : 'gear-spin') : ''}`}>
      <polygon points={pts.join(' ')} fill={color} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={r * 0.32} fill="#fff" opacity="0.85" />
    </g>
  )
}

export default function HashMachine({
  skin,
  hashFn,
  cleaned = false,
  value,
  onChange,
  onHashed,
  placeholder = 'Type anything…',
  label = 'Hash Machine input',
  top,
  below,
  longOutput = false,
  rehashKey = '',
}: Props) {
  const reduce = useReducedMotion()
  const [inner, setInner] = useState('')
  const text = value ?? inner
  const setText = (v: string) => (onChange ? onChange(v) : setInner(v))
  const [printed, setPrinted] = useState<{ input: string; out: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const id = useId()
  const cb = useRef(onHashed)
  cb.current = onHashed
  const fn = useRef(hashFn)
  fn.current = hashFn

  const shown = cleaned ? clean(text) : text
  const has = shown.length > 0

  useEffect(() => {
    if (!has) {
      setPrinted(null)
      setBusy(false)
      return
    }
    setBusy(true)
    const t = setTimeout(
      () => {
        const out = fn.current(text)
        setPrinted({ input: shown, out })
        setBusy(false)
        sfx.print()
        cb.current?.(shown, out)
      },
      reduce ? 0 : 320,
    )
    return () => clearTimeout(t)
  }, [text, has, shown, reduce, rehashKey])

  const tiles = [...shown].slice(-14)
  const offset = Math.max(0, shown.length - 14)

  return (
    <section className="card relative overflow-hidden" aria-label={`Hash Machine: ${skin.name}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display font-semibold text-lg flex items-center gap-2">
          <span aria-hidden>⚙️</span> Hash Machine
        </h3>
        <span className="chip border" style={{ background: skin.body, color: '#2b2540', borderColor: skin.trim }}>
          {skin.name}
        </span>
      </div>

      {top}

      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        className="input"
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value)
          sfx.type()
        }}
      />
      {cleaned && (
        <p className="mt-1 text-xs text-ink/70">
          Gets hashed: <span className="font-mono font-bold text-ink">{shown || '—'}</span>{' '}
          <span className="text-ink/50">(A–Z only, uppercased)</span>
        </p>
      )}

      {/* The machine itself */}
      <div className="mt-3 flex flex-col items-center select-none" aria-hidden>
        {/* letter tiles dropping in */}
        <div className="h-9 flex items-end justify-center gap-1 flex-wrap max-w-full overflow-hidden">
          <AnimatePresence initial={false}>
            {tiles.map((ch, i) => (
              <motion.span
                key={`${i + offset}-${ch}`}
                initial={reduce ? false : { y: -18, scale: 0.4, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { y: 20, scale: 0.3, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}
                className="inline-flex h-7 min-w-[1.6rem] px-1 items-center justify-center rounded-lg bg-white border-2 font-mono text-sm font-bold"
                style={{ borderColor: skin.trim }}
              >
                {ch === ' ' ? '␣' : ch}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        {/* funnel */}
        <svg width="120" height="34" viewBox="0 0 120 34">
          <path d="M4 2 H116 L76 30 H44 Z" fill={skin.accent} stroke={skin.trim} strokeWidth="3" strokeLinejoin="round" />
        </svg>
        {/* body */}
        <div
          className="relative -mt-1 w-56 max-w-full rounded-3xl border-[3px] px-4 pt-3 pb-5"
          style={{ background: skin.body, borderColor: skin.trim }}
        >
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-white/70 border-2 px-2 py-1" style={{ borderColor: skin.trim }}>
              <svg width="96" height="44" viewBox="0 0 96 44">
                <Gear x={22} y={22} r={17} spin={busy} color={skin.trim} />
                <Gear x={52} y={18} r={12} spin={busy} rev color={skin.trim} />
                {skin.extraGear && <Gear x={78} y={26} r={13} spin={busy} color={skin.trim} />}
              </svg>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="h-3 w-3 rounded-full border-2" style={{ borderColor: skin.trim, background: busy ? '#ffe27a' : has ? '#8ee3c3' : '#fff' }} />
              {skin.badge && (
                <span className="text-[10px] font-bold font-mono px-1 rounded" style={{ background: skin.accent, color: '#2b2540' }}>
                  {skin.badge}
                </span>
              )}
            </div>
          </div>
          {/* printer slot */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-1.5 h-2 w-36 rounded-full bg-ink/80" />
        </div>
        {/* ticket */}
        <div className="relative w-full flex justify-center min-h-[3.75rem]" style={{ perspective: 400 }}>
          <AnimatePresence mode="popLayout">
            {printed && !busy && (
              <motion.div
                key={printed.out + printed.input}
                initial={reduce ? { opacity: 0 } : { y: -36, opacity: 0, scaleY: 0.4 }}
                animate={{ y: 0, opacity: 1, scaleY: 1 }}
                exit={reduce ? { opacity: 0 } : { y: 14, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                style={{ originY: 0 }}
                className={`-mt-1 rounded-b-xl bg-white border-2 border-t-0 border-dashed px-3 py-2 text-center shadow-sm ${
                  longOutput ? 'w-full max-w-md' : 'min-w-[8rem]'
                }`}
              >
                <div className="text-[10px] uppercase tracking-widest text-ink/50 font-bold">hash</div>
                <div className={`hash font-bold ${longOutput ? 'text-xs sm:text-sm' : 'text-2xl'}`}>{printed.out}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* screen-reader friendly result */}
      <p className="sr-only" aria-live="polite">
        {printed ? `Hash of ${printed.input}: ${printed.out}` : 'No input yet'}
      </p>
      {printed && below && <div className="mt-2">{below(printed.input, printed.out)}</div>}
    </section>
  )
}
