import { motion } from 'framer-motion'
import { PuzzlePair } from '../components/Stickers'

/** Laid out like the title slide: a big outlined white card with the name in black, sage pills below. */
export default function Title({
  onStart,
  onContinue,
  canContinue,
}: {
  onStart: () => void
  onContinue: () => void
  canContinue: boolean
}) {
  return (
    <main id="main" className="min-h-[100svh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="relative w-full max-w-5xl">
        <motion.div
          className="card px-6 py-10 sm:px-16 sm:py-14"
          initial={{ scale: 0.85, opacity: 0, rotate: -2 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 16 }}
        >
          {/* little hand-drawn tick marks in the corners, like the slide */}
          <svg className="absolute right-6 top-5 hidden sm:block" width="44" height="40" viewBox="0 0 44 40" aria-hidden>
            <path d="M6 6 Q26 8 38 22" stroke="#111233" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M30 30 L36 36" stroke="#111233" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
          <svg className="absolute left-6 bottom-5 hidden sm:block" width="44" height="40" viewBox="0 0 44 40" aria-hidden>
            <path d="M8 6 L14 12" stroke="#111233" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M6 18 Q16 30 36 34" stroke="#111233" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </svg>

          <div className="absolute -left-10 sm:-left-24 -top-12 sm:-top-14 drift" style={{ ['--r' as string]: '-14deg' }} aria-hidden>
            <PuzzlePair size={200} rotate={-34} />
          </div>
          <div className="absolute -right-8 sm:-right-20 -bottom-14 sm:-bottom-16 drift" style={{ ['--r' as string]: '30deg' }} aria-hidden>
            <PuzzlePair size={190} rotate={58} />
          </div>

          <h1 className="relative font-title uppercase text-ink text-6xl sm:text-8xl lg:text-[8.5rem] leading-[0.95] tracking-tight">
            Break the
            <br />
            Hash
          </h1>
          <p className="relative mt-5 font-label font-bold uppercase text-sm sm:text-lg tracking-[0.04em] text-ink max-w-2xl mx-auto">
            You're a friendly neighborhood hacker, can you break down HashCorp's defenses?
          </p>
        </motion.div>
      </div>

      <motion.div
        className="mt-12 flex flex-col sm:flex-row gap-4"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
      >
        <button type="button" className="btn-primary min-w-[14rem] py-3" onClick={onStart} autoFocus>
          Start
        </button>
        <button type="button" className="btn-primary min-w-[14rem] py-3" onClick={onContinue} disabled={!canContinue}>
          Continue
        </button>
      </motion.div>
    </main>
  )
}
