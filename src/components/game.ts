import { createContext, useContext } from 'react'
import type { Progress } from '../lib/progress'

export interface GameCtx {
  progress: Progress
  update: (p: Partial<Progress>) => void
  demo: boolean
  openLegend: () => void
}
export const Game = createContext<GameCtx>(null as unknown as GameCtx)
export const useGame = () => useContext(Game)

export interface LevelProps {
  onComplete: () => void
}
