import { useState } from 'react'
import { motion } from 'framer-motion'
import { Badge, Hints, SlideOver, LegendContent } from './ui'
import { LEVELS, type ChallengeType } from '../lib/levels'
import { GLOSSARY, NOTES } from '../content/notes'
import { Says, type Mood } from './Nibble'

export { Game, useGame, type GameCtx, type LevelProps } from './game'
import { useGame } from './game'

/* ---------------- Field notes ---------------- */
const SECTIONS: [keyof (typeof NOTES)[0], string, string][] = [
  ['job', 'The job', '🎯'],
  ['math', 'The math', '🧮'],
  ['broke', 'Why it broke', '💥'],
  ['real', 'Real world', '🌍'],
  ['patch', 'The patch', '🩹'],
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
      <div role="tablist" aria-label="Field notes sections" className="flex gap-1 mb-4 bg-lav-100 rounded-2xl p-1">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            type="button"
            onClick={() => setTab(k)}
            className={`flex-1 rounded-xl py-1.5 text-sm font-display font-semibold transition ${
              tab === k ? 'bg-white shadow text-lav-900' : 'text-lav-900/70 hover:bg-white/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'notes' && (
        <div className="space-y-4">
          {SECTIONS.map(([k, title, icon]) => (
            <section key={k} className="rounded-2xl bg-white border-2 border-lav-100 p-4">
              <h3 className="font-semibold text-lg mb-1.5">
                <span aria-hidden>{icon}</span> {title}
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
            <div key={t} className="rounded-xl bg-white border-2 border-lav-100 px-3 py-2">
              <dt className="font-bold font-display">{t}</dt>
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
  types,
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
  const { demo, openLegend } = useGame()
  const [notes, setNotes] = useState(false)
  const uniq = [...new Set(types ?? meta.types)]
  return (
    <motion.main
      id="main"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="mx-auto max-w-6xl px-3 sm:px-5 pb-16"
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold mr-auto">
          <span className="text-lav-500">{levelId === 6 ? 'Bonus' : `Level ${levelId}`}:</span> {meta.title}
        </h1>
        {uniq.map((t) => (
          <Badge key={t} type={t} onClick={openLegend} />
        ))}
        <button type="button" className="btn-soft btn-sm" onClick={() => setNotes(true)}>
          📓 Field Notes
        </button>
        {demo && (
          <button type="button" className="btn-peach btn-sm" onClick={onComplete}>
            Skip ⏭
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] items-start">
        <div className="space-y-4 min-w-0">{children}</div>
        <aside className="space-y-4 lg:sticky lg:top-4 min-w-0">
          {machine}
          <div className="card">
            <Hints hints={hints} nudge={nudge} />
          </div>
        </aside>
      </div>

      <SlideOver open={notes} onClose={() => setNotes(false)} title={`📓 Field Notes: ${meta.title}`}>
        <FieldNotesBody levelId={levelId} />
      </SlideOver>
    </motion.main>
  )
}

export function Story({ children, mood = 'happy' }: { children: React.ReactNode; mood?: Mood }) {
  return (
    <div className="card bg-gradient-to-br from-white to-lav-50">
      <Says mood={mood}>{children}</Says>
    </div>
  )
}

export function ChallengeCard({
  type,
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
      className={`card ${done ? 'border-mint-300' : ''}`}
    >
      <div className="flex items-start gap-2 mb-3 flex-wrap">
        <Badge type={type} />
        <h2 className="text-lg sm:text-xl font-semibold flex-1 min-w-[12rem]">{title}</h2>
        {done && <span className="chip bg-mint-200 text-mint-800">✓ Solved</span>}
      </div>
      {children}
    </motion.section>
  )
}
