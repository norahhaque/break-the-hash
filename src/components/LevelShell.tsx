import { useState } from 'react'
import { motion } from 'framer-motion'
import { Hints, SlideOver, LegendContent } from './ui'
import { LEVELS, type ChallengeType } from '../lib/levels'
import { GLOSSARY, NOTES } from '../content/notes'
import { Says, type Mood } from './Nibble'
import { CheckDot } from './Stickers'

export { Game, useGame, type GameCtx, type LevelProps } from './game'
import { useGame } from './game'

/* ---------------- Learn more ---------------- */
const SECTIONS: [keyof (typeof NOTES)[0], string][] = [
  ['job', 'The job'],
  ['math', 'The math'],
  ['broke', 'Why it broke'],
  ['real', 'Real world'],
  ['patch', 'The patch'],
]

export function FieldNotesBody({ levelId }: { levelId: number }) {
  const [tab, setTab] = useState<'notes' | 'types' | 'glossary'>('notes')
  const n = NOTES[levelId]
  const tabs = [
    ['notes', 'This level'],
    ['types', 'Challenge types'],
    ['glossary', 'Glossary'],
  ] as const
  return (
    <div>
      <div role="tablist" aria-label="Learn more sections" className="flex gap-1 mb-4 bg-sky-light border-[3px] border-ink rounded-full p-1">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            type="button"
            onClick={() => setTab(k)}
            className={`flex-1 rounded-full py-1.5 text-[15px] font-display transition ${
              tab === k ? 'bg-royal text-white' : 'text-royal hover:bg-white/70'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'notes' && (
        <div className="space-y-4">
          {SECTIONS.map(([k, title]) => (
            <section key={k} className="rounded-2xl bg-white border-[3px] border-ink p-4">
              <h3 className="flex items-center gap-2 text-xl mb-1.5">
                <CheckDot />
                {title}
              </h3>
              <div className="space-y-2 text-[15px] leading-relaxed">{n[k]}</div>
            </section>
          ))}
        </div>
      )}
      {tab === 'types' && <LegendContent />}
      {tab === 'glossary' && (
        <dl className="space-y-2">
          {GLOSSARY.map(([t, d]) => (
            <div key={t} className="rounded-xl bg-white border-[3px] border-ink px-3 py-2">
              <dt className="font-display text-lg text-royal">{t}</dt>
              <dd className="text-sm text-ink/80">{d}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

/* ---------------- Level shell ---------------- */
export default function LevelShell({
  levelId,
  hints,
  nudge,
  machine,
  onComplete,
  children,
}: {
  levelId: number
  /** Badges for the current stage (defaults to the level's list). */
  types?: ChallengeType[]
  hints: string[]
  nudge?: boolean
  machine?: React.ReactNode
  onComplete: () => void
  children: React.ReactNode
}) {
  const meta = LEVELS[levelId]
  const { demo } = useGame()
  const [notes, setNotes] = useState(false)
  return (
    <motion.main
      id="main"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="mx-auto max-w-6xl px-3 sm:px-5 pb-16"
    >
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 mb-6 mt-2">
        <div className="mr-auto min-w-0">
          <div className="eyebrow mb-2">{levelId === 6 ? 'Bonus' : `Level ${levelId}`}</div>
          <h1 className="title-outline text-4xl sm:text-6xl">{meta.title}</h1>
        </div>
        <div className="flex items-center gap-3 pb-1">
          <button type="button" className="btn-primary btn-sm" onClick={() => setNotes(true)}>
            Learn more
          </button>
          {demo && (
            <button type="button" className="btn-nav text-mustard" onClick={onComplete}>
              Skip
            </button>
          )}
        </div>
      </div>

      {machine ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] items-start">
          <div className="card space-y-4 min-w-0">
            {children}
            <div className="pt-2">
              <Hints hints={hints} nudge={nudge} />
            </div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-4 min-w-0">{machine}</aside>
        </div>
      ) : (
        <div className="card max-w-3xl space-y-4">
          {children}
          <div className="pt-2">
            <Hints hints={hints} nudge={nudge} />
          </div>
        </div>
      )}

      <SlideOver open={notes} onClose={() => setNotes(false)} title={`Learn more: ${meta.title}`}>
        <FieldNotesBody levelId={levelId} />
      </SlideOver>
    </motion.main>
  )
}

export function Story({ children, mood = 'happy' }: { children: React.ReactNode; mood?: Mood }) {
  return (
    <div className="pt-1">
      <Says mood={mood}>{children}</Says>
    </div>
  )
}

export function ChallengeCard({
  title,
  children,
  done,
}: {
  type: ChallengeType
  title: React.ReactNode
  children: React.ReactNode
  done?: boolean
}) {
  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="pt-4"
    >
      <div className="mb-4">
        {done && <div className="flex items-center gap-1.5 font-label text-xs font-bold uppercase tracking-[0.2em] text-mint-600"><CheckDot size={18} />Solved</div>}
        <h2
          className={`mt-1 leading-snug transition-all ${
            done ? 'text-lg text-ink/50' : 'text-xl sm:text-2xl text-ink'
          }`}
        >
          {title}
        </h2>
      </div>
      {children}
    </motion.section>
  )
}
