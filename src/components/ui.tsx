import { AnimatePresence, animate, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { TYPE_INFO, type ChallengeType } from '../lib/levels'

/* ---------------- Challenge badge ---------------- */
export function Badge({ type, onClick }: { type: ChallengeType; onClick?: () => void }) {
  const t = TYPE_INFO[type]
  const cls = `chip border-2 ${t.color} text-sm`
  const inner = t.label
  return onClick ? (
    <button type="button" className={`${cls} hover:brightness-95`} onClick={onClick} title={t.def} aria-label={`${t.long}: ${t.def}`}>
      {inner}
    </button>
  ) : (
    <span className={cls} title={t.def}>
      {inner}
    </span>
  )
}

/* ---------------- Overlays ---------------- */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
}

function useFocusOnOpen(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => ref.current?.focus(), 30)
    return () => {
      clearTimeout(t)
      prev?.focus?.()
    }
  }, [open])
  return ref
}

export function SlideOver({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  useEscape(open, onClose)
  const ref = useFocusOnOpen(open)
  const id = useId()
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-royal-dark/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            className="absolute right-0 top-0 h-full w-full sm:w-[34rem] bg-white text-ink border-l-[3.5px] border-ink shadow-2xl overflow-y-auto outline-none"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 backdrop-blur px-5 py-3 border-b-[3px] border-ink">
              <h2 id={id} className="text-2xl">
                {title}
              </h2>
              <button type="button" className="btn-ghost" onClick={onClose}>
                Close
              </button>
            </div>
            <div className="px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  useEscape(open, onClose)
  const ref = useFocusOnOpen(open)
  const id = useId()
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div className="absolute inset-0 bg-royal-dark/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            className="relative card w-full max-w-lg max-h-[90vh] overflow-y-auto outline-none"
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 id={id} className="text-2xl">
                {title}
              </h2>
              <button type="button" className="btn-ghost" onClick={onClose}>
                Close
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/* ---------------- Challenge legend ---------------- */
export function LegendContent() {
  return (
    <div className="space-y-3">
      {(Object.keys(TYPE_INFO) as ChallengeType[]).map((k) => (
        <div key={k}>
          <div className="font-bold">{TYPE_INFO[k].long}</div>
          <div className="text-sm text-ink/80">{TYPE_INFO[k].def}</div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- Hints ---------------- */
export function Hints({ hints, nudge = false }: { hints: string[]; nudge?: boolean }) {
  const [shown, setShown] = useState(0)
  const key = hints.join('|')
  useEffect(() => setShown(0), [key])
  return (
    <div>
      <div className="flex items-center gap-2 flex-wrap">
        <motion.button
          type="button"
          className="link-btn"
          onClick={() => {
            setShown((s) => Math.min(hints.length, s + 1))
          }}
          disabled={shown >= hints.length}
          animate={nudge && shown < hints.length ? { scale: [1, 1.08, 1] } : {}}
          transition={{ duration: 0.5 }}
        >
          {shown === 0 ? 'Show a hint' : shown < hints.length ? 'Another hint' : 'No more hints'} ({shown}/{hints.length})
        </motion.button>
      </div>
      <ol className="mt-2 space-y-2" aria-live="polite">
        <AnimatePresence initial={false}>
          {hints.slice(0, shown).map((h, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-l-4 border-butter-300 pl-3 py-0.5 text-sm"
            >
              <span className="font-bold mr-1">Hint {i + 1}:</span>
              {h}
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  )
}

/* ---------------- Answer form with shake ---------------- */
export type Verdict = { ok: true; msg?: string } | { ok: false; msg: string }

export function useShake() {
  const controls = useAnimationControls()
  const reduce = useReducedMotion()
  const shake = () => {
    controls.start(
      reduce
        ? { boxShadow: ['0 0 0 0 rgba(194,71,127,0)', '0 0 0 6px rgba(194,71,127,0.35)', '0 0 0 0 rgba(194,71,127,0)'], transition: { duration: 0.6 } }
        : {
            x: [0, -10, 10, -8, 8, -4, 0],
            boxShadow: ['0 0 0 0 rgba(194,71,127,0)', '0 0 0 6px rgba(194,71,127,0.35)', '0 0 0 0 rgba(194,71,127,0)'],
            transition: { duration: 0.5 },
          },
    )
  }
  return { controls, shake }
}

export function AnswerForm({
  label,
  placeholder = 'Your answer',
  check,
  onCorrect,
  fields = 1,
  submitText = 'Submit',
  onWrong,
  disabled,
  preset,
  hideLabel = false,
}: {
  label: string
  placeholder?: string | string[]
  check: (values: string[]) => Verdict
  onCorrect: (values: string[], msg?: string) => void
  fields?: number
  submitText?: string
  onWrong?: () => void
  disabled?: boolean
  /** Push values into the inputs from outside (e.g. letter tiles). */
  preset?: string[]
  /** Keep the label for screen readers only (when the question above already says it). */
  hideLabel?: boolean
}) {
  const [vals, setVals] = useState<string[]>(Array(fields).fill(''))
  const presetKey = preset?.join('\u0000')
  useEffect(() => {
    if (preset) {
      setVals(preset.slice(0, fields).concat(Array(Math.max(0, fields - preset.length)).fill('')))
      setMsg(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetKey])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const { controls, shake } = useShake()
  const baseId = useId()
  const ph = Array.isArray(placeholder) ? placeholder : Array(fields).fill(placeholder)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const v = check(vals)
        if (v.ok) {
          setMsg({ ok: true, text: v.msg ?? 'Correct!' })
          onCorrect(vals, v.msg)
        } else {
          setMsg({ ok: false, text: v.msg })
          shake()
          onWrong?.()
        }
      }}
    >
      <fieldset disabled={disabled}>
        <legend className={hideLabel ? 'sr-only' : 'font-semibold mb-1.5'}>{label}</legend>
        <motion.div animate={controls} className="flex flex-col sm:flex-row gap-2 rounded-2xl">
          {vals.map((v, i) => (
            <div key={i} className="flex-1">
              <label htmlFor={`${baseId}-${i}`} className="sr-only">
                {fields > 1 ? `Input ${i + 1}` : label}
              </label>
              <input
                id={`${baseId}-${i}`}
                className="input"
                value={v}
                placeholder={ph[i]}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => {
                  const next = [...vals]
                  next[i] = e.target.value
                  setVals(next)
                  setMsg(null)
                }}
              />
            </div>
          ))}
          <button type="submit" className="btn-primary shrink-0">
            {submitText}
          </button>
        </motion.div>
      </fieldset>
      <div aria-live="polite" className="min-h-[1.5rem] mt-1.5">
        {msg && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-sm font-semibold ${msg.ok ? 'text-mint-800' : 'text-peach-800'}`}
          >
                        {msg.text}
          </motion.p>
        )}
      </div>
    </form>
  )
}

/* ---------------- Count-up number ---------------- */
export function CountUp({ value, duration = 0.8, format }: { value: number; duration?: number; format?: (n: number) => string }) {
  const [n, setN] = useState(value)
  const reduce = useReducedMotion()
  const prev = useRef(value)
  useEffect(() => {
    if (reduce) {
      setN(value)
      prev.current = value
      return
    }
    const c = animate(prev.current, value, { duration, ease: 'easeOut', onUpdate: (v) => setN(v) })
    prev.current = value
    return () => c.stop()
  }, [value, duration, reduce])
  const r = Math.round(n)
  return <span className="tabular-nums">{format ? format(r) : r.toLocaleString()}</span>
}

/* ---------------- Confetti ---------------- */
export function celebrate() {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#7DB7A2', '#F6CE7F', '#FFFFFF', '#F6B9D7', '#C2E1FC']
  confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors, scalar: 0.9 })
  setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors }), 180)
  setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors }), 260)
}

/* ---------------- Small layout bits ---------------- */
export function Pill({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <span className={`chip bg-lav-100 text-lav-900 ${className}`}>{children}</span>
}

export function Done({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      className="border-l-4 border-mint-600 pl-3 py-1 text-mint-800 font-semibold"
      role="status"
    >
      {children}
    </motion.div>
  )
}
