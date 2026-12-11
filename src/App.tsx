import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { isDemo, useProgress } from './lib/progress'
import { setSoundEnabled, sfx } from './lib/sound'
import { Game, type GameCtx } from './components/game'
import { LegendContent, Modal } from './components/ui'
import Title from './screens/Title'
import LevelMap from './screens/LevelMap'
import LevelComplete from './screens/LevelComplete'
import Finale from './screens/Finale'
import Level0 from './levels/Level0'
import Level1 from './levels/Level1'
import Level2 from './levels/Level2'
import Level3 from './levels/Level3'
import Level4 from './levels/Level4'
import Level5 from './levels/Level5'
import Bonus from './levels/Bonus'

type Screen =
  | { kind: 'title' }
  | { kind: 'map' }
  | { kind: 'level'; id: number }
  | { kind: 'complete'; id: number }
  | { kind: 'finale' }

const LEVEL_COMPONENTS = [Level0, Level1, Level2, Level3, Level4, Level5, Bonus]

export default function App() {
  const { progress, update, complete, reset } = useProgress()
  const demo = useMemo(isDemo, [])
  const [screen, setScreen] = useState<Screen>({ kind: 'title' })
  const [legend, setLegend] = useState(false)
  const [settings, setSettings] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => setSoundEnabled(progress.sound), [progress.sound])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  const go = useCallback((s: Screen) => {
    sfx.click()
    setScreen(s)
  }, [])

  const openLegend = useCallback(() => setLegend(true), [])
  const ctx: GameCtx = { progress, update, demo, openLegend }

  const startLevel = (id: number) => go({ kind: 'level', id })

  let body: React.ReactNode
  switch (screen.kind) {
    case 'title':
      body = (
        <Title
          onStart={() => (progress.completed.length ? go({ kind: 'map' }) : startLevel(0))}
          onContinue={() => go({ kind: 'map' })}
          canContinue={progress.completed.length > 0 || demo}
        />
      )
      break
    case 'map':
      body = <LevelMap onOpen={startLevel} onFinale={() => go({ kind: 'finale' })} />
      break
    case 'level': {
      const L = LEVEL_COMPONENTS[screen.id]
      const id = screen.id
      body = (
        <L
          key={id}
          onComplete={() => {
            complete(id)
            go({ kind: 'complete', id })
          }}
        />
      )
      break
    }
    case 'complete': {
      const id = screen.id
      body = (
        <LevelComplete
          key={id}
          id={id}
          onMap={() => go({ kind: 'map' })}
          onNext={() => (id === 5 ? go({ kind: 'finale' }) : id === 6 ? go({ kind: 'map' }) : startLevel(id + 1))}
        />
      )
      break
    }
    case 'finale':
      body = <Finale onMap={() => go({ kind: 'map' })} />
      break
  }

  const key = screen.kind + ('id' in screen ? screen.id : '')

  return (
    <MotionConfig reducedMotion="user">
      <Game.Provider value={ctx}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] btn-primary">
          Skip to content
        </a>
        {screen.kind !== 'title' && (
          <header className="mx-auto max-w-6xl px-3 sm:px-5 py-3 flex items-center gap-2">
            <button type="button" onClick={() => go({ kind: 'map' })} className="font-display font-bold text-lg sm:text-xl text-lav-900 mr-auto rounded-xl px-1">
              Break the <span className="text-peach-600">#</span>Hash
              {demo && <span className="ml-2 chip bg-peach-200 text-peach-800 align-middle">demo</span>}
            </button>
            {screen.kind !== 'map' && (
              <button type="button" className="btn-soft btn-sm" onClick={() => go({ kind: 'map' })}>
                🗺 <span className="hidden sm:inline">Map</span>
              </button>
            )}
            <button type="button" className="btn-soft btn-sm" onClick={() => setLegend(true)} aria-label="Challenge types legend">
              ?
            </button>
            <button
              type="button"
              className="btn-soft btn-sm"
              onClick={() => update({ sound: !progress.sound })}
              aria-pressed={progress.sound}
              aria-label={progress.sound ? 'Sound on. Click to mute' : 'Sound muted. Click to turn on'}
            >
              {progress.sound ? '🔊' : '🔇'}
            </button>
            <button type="button" className="btn-soft btn-sm" onClick={() => setSettings(true)} aria-label="Settings">
              ⚙️
            </button>
          </header>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {body}
          </motion.div>
        </AnimatePresence>

        {screen.kind === 'title' && (
          <div className="fixed top-3 right-3 flex gap-2">
            <button type="button" className="btn-soft btn-sm" onClick={() => setLegend(true)} aria-label="Challenge types legend">
              ?
            </button>
            <button type="button" className="btn-soft btn-sm" onClick={() => setSettings(true)} aria-label="Settings">
              ⚙️
            </button>
          </div>
        )}

        <Modal open={legend} onClose={() => setLegend(false)} title="Challenge types">
          <LegendContent />
        </Modal>

        <Modal
          open={settings}
          onClose={() => {
            setSettings(false)
            setConfirmReset(false)
          }}
          title="Settings"
        >
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-3 rounded-2xl bg-lav-50 px-4 py-3">
              <span className="font-semibold">Sound effects</span>
              <input
                type="checkbox"
                className="h-5 w-5 accent-lav-700"
                checked={progress.sound}
                onChange={(e) => update({ sound: e.target.checked })}
              />
            </label>
            <div className="rounded-2xl bg-peach-100 px-4 py-3">
              <div className="font-semibold">Reset progress</div>
              <p className="text-sm text-ink/70 mb-2">Locks every level again and clears your stars.</p>
              {confirmReset ? (
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    className="btn-peach btn-sm"
                    onClick={() => {
                      reset()
                      setConfirmReset(false)
                      setSettings(false)
                      go({ kind: 'title' })
                    }}
                  >
                    Yes, reset everything
                  </button>
                  <button type="button" className="btn-soft btn-sm" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" className="btn-soft btn-sm" onClick={() => setConfirmReset(true)}>
                  Reset progress…
                </button>
              )}
            </div>
            <p className="text-xs text-ink/60">
              Tip for presenters: add <span className="font-mono">?demo=1</span> to the URL to unlock every level and get a Skip button.
            </p>
          </div>
        </Modal>
      </Game.Provider>
    </MotionConfig>
  )
}
