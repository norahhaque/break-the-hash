import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { CONCEPTS, LEVELS } from '../lib/levels'
import { celebrate } from '../components/ui'
import Nibble from '../components/Nibble'
import { CheckDot, NextButton } from '../components/Stickers'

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
    <div className="fixed inset-0 z-50 grid place-items-center bg-royal-dark/80 backdrop-blur-sm p-4" role="status" aria-live="polite">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card w-full max-w-md text-center">
        <Nibble mood="thinking" size={80} className="mx-auto" />
        <h2 className="text-2xl mt-2">Security patch installing…</h2>
        <p className="text-sm text-ink/70 mb-3">{label}</p>
        <div className="h-5 rounded-full bg-sky-light overflow-hidden border-[3px] border-ink">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sage via-mustard to-pink"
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
    <main id="main" className="mx-auto max-w-2xl px-4 pb-16 space-y-5">
      <motion.div
        className="text-center pt-2 pb-4"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 16 }}
      >
        <Nibble mood="celebrating" size={110} className="mx-auto" />
        <div className="eyebrow mt-3">{meta.title}</div>
        <h1 className="title-outline text-5xl sm:text-7xl mt-3">{id === 6 ? 'Bonus' : `Level ${id}`} broken!</h1>
      </motion.div>

      <motion.section
        className="py-2"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        aria-label="The concept"
      >
        <h2 className="flex items-start gap-3 text-3xl sm:text-4xl leading-tight text-white"><CheckDot size={30} className="mt-1" />{concept.name}</h2>
        {concept.definition && (
          <p className="mt-4 border-l-4 border-mustard pl-4 text-xl text-mustard-light">{concept.definition}</p>
        )}
        <div className="mt-4 space-y-3 text-[17px] leading-relaxed text-white">
          {concept.how.map((p, i) =>
            typeof p === 'string' ? (
              <p key={i}>{p}</p>
            ) : (
              <p key={i} className="border-l-4 border-mustard pl-4 text-xl text-mustard-light">
                {p.def}
              </p>
            ),
          )}
        </div>
        <div className="card mt-6">
          <div className="font-label uppercase text-xs font-bold tracking-[0.3em] text-royal mb-2">Takeaway</div>
          <p className="text-xl text-ink">{concept.rule}</p>
          <ul className="mt-3 space-y-2 text-[16px] text-ink/85">
          {meta.learned.map((l, i) => (
            <motion.li
              key={i}
              initial={{ x: -12, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.25 + i * 0.12 }}
              className="flex gap-2"
            >
              <CheckDot size={20} className="mt-0.5" />
              <span>{l}</span>
            </motion.li>
          ))}
          </ul>
        </div>
      </motion.section>

      {id === 4 && (
        <motion.section
          className="card-plain bg-mustard"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <h2 className="text-2xl mb-2">This really happened</h2>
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
          <p className="text-sm text-ink/70 mt-2">Sources are in this level's Learn more → Real world.</p>
        </motion.section>
      )}

      {meta.patch && (
        <motion.section
          className="card"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          <div className="font-label text-xs font-bold uppercase tracking-[0.3em] text-royal mb-2">{meta.patch.title}</div>
          <p className="text-xl">"{meta.patch.text}"</p>
          {meta.patch.detail && <p className="mt-1 text-[16px] text-ink/80">{meta.patch.detail}</p>}
          {id === 3 && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-sky-light border-[3px] border-ink p-2">
                <div className="text-xs text-ink/60">A pre-image would take</div>
                <div className="font-mono font-bold text-lg">≈ 2²⁵⁶ tries</div>
              </div>
              <div className="rounded-xl bg-sky-light border-[3px] border-ink p-2">
                <div className="text-xs text-ink/60">A collision would take</div>
                <div className="font-mono font-bold text-lg">≈ 2¹²⁸ tries</div>
              </div>
              <p className="col-span-2 text-sm">Both impossible, even with every computer on Earth.</p>
            </div>
          )}
        </motion.section>
      )}

      <div className="flex justify-end pt-2">
        <NextButton onClick={() => (meta.patch ? setInstalling(true) : onNext())}>{nextLabel}</NextButton>
      </div>
      {installing && meta.patch && <PatchInstaller label={meta.patch.text} onDone={onNext} />}
    </main>
  )
}
