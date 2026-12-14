import { MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { isDemo, useProgress } from './lib/progress'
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
import { Backdrop } from './components/Stickers'

type Screen =
  | { kind: 'title' }
  | { kind: 'map' }
  | { kind: 'level'; id: number }
  | { kind: 'complete'; id: number }
  | { kind: 'finale' }

const LEVEL_COMPONENTS = [Level0, Level1, Level2, Level3, Level4, Level5]

export default function App() {
  const { progress, update, complete, reset } = useProgress()
  const demo = useMemo(isDemo, [])
  const [screen, setScreen] = useState<Screen>({ kind: 'title' })
  const [legend, setLegend] = useState(false)
  const [settings, setSettings] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  const go = useCallback((s: Screen) => {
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
        <Backdrop layout={screen.kind === 'level' ? 'level' : screen.kind} />
        {screen.kind !== 'title' && (
          <header className="relative z-10 mx-auto max-w-6xl px-3 sm:px-5 py-4 flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => go({ kind: 'map' })} className="title-outline-sm text-xl sm:text-2xl mr-auto rounded-xl px-1 tracking-wide">
              Break the Hash
              {demo && <span className="ml-2 font-label text-[10px] tracking-[0.2em] text-mustard align-middle [-webkit-text-stroke:0]">demo</span>}
            </button>
            {screen.kind !== 'map' && (
              <button type="button" className="btn-nav" onClick={() => go({ kind: 'map' })}>
                Map
              </button>
            )}
            <button type="button" className="btn-nav" onClick={() => setLegend(true)} aria-label="Challenge types legend">
              ?
            </button>
            <button type="button" className="btn-nav" onClick={() => setSettings(true)}>
              Settings
            </button>
          </header>
        )}

        {/* No exit animation: waiting for the old screen to fade out could get stuck and leave a blank page. */}
        <motion.div key={key} className="relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
          {body}
        </motion.div>

        {screen.kind === 'title' && (
          <div className="fixed top-3 right-3 z-20 flex gap-1 rounded-full bg-royal px-2">
            <button type="button" className="btn-nav" onClick={() => setLegend(true)} aria-label="Challenge types legend">
              ?
            </button>
            <button type="button" className="btn-nav" onClick={() => setSettings(true)}>
              Settings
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
          <button
            type="button"
            className={confirmReset ? 'btn-peach w-full' : 'btn-soft w-full'}
            onClick={() => {
              if (!confirmReset) return setConfirmReset(true)
              reset()
              setConfirmReset(false)
              setSettings(false)
              go({ kind: 'title' })
            }}
          >
            {confirmReset ? 'Click again to reset' : 'Reset progress'}
          </button>
        </Modal>
      </Game.Provider>
    </MotionConfig>
  )
}
