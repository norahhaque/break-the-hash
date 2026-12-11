import { motion } from 'framer-motion'
import Nibble from '../components/Nibble'

export default function Title({ onStart, onContinue, canContinue }: { onStart: () => void; onContinue: () => void; canContinue: boolean }) {
  return (
    <main id="main" className="min-h-[100svh] flex flex-col items-center justify-center px-4 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
        <Nibble mood="waving" size={150} />
      </motion.div>
      <motion.h1
        className="mt-4 text-5xl sm:text-7xl font-bold tracking-tight text-lav-900"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 20 }}
      >
        Break the <span className="text-peach-600">#</span>Hash
      </motion.h1>
      <motion.p
        className="mt-3 text-lg sm:text-xl text-ink/80 max-w-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
      >
        Break 6 hash functions. Learn what makes one unbreakable.
      </motion.p>
      <motion.div
        className="mt-8 flex flex-col sm:flex-row gap-3"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 20 }}
      >
        <button type="button" className="btn-primary text-lg px-8 py-3" onClick={onStart} autoFocus>
          ▶ Start
        </button>
        <button type="button" className="btn-soft text-lg px-8 py-3" onClick={onContinue} disabled={!canContinue}>
          Continue
        </button>
      </motion.div>
      <p className="mt-10 text-sm text-ink/60 max-w-sm">
        You're a friendly hacker. Nibble is your sidekick. HashCorp keeps patching. Let's see how long that lasts.
      </p>
    </main>
  )
}
