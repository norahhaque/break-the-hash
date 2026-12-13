import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { CONCEPTS, LEVELS } from '../lib/levels'
import { celebrate } from '../components/ui'
import Nibble from '../components/Nibble'

const PATCH_STEPS = ['Downloading patch…', 'Recompiling the Hash Machine…', 'Tightening gears…', 'Patch installed!']

export function PatchInstaller({ onDone, label }: { onDone: () => void; label: string }) {
  const reduce = useReducedMotion()
  const total = reduce ? 400 : 1800
  const [step, setStep] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const iv = setInterval(() => setStep((s) => Math.min(PATCH_STEPS.length - 1, s + 1)), total / PATCH_STEPS.length)
    const t = setTimeout(() => done.current(), total + 250)
    return () => {
      clearInterval(iv)
      clearTimeout(t)
    }
  }, [total])
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-lav-900/70 backdrop-blur-sm p-4" role="status" aria-live="polite">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card w-full max-w-md text-center">
        <Nibble mood="thinking" size={80} className="mx-auto" />
        <h2 className="text-xl font-semibold mt-2">Security patch installing…</h2>
        <p className="text-sm text-ink/70 mb-3">{label}</p>
        <div className="h-5 rounded-full bg-lav-100 overflow-hidden border-2 border-lav-200">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-lav-500 via-peach-300 to-mint-300"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: total / 1000, ease: [0.3, 0.1, 0.3, 1] }}
          />
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-2 font-mono text-sm text-lav-700"
          >
            {PATCH_STEPS[step]}
          </motion.p>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default function LevelComplete({ id, onNext }: { id: number; onNext: () => void }) {
  const meta = LEVELS[id]
  const concept = CONCEPTS[id]
  const [installing, setInstalling] = useState(false)
  useEffect(() => {
    celebrate()
  }, [])
  const nextLabel = id === 5 ? 'On to the finale' : id === 6 ? 'Back to the map' : 'Install patch & continue'

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 pb-16 space-y-4">
      <motion.div
        className="card text-center"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 16 }}
      >
        <Nibble mood="celebrating" size={120} className="mx-auto" />
        <h1 className="text-3xl sm:text-4xl font-bold mt-2">{id === 6 ? 'Bonus' : `Level ${id}`} broken!</h1>
        <p className="text-ink/70">{meta.title}</p>
      </motion.div>

      <motion.section
        className="px-1 py-2"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        aria-label="The concept"
      >
        <h2 className="text-2xl sm:text-3xl font-bold text-lav-900 leading-tight">{concept.name}</h2>
        {concept.definition && (
          <p className="mt-3 border-l-4 border-lav-300 pl-4 text-lg italic text-ink/80">{concept.definition}</p>
        )}
        <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-ink/90">
          {concept.how.map((p, i) =>
            typeof p === 'string' ? (
              <p key={i}>{p}</p>
            ) : (
              <p key={i} className="border-l-4 border-lav-300 pl-4 text-lg italic text-ink/80">
                {p.def}
              </p>
            ),
          )}
        </div>
        <div className="mt-5 rounded-2xl bg-lav-100 px-4 py-3">
          <div className="uppercase text-xs font-bold tracking-[0.15em] text-lav-700 mb-1">Takeaway</div>
          <p className="font-semibold text-lav-900">{concept.rule}</p>
          <ul className="mt-2 space-y-1.5 text-[15px] text-ink/80">
          {meta.learned.map((l, i) => (
            <motion.li
              key={i}
              initial={{ x: -12, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.25 + i * 0.12 }}
              className="flex gap-2"
            >
              <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-600" />
              <span>{l}</span>
            </motion.li>
          ))}
          </ul>
        </div>
      </motion.section>

      {id === 4 && (
        <motion.section
          className="card border-butter-300 bg-butter-100/70"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <h2 className="text-xl font-semibold mb-2">This really happened</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[15px]">
            <li>
              In 2012, LinkedIn was breached. It was first reported as 6.5 million password hashes, but in 2016 the full dump revealed
              about 117 million accounts.
            </li>
            <li>
              The passwords were stored as <strong>unsalted SHA-1</strong> hashes, so hundreds of thousands were cracked quickly.
            </li>
            <li>"linkedin" was the second most common password (172,523 times).</li>
          </ul>
          <p className="text-xs text-ink/60 mt-2">Sources are in this level's Learn more → Real world.</p>
        </motion.section>
      )}

      {meta.patch && (
        <motion.section
          className="card border-lav-300 bg-gradient-to-br from-lav-50 to-mint-100"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          <div className="text-xs font-bold uppercase tracking-[0.15em] text-lav-700 mb-1">{meta.patch.title}</div>
          <p className="text-lg font-semibold">"{meta.patch.text}"</p>
          {meta.patch.detail && <p className="mt-1 text-[15px] text-lav-900">{meta.patch.detail}</p>}
          {id === 3 && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-white p-2">
                <div className="text-xs text-ink/60">A pre-image would take</div>
                <div className="font-mono font-bold text-lg">≈ 2²⁵⁶ tries</div>
              </div>
              <div className="rounded-xl bg-white p-2">
                <div className="text-xs text-ink/60">A collision would take</div>
                <div className="font-mono font-bold text-lg">≈ 2¹²⁸ tries</div>
              </div>
              <p className="col-span-2 text-sm">Both impossible, even with every computer on Earth.</p>
            </div>
          )}
        </motion.section>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          className="btn-primary"
          onClick={() => (meta.patch ? setInstalling(true) : onNext())}
        >
          {nextLabel}
        </button>
      </div>
      {installing && meta.patch && <PatchInstaller label={meta.patch.text} onDone={onNext} />}
    </main>
  )
}
