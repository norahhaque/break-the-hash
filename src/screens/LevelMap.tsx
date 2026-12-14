import { motion } from 'framer-motion'
import { LEVELS } from '../lib/levels'
import { isUnlocked } from '../lib/progress'
import { useGame } from '../components/game'
import { Says } from '../components/Nibble'

// Node positions on a 100 × 160 path (percent of the map box), zig-zagging down.
const POS = [
  [20, 8],
  [70, 25],
  [28, 42],
  [74, 59],
  [26, 76],
  [70, 92],
]

// The Bonus level (id 6) was removed from the game; its code is kept in src/levels/Bonus.tsx in case it comes back.
const MAP_LEVELS = LEVELS.filter((l) => l.id !== 6)

export default function LevelMap({ onOpen, onFinale }: { onOpen: (id: number) => void; onFinale: () => void }) {
  const { progress, demo } = useGame()
  const done = progress.completed
  const next = MAP_LEVELS.find((l) => !done.includes(l.id) && isUnlocked(l.id, done, demo))
  const curve = POS.map(([x, y], i) => {
    if (i === 0) return `M ${x} ${y * 1.6}`
    const [px, py] = POS[i - 1]
    const my = ((py + y) / 2) * 1.6
    return `C ${px} ${my}, ${x} ${my}, ${x} ${y * 1.6}`
  }).join(' ')

  return (
    <main id="main" className="mx-auto max-w-xl px-4 pb-16">
      <div className="eyebrow text-center mb-2">Level map</div>
      <h1 className="title-outline text-5xl sm:text-6xl text-center mb-6">HashCorp</h1>
      <div className="card mb-4">
        <Says mood={done.includes(5) ? 'celebrating' : 'happy'}>
          {done.length === 0
            ? "Here's the HashCorp campus. Start at the front door!"
            : done.includes(5)
              ? 'You beat HashCorp! Every hash is broken, and you are officially terrifying (in a cute way).'
              : `Next up: ${next ? next.title : '…'}. Let's go!`}
        </Says>
        {done.includes(5) && (
          <button type="button" className="btn-soft btn-sm mt-3" onClick={onFinale}>
            View certificate
          </button>
        )}
      </div>

      <div className="relative w-full" style={{ aspectRatio: '100 / 160' }}>
        <svg viewBox="0 0 100 160" className="absolute inset-0 w-full h-full" aria-hidden preserveAspectRatio="none">
          <path d={curve} fill="none" stroke="#fff" strokeWidth="1.3" strokeDasharray="3.2 3" strokeLinecap="round" />
        </svg>
        <ol className="absolute inset-0 list-none">
          {MAP_LEVELS.map((l, i) => {
            const [x, y] = POS[i]
            const unlocked = isUnlocked(l.id, done, demo)
            const complete = done.includes(l.id)
            const isNext = next?.id === l.id
            return (
              <li key={l.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                <motion.button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onOpen(l.id)}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 400, damping: 16 }}
                  whileHover={unlocked ? { scale: 1.08 } : {}}
                  whileTap={unlocked ? { scale: 0.95 } : {}}
                  aria-label={`${l.id === 6 ? 'Bonus' : `Level ${l.id}`}: ${l.title}${complete ? ', completed' : unlocked ? '' : ', locked'}`}
                  className={`relative flex flex-col items-center gap-1 disabled:cursor-not-allowed`}
                >
                  <span
                    className={`relative grid place-items-center rounded-full font-title text-2xl sm:text-3xl
                      h-14 w-14 sm:h-20 sm:w-20 ${
                        !unlocked
                          ? 'bg-royal-light border-[3px] border-dashed border-white/50 text-white/50'
                          : complete
                            ? 'bg-mustard border-[3.5px] border-ink text-ink shadow-chunky'
                            : 'bg-sage border-[3.5px] border-ink text-royal shadow-chunky'
                      }`}
                  >
                    {l.id === 6 ? 'B' : l.id}
                    {isNext && (
                      <motion.span
                        className="absolute -inset-1 rounded-full border-4 border-mustard"
                        animate={{ scale: [1, 1.3], opacity: [0.7, 0] }}
                        transition={{ repeat: Infinity, duration: 1.4 }}
                        aria-hidden
                      />
                    )}
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full bg-royal px-2 text-sm sm:text-lg font-display ${
                      unlocked ? 'text-white' : 'text-white/50'
                    }`}
                  >
                    {l.title}
                  </span>
                </motion.button>
              </li>
            )
          })}
        </ol>
      </div>
    </main>
  )
}
