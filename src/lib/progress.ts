import { useCallback, useEffect, useState } from 'react'

export const LEVEL_IDS = [0, 1, 2, 3, 4, 5, 6] as const // 6 = Bonus
export type LevelId = (typeof LEVEL_IDS)[number]
export const BONUS: LevelId = 6

export interface Progress {
  completed: number[]
  sound: boolean
  name: string
  /** Level 3 stats, for the side-by-side comparison. */
  mineTries?: number
  twinsTries?: number
}

const KEY = 'break-the-hash/v1'
const DEFAULT: Progress = { completed: [], sound: false, name: '' }

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT }
    const p = JSON.parse(raw)
    return {
      ...DEFAULT,
      ...p,
      completed: Array.isArray(p.completed) ? p.completed.filter((n: unknown) => typeof n === 'number') : [],
    }
  } catch {
    return { ...DEFAULT }
  }
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable (private mode etc.) — play on without saving */
  }
}

export function isDemo(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('demo') === '1'
  } catch {
    return false
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load)
  useEffect(() => save(progress), [progress])

  const update = useCallback((patch: Partial<Progress>) => setProgress((p) => ({ ...p, ...patch })), [])
  const complete = useCallback(
    (id: number) => setProgress((p) => (p.completed.includes(id) ? p : { ...p, completed: [...p.completed, id] })),
    [],
  )
  const reset = useCallback(() => setProgress((p) => ({ ...DEFAULT, sound: p.sound })), [])
  return { progress, update, complete, reset }
}

export function isUnlocked(id: number, completed: number[], demo: boolean): boolean {
  if (demo || id === 0) return true
  if (id === BONUS) return completed.includes(5)
  return completed.includes(id - 1)
}
