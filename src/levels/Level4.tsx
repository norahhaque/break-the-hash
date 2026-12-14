import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { Done, celebrate } from '../components/ui'
import type { Mood } from '../components/Nibble'
import { sha256Hex } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { LEAK, WORDLIST } from './data'

const TABLE = WORDLIST.map((w) => ({ w, h: sha256Hex(w) }))
const BY_HASH = new Map(TABLE.map((r) => [r.h, r.w]))
const CRACKABLE = LEAK.filter((u) => BY_HASH.has(u.hash)).length // 5

export default function Level4({ onComplete }: LevelProps) {
  const reduce = useReducedMotion()
  const [built, setBuilt] = useState(0) // rows of the lookup table built so far
  const [building, setBuilding] = useState(false)
  const [scanning, setScanning] = useState<string | null>(null)
  const [cracked, setCracked] = useState<Record<string, string>>({})
  const [eveTried, setEveTried] = useState(false)
  const [nibble, setNibble] = useState<{ mood: Mood; text: React.ReactNode } | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const nCracked = Object.keys(cracked).length
  const allDone = nCracked >= CRACKABLE

  const crack = (name: string, pw: string) => {
    setCracked((c) => (c[name] ? c : { ...c, [name]: pw }))
    if (name === 'alice') {
      setNibble({
        mood: 'surprised',
        text: (
          <>
            Look at carol, she has the exact same hash as alice, and since the same password always gives the same hash, that
            means they use the same password.
          </>
        ),
      })
    }
  }

  const buildTable = () => {
    setBuilding(true)
    if (reduce) {
      setBuilt(TABLE.length)
      setBuilding(false)
      return
    }
    TABLE.forEach((_, i) => later(() => setBuilt(i + 1), i * 35))
    later(() => setBuilding(false), TABLE.length * 35)
  }

  const compare = () => {
    LEAK.forEach((u, i) => {
      const delay = i * (reduce ? 0 : 650)
      later(() => {
        setScanning(u.name)
        const pw = BY_HASH.get(u.hash)
        if (pw) crack(u.name, pw)
        else {
          setEveTried(true)
        }
      }, delay)
    })
    later(() => setScanning(null), LEAK.length * (reduce ? 0 : 650))
  }

  useEffect(() => {
    if (allDone) {
      celebrate()
      setNibble({ mood: 'celebrating', text: <>Five out of six passwords cracked, not by a weakness of SHA-256 but instead the passwords people chose!</> })
    }
  }, [allDone])

  const story = nibble ?? {
    mood: 'thinking' as Mood,
    text: (
      <>
        HashCorp switched to the full SHA-256 hash, all 64 characters instead of just 3, so there are now so many possible
        hashes that guessing your way to a match would take longer than the age of the universe. The hash itself is safe now,
        but we just stole HashCorp's password database, and the people in it might not have picked very safe passwords.
      </>
    ),
  }

  return (
    <LevelShell
      levelId={4}
      onComplete={onComplete}
      machine={<HashMachine skin={SKINS[4]} hashFn={sha256Hex} longOutput placeholder="Try a password…" />}
      hints={[
        "You can't undo SHA-256, but you can hash your own guesses and see if any of them match the stolen hashes.",
        'Build the lookup table from the common passwords, then compare it against the stolen hashes.',
        'Look closely at the hashes for alice and carol, notice anything?',
      ]}
    >
      <Story mood={story.mood}>{story.text}</Story>

      <ChallengeCard type="preimage" done={allDone} title={<>Can you figure out the passwords behind these stolen hashes? ({nCracked} of {CRACKABLE} so far)</>}>
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-sm border-separate border-spacing-y-1.5">
            <caption className="sr-only">Leaked user table</caption>
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/60">
                <th className="px-2">User</th>
                <th className="px-2">Stolen hash (first 12)</th>
                <th className="px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {LEAK.map((u) => {
                const pw = cracked[u.name]
                const twin = u.name === 'carol' && cracked.alice && !pw
                const isEve = u.name === 'eve'
                return (
                  <motion.tr
                    key={u.name}
                    animate={scanning === u.name ? { scale: 1.02 } : { scale: 1 }}
                    className={`${pw ? 'bg-mint-100' : twin ? 'bg-butter-200' : isEve && eveTried ? 'bg-lav-100' : 'bg-white'} transition-colors`}
                  >
                    <td className="px-2 py-2 rounded-l-xl font-semibold">
                      {u.name} {twin && <span className="ml-1 text-xs font-semibold text-peach-600">same as alice</span>}
                    </td>
                    <td className={`px-2 py-2 font-mono ${(u.name === 'alice' || u.name === 'carol') && cracked.alice ? 'text-peach-600 font-bold' : ''}`}>
                      {u.hash.slice(0, 12)}…
                    </td>
                    <td className="px-2 py-2 rounded-r-xl">
                      <AnimatePresence mode="wait">
                        {pw ? (
                          <motion.span key="c" initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} className="chip bg-mint-600 text-white">
                            CRACKED: <span className="font-mono">{pw}</span>
                          </motion.span>
                        ) : isEve && eveTried ? (
                          <motion.span key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-lav-900 text-xs font-semibold">
                            no match
                          </motion.span>
                        ) : scanning === u.name ? (
                          <span className="text-xs">scanning…</span>
                        ) : (
                          <span className="text-ink/40 text-xs">locked</span>
                        )}
                      </AnimatePresence>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {allDone && (
          <div className="mt-3 space-y-3">
            <Done>
              You got into every account except Eve's since her password wasn't on the list of common ones. A strong password
              matters!
            </Done>
            <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
              Continue
            </button>
          </div>
        )}
      </ChallengeCard>

      {/* Lookup table */}
      <section className="card-plain">
        <div className="flex flex-wrap items-center gap-2 justify-between mb-1">
          <h2 className="text-xl font-semibold">Common passwords</h2>
          <div className="flex gap-2">
            <button type="button" className="btn-primary btn-sm" onClick={buildTable} disabled={building || built === TABLE.length}>
              {built === TABLE.length ? 'Table built' : building ? 'Hashing…' : 'Build lookup table'}
            </button>
            <button type="button" className="btn-mint btn-sm" onClick={compare} disabled={built < TABLE.length || scanning !== null}>
              Compare stolen hashes
            </button>
          </div>
        </div>
        <p className="text-sm text-ink/70 mb-2">
          These are {WORDLIST.length} of the most common passwords people use. If you hash every one of them, you get a lookup
          table, and any stolen hash that shows up in it gives the password away.
        </p>
        <div className="max-h-64 overflow-y-auto rounded-xl border-2 border-lav-100 bg-lav-50/50">
          <ul className="grid sm:grid-cols-2 gap-x-3 font-mono text-xs p-2">
            {TABLE.map((r, i) => {
              const hit = Object.values(cracked).includes(r.w)
              return (
                <li key={r.w} className={`flex justify-between gap-2 px-1.5 py-0.5 rounded ${hit ? 'bg-mint-200 font-bold' : ''}`}>
                  <span>{r.w}</span>
                  {i < built ? (
                    <motion.span initial={reduce ? false : { opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} className="text-lav-700">
                      {r.h.slice(0, 12)}
                    </motion.span>
                  ) : (
                    <span className="text-ink/30">············</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

    </LevelShell>
  )
}
