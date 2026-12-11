import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { Done, celebrate, useShake } from '../components/ui'
import type { Mood } from '../components/Nibble'
import { sha256Hex } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { sfx } from '../lib/sound'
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
  const [nudge, setNudge] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const nCracked = Object.keys(cracked).length
  const allDone = nCracked >= CRACKABLE

  const crack = (name: string, pw: string) => {
    setCracked((c) => (c[name] ? c : { ...c, [name]: pw }))
    sfx.success()
    if (name === 'alice') {
      setNibble({
        mood: 'surprised',
        text: (
          <>
            Wait… <strong>carol</strong> has the <em>same hash</em> as alice! Same hash means same password. 👀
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
          sfx.wrong()
        }
      }, delay)
    })
    later(() => setScanning(null), LEAK.length * (reduce ? 0 : 650))
  }

  useEffect(() => {
    if (allDone) {
      celebrate()
      setNibble({ mood: 'celebrating', text: <>5 of 6 cracked! SHA-256 was perfect. The passwords weren't.</> })
    }
  }, [allDone])

  /* manual login */
  const [who, setWho] = useState('alice')
  const [guess, setGuess] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const { controls, shake } = useShake()
  const id = useId()
  const target = LEAK.find((u) => u.name === who)!

  const story = nibble ?? {
    mood: 'thinking' as Mood,
    text: (
      <>
        You've stolen HashCorp's password database! SHA-256 can't be reversed… but people choose <strong>predictable</strong> passwords.
      </>
    ),
  }

  return (
    <LevelShell
      levelId={4}
      onComplete={onComplete}
      nudge={nudge}
      hints={[
        "You can't reverse SHA-256, but you CAN hash guesses yourself.",
        'Build the lookup table and compare.',
        'Look closely at alice and carol.',
      ]}
      machine={<HashMachine skin={SKINS[4]} hashFn={sha256Hex} longOutput placeholder="Hash a guess (exactly as typed)…" />}
    >
      <Story mood={story.mood}>{story.text}</Story>

      <ChallengeCard type="crack" done={allDone} title={<>Crack the leaked passwords ({nCracked}/{CRACKABLE})</>}>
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
                      {u.name} {twin && <span aria-label="same hash as alice">👈</span>}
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
                            no match 🛡️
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
        {eveTried && (
          <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-sm rounded-xl bg-lav-50 px-3 py-2">
            🛡️ Eve used a strong, unique password. Nice, Eve.
          </motion.p>
        )}
        {allDone && (
          <div className="mt-3 space-y-3">
            <Done>🗝️ Every guessable password cracked. Only eve survived.</Done>
            <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
              Continue ▶
            </button>
          </div>
        )}
      </ChallengeCard>

      {/* Lookup table */}
      <section className="card">
        <div className="flex flex-wrap items-center gap-2 justify-between mb-2">
          <h2 className="text-xl font-semibold">📒 Common Passwords ({WORDLIST.length})</h2>
          <div className="flex gap-2">
            <button type="button" className="btn-primary btn-sm" onClick={buildTable} disabled={building || built === TABLE.length}>
              {built === TABLE.length ? '✓ Table built' : building ? 'Hashing…' : '🔨 Build Lookup Table'}
            </button>
            <button type="button" className="btn-mint btn-sm" onClick={compare} disabled={built < TABLE.length || scanning !== null}>
              🔎 Compare stolen hashes
            </button>
          </div>
        </div>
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

      {/* Manual login */}
      <section className="card">
        <h2 className="text-xl font-semibold mb-2">🔑 Try logging in</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!guess) {
              setMsg('Type a password guess first!')
              shake()
              return
            }
            if (sha256Hex(guess) === target.hash) {
              crack(who, guess)
              setMsg(`Logged in as ${who}! 🎉`)
            } else {
              if (who === 'eve') setEveTried(true)
              setMsg(sha256Hex(guess.toLowerCase()) === target.hash ? 'So close! Passwords are case-sensitive.' : `Nope. That hash doesn't match ${who}'s.`)
              shake()
              setNudge(true)
            }
          }}
        >
          <motion.div animate={controls} className="flex flex-col sm:flex-row gap-2 rounded-2xl">
            <label htmlFor={`${id}-u`} className="sr-only">
              User
            </label>
            <select id={`${id}-u`} className="input sm:w-36" value={who} onChange={(e) => (setWho(e.target.value), setMsg(null))}>
              {LEAK.map((u) => (
                <option key={u.name} value={u.name}>
                  {u.name}
                  {cracked[u.name] ? ' ✓' : ''}
                </option>
              ))}
            </select>
            <label htmlFor={`${id}-p`} className="sr-only">
              Password guess
            </label>
            <input
              id={`${id}-p`}
              className="input"
              value={guess}
              onChange={(e) => (setGuess(e.target.value), setMsg(null))}
              placeholder="Password guess"
              autoComplete="off"
              autoCapitalize="off"
            />
            <button type="submit" className="btn-primary">
              Log in
            </button>
          </motion.div>
          <p aria-live="polite" className="min-h-[1.5rem] mt-1.5 text-sm font-semibold">
            {msg}
          </p>
        </form>
      </section>
    </LevelShell>
  )
}
