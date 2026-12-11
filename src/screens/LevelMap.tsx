import { motion } from 'framer-motion'
import { LEVELS } from '../lib/levels'
import { isUnlocked } from '../lib/progress'
import { useGame } from '../components/game'
import { Says } from '../components/Nibble'

// Node positions on a 100 × 160 path (percent of the map box), zig-zagging down.
const POS = [
  [20, 8],
  [70, 20],
  [28, 36],
  [74, 50],
  [26, 65],
  [70, 79],
  [40, 93],
]

export default function LevelMap({ onOpen, onFinale }: { onOpen: (id: number) => void; onFinale: () => void }) {
  const { progress, demo } = useGame()
  const done = progress.completed
  const next = LEVELS.find((l) => !done.includes(l.id) && isUnlocked(l.id, done, demo))
  const curve = POS.map(([x, y], i) => {
    if (i === 0) return `M ${x} ${y * 1.6}`
    const [px, py] = POS[i - 1]
    const my = ((py + y) / 2) * 1.6
    return `C ${px} ${my}, ${x} ${my}, ${x} ${y * 1.6}`
  }).join(' ')

  return (
    <main id="main" className="mx-auto max-w-xl px-4 pb-16">
      <div className="card mb-4">
        <Says mood={done.includes(5) ? 'celebrating' : 'happy'}>
          {done.length === 0
            ? "Here's the HashCorp campus. Start at the front door!"
            : done.includes(6)
              ? 'Every hash broken. You are officially terrifying (in a cute way).'
              : done.includes(5)
                ? 'You beat HashCorp! A bonus level appeared…'
                : `Next up: ${next ? next.title : '…'}. Let's go!`}
        </Says>
        {done.includes(5) && (
          <button type="button" className="btn-soft btn-sm mt-3" onClick={onFinale}>
            🏅 View certificate
          </button>
        )}
      </div>

      <div className="relative w-full" style={{ aspectRatio: '100 / 160' }}>
        <svg viewBox="0 0 100 160" className="absolute inset-0 w-full h-full" aria-hidden preserveAspectRatio="none">
          <path d={curve} fill="none" stroke="#ddd2ff" strokeWidth="5" strokeLinecap="round" />
          <path d={curve} fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="2 3" strokeLinecap="round" />
        </svg>
        <ol className="absolute inset-0 list-none">
          {LEVELS.map((l, i) => {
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
                    className={`relative grid place-items-center rounded-full border-4 font-display font-bold text-xl sm:text-2xl shadow-chunky
                      h-14 w-14 sm:h-20 sm:w-20 ${
                        !unlocked
                          ? 'bg-gray-200 border-gray-300 text-gray-400'
                          : complete
                            ? 'bg-mint-200 border-mint-600 text-mint-800'
                            : l.id === 6
                              ? 'bg-[#3b2f5c] border-[#ff6fae] text-white'
                              : 'bg-white border-lav-500 text-lav-700'
                      }`}
                  >
                    {!unlocked ? '🔒' : l.id === 6 ? '★' : l.id}
                    {complete && (
                      <span className="absolute -top-2 -right-2 text-xl sm:text-2xl" aria-hidden>
                        ⭐
                      </span>
                    )}
                    {isNext && (
                      <motion.span
                        className="absolute inset-0 rounded-full border-4 border-lav-500"
                        animate={{ scale: [1, 1.3], opacity: [0.7, 0] }}
                        transition={{ repeat: Infinity, duration: 1.4 }}
                        aria-hidden
                      />
                    )}
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs sm:text-sm font-display font-semibold ${
                      unlocked ? 'bg-white/90 text-ink' : 'bg-white/60 text-ink/60'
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
