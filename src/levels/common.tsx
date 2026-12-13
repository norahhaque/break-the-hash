import { motion } from 'framer-motion'
import { clean } from '../lib/hashes'
import type { Verdict } from '../components/ui'

/** Levels 0–3: friendly message when nothing A–Z remains. */
export function emptyLetters(v: string): Verdict | null {
  if (!v.trim()) return { ok: false, msg: 'Type something in first.' }
  if (!clean(v)) return { ok: false, msg: 'Only the letters A to Z get hashed here, so try a word.' }
  return null
}

export function sameWord(): Verdict {
  return { ok: false, msg: "That's the same word, you need a different one that still hashes the same." }
}

/** The vault door: swings open when `open`. */
export function VaultDoor({ open }: { open: boolean }) {
  return (
    <div className="relative mx-auto sm:ml-8 h-40 w-32" style={{ perspective: 600 }} aria-hidden>
      <div className="absolute inset-0 rounded-2xl bg-ink/90 grid place-items-center overflow-hidden">
        <motion.span
          className="text-4xl"
          initial={{ scale: 0 }}
          animate={open ? { scale: 1, rotate: [0, -10, 10, 0] } : { scale: 0 }}
          transition={{ delay: 0.4 }}
        >
          <span className="block h-6 w-12 rounded-md bg-butter-300 border-2 border-butter-700/60 shadow-inner" />
        </motion.span>
      </div>
      <motion.div
        className="absolute inset-0 rounded-2xl border-4 border-peach-800 bg-peach-300 flex items-center justify-end pr-3"
        style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
        animate={open ? { rotateY: -75 } : { rotateY: 0 }}
        transition={{ type: 'spring', stiffness: 70, damping: 12 }}
      >
        <div className="absolute inset-3 rounded-xl border-2 border-peach-600/50" />
        <div className="h-5 w-5 rounded-full bg-butter-300 border-2 border-peach-800" />
      </motion.div>
    </div>
  )
}
