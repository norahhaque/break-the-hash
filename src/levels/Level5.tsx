import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { CountUp, Done, celebrate } from '../components/ui'
import type { Mood } from '../components/Nibble'
import { sha256Hex } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { sfx } from '../lib/sound'
import { LEAK, SALTED, WORDLIST } from './data'

type Stage = 'old' | 'crack' | 'slow' | 'done'
const OLD_TABLE = new Map(WORDLIST.map((w) => [sha256Hex(w), w]))
const SLOW_MS = 500
const SLOW_GOAL = 3

function fmtDuration(sec: number): string {
  if (sec < 1) return `${(sec * 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} ms`
  if (sec < 120) return `${Math.round(sec)} s`
  if (sec < 7200) return `${Math.round(sec / 60)} min`
  if (sec < 172800) return `${(sec / 3600).toFixed(1)} hours`
  return `${(sec / 86400).toFixed(1)} days`
}

interface Run {
  user: string
  i: number
  word: string
  hash: string
  running: boolean
  found: string | null
  slow: boolean
}

export default function Level5({ onComplete }: LevelProps) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState<Stage>('old')
  const [oldScan, setOldScan] = useState(-1) // index of rows scanned with the old table
  const [cracked, setCracked] = useState<Record<string, string>>({})
  const [run, setRun] = useState<Run | null>(null)
  const [slow, setSlow] = useState(false)
  const [slowGuesses, setSlowGuesses] = useState(0)
  const [salt, setSalt] = useState('x7Kq')
  const timer = useRef<number | null>(null)
  const id = useId()
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  const oldDone = oldScan >= SALTED.length - 1

  const runOldTable = () => {
    SALTED.forEach((_, i) => window.setTimeout(() => (setOldScan(i), sfx.wrong()), (reduce ? 0 : 280) * (i + 1)))
  }

  const stopRun = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setRun((r) => (r ? { ...r, running: false } : r))
  }

  const startRun = (user: string) => {
    stopRun()
    const u = SALTED.find((s) => s.name === user)!
    const isSlow = slow
    const delay = isSlow ? SLOW_MS : reduce ? 1 : 45
    let i = 0
    const tick = () => {
      const w = WORDLIST[i]
      const h = sha256Hex(u.salt + w)
      const hit = h === u.hash
      setRun({ user, i: i + 1, word: w, hash: h, running: !hit && i + 1 < WORDLIST.length, found: hit ? w : null, slow: isSlow })
      if (isSlow) setSlowGuesses((n) => n + 1)
      sfx.type()
      if (hit) {
        setCracked((c) => ({ ...c, [user]: w }))
        sfx.success()
        timer.current = null
        return
      }
      i++
      if (i < WORDLIST.length) timer.current = window.setTimeout(tick, delay)
      else timer.current = null
    }
    setRun({ user, i: 0, word: '', hash: '', running: true, found: null, slow: isSlow })
    timer.current = window.setTimeout(tick, isSlow ? SLOW_MS : 0)
  }

  useEffect(() => {
    if (stage === 'crack' && cracked.alice && !cracked.carol) celebrate()
  }, [stage, cracked.alice, cracked.carol])

  const slowEnough = slowGuesses >= SLOW_GOAL

  const nib: { mood: Mood; text: React.ReactNode } = (() => {
    if (stage === 'old')
      return oldDone
        ? {
            mood: 'surprised',
            text: (
              <>
                Every row: <strong>no match</strong>! And look: alice and carol <em>both</em> still use "sunshine", but their hashes are
                now completely different.
              </>
            ),
          }
        : { mood: 'thinking', text: <>HashCorp added a random <strong>salt</strong> to every user. Let's try our trusty old lookup table anyway…</> }
    if (stage === 'crack')
      return cracked.carol
        ? { mood: 'happy', text: <>Carol cracked too, but only by redoing ALL the work with her salt. Salt forces separate work for every single user.</> }
        : cracked.alice
          ? {
              mood: 'celebrating',
              text: (
                <>
                  Alice cracked! Now carol… her salt is different, so alice's work is useless. We have to <strong>start over</strong>.
                </>
              ),
            }
          : { mood: 'thinking', text: <>The salt isn't secret: it's stored right next to the hash. So hash salt + every word, one user at a time.</> }
    if (stage === 'slow')
      return slowEnough
        ? { mood: 'happy', text: <>Feel that? Each guess now costs real time. That's the whole point of bcrypt and Argon2.</> }
        : { mood: 'thinking', text: <>Final patch: a <strong>slow hash</strong>. Flip it on and run a few guesses. Feel the slowness.</> }
    return { mood: 'celebrating', text: <>HashCorp finally did it right. Salt + slow hash + strong passwords.</> }
  })()

  return (
    <LevelShell
      levelId={5}
      onComplete={onComplete}
      hints={
        stage === 'old'
          ? ['Click "Use my old lookup table".', 'The table hashed plain words, but the site now hashes salt + word.', 'Every hash changed, so nothing matches.']
          : stage === 'crack'
            ? ["The salt is printed right there. It isn't secret.", 'Hash salt + each word in the wordlist.', 'Press "Run wordlist with this salt" on alice\'s row.']
            : ['Turn on the slow hash toggle.', 'Run the wordlist on any user.', `Watch at least ${SLOW_GOAL} slow guesses.`]
      }
      machine={
        <HashMachine
          skin={SKINS[5]}
          hashFn={(s) => sha256Hex(salt + s)}
          rehashKey={salt}
          longOutput
          placeholder="password guess…"
          top={
            <div className="mb-2">
              <label htmlFor={`${id}-salt`} className="text-xs font-semibold">
                🧂 Salt (prepended)
              </label>
              <input id={`${id}-salt`} className="input py-1.5" value={salt} onChange={(e) => setSalt(e.target.value)} autoComplete="off" spellCheck={false} />
            </div>
          }
          below={(input) => <p className="text-xs font-mono text-center text-ink/60 break-all">SHA-256("{salt}" + "{input}")</p>}
        />
      }
    >
      <Story mood={nib.mood}>{nib.text}</Story>

      <ChallengeCard
        type="crack"
        done={!!cracked.alice}
        title={stage === 'old' ? <>The salted database</> : <>Crack alice anyway.</>}
      >
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-sm border-separate border-spacing-y-1.5">
            <caption className="sr-only">Salted user table</caption>
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/60">
                <th className="px-2">User</th>
                <th className="px-2">Salt</th>
                <th className="px-2">Hash (first 12)</th>
                <th className="px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {SALTED.map((u, i) => {
                const pair = (u.name === 'alice' || u.name === 'carol') && oldDone
                const scanned = i <= oldScan
                const oldMatch = scanned && OLD_TABLE.has(u.hash)
                const pw = cracked[u.name]
                const isRunning = run?.user === u.name && run.running
                return (
                  <tr key={u.name} className={pw ? 'bg-mint-100' : pair ? 'bg-butter-200' : 'bg-white'}>
                    <td className="px-2 py-2 rounded-l-xl font-semibold">{u.name}</td>
                    <td className="px-2 py-2 font-mono text-lav-700">{u.salt}</td>
                    <td className={`px-2 py-2 font-mono ${pair ? 'text-peach-600 font-bold' : ''}`}>{u.hash.slice(0, 12)}…</td>
                    <td className="px-2 py-2 rounded-r-xl">
                      {pw ? (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="chip bg-mint-600 text-white">
                          CRACKED: <span className="font-mono">{pw}</span>
                        </motion.span>
                      ) : stage !== 'old' && u.name !== 'eve' && (u.name === 'alice' || cracked.alice || stage === 'slow') ? (
                        <button
                          type="button"
                          className="btn-soft btn-sm whitespace-nowrap"
                          disabled={isRunning || (run?.running ?? false)}
                          onClick={() => startRun(u.name)}
                        >
                          {isRunning ? (
                            'Running…'
                          ) : (
                            <>
                              ▶ Run wordlist<span className="hidden sm:inline"> with this salt</span>
                            </>
                          )}
                        </button>
                      ) : stage !== 'old' && u.name === 'eve' ? (
                        <button type="button" className="btn-soft btn-sm" disabled={run?.running ?? false} onClick={() => startRun('eve')}>
                          ▶ Try eve
                        </button>
                      ) : scanned ? (
                        <motion.span initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} className="chip bg-peach-200 text-peach-800">
                          {oldMatch ? 'match?!' : '✗ no match'}
                        </motion.span>
                      ) : (
                        <span className="text-xs text-ink/40">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {pairNote(oldDone)}

        {/* run display */}
        <AnimatePresence>
          {run && stage !== 'old' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 rounded-2xl border-2 p-3 ${run.slow ? 'bg-peach-100 border-peach-300' : 'bg-lav-50 border-lav-200'}`}
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <div className="font-semibold">
                  Cracking <span className="font-mono">{run.user}</span> with salt{' '}
                  <span className="font-mono text-lav-700">{SALTED.find((s) => s.name === run.user)!.salt}</span>
                  {run.slow && <span className="chip bg-peach-600 text-white ml-2">🐢 slow hash</span>}
                </div>
                <div className="chip bg-white border-2 border-lav-200 text-base">
                  Guesses: <strong className="font-mono">{run.i}</strong>/{WORDLIST.length}
                </div>
              </div>
              {run.word && (
                <div className="mt-2 font-mono text-xs break-all">
                  SHA-256("{SALTED.find((s) => s.name === run.user)!.salt}" + "{run.word}") → {run.hash.slice(0, 24)}…
                </div>
              )}
              <div className="mt-2 h-2 rounded-full bg-white overflow-hidden">
                <motion.div className="h-full bg-lav-500" animate={{ width: `${(run.i / WORDLIST.length) * 100}%` }} transition={{ duration: 0.1 }} />
              </div>
              {run.found ? (
                <p className="mt-2 font-semibold text-mint-800">🎯 Found it: "{run.found}" after {run.i} guesses.</p>
              ) : !run.running && run.i >= WORDLIST.length ? (
                <p className="mt-2 font-semibold text-lav-900">Whole wordlist tried, no match. {run.user === 'eve' ? 'Nice, Eve. 🛡️' : ''}</p>
              ) : run.running ? (
                <button type="button" className="btn-soft btn-sm mt-2" onClick={stopRun}>
                  ■ Stop
                </button>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-3">
          {stage === 'old' &&
            (oldDone ? (
              <button type="button" className="btn-primary" onClick={() => setStage('crack')}>
                So… is salt unbeatable? ▶
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={runOldTable} disabled={oldScan >= 0}>
                📒 Use my old lookup table
              </button>
            ))}
          {stage === 'crack' && cracked.alice && (
            <div className="space-y-2">
              <Done>
                Salt didn't make cracking impossible. It <strong>killed precomputed tables</strong> and forces separate work for every single user.
              </Done>
              <button type="button" className="btn-primary" onClick={() => (stopRun(), setStage('slow'))}>
                Install the final patch ▶
              </button>
            </div>
          )}
        </div>
      </ChallengeCard>

      {(stage === 'slow' || stage === 'done') && (
        <ChallengeCard type="crack" done={slowEnough} title={<>Final patch: slow hashing</>}>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-peach-100 px-4 py-3 cursor-pointer">
            <span className="font-semibold">🐢 Slow hash (like bcrypt / Argon2)</span>
            <span className="relative inline-flex">
              <input
                type="checkbox"
                role="switch"
                className="peer sr-only"
                checked={slow}
                onChange={(e) => (stopRun(), setSlow(e.target.checked))}
              />
              <span className="h-7 w-12 rounded-full bg-white border-2 border-peach-300 peer-checked:bg-peach-600 transition peer-focus-visible:ring-4 peer-focus-visible:ring-lav-300" />
              <span className="absolute top-1 left-1 h-5 w-5 rounded-full bg-peach-600 peer-checked:bg-white peer-checked:translate-x-5 transition" />
            </span>
          </label>
          <p className="text-sm text-ink/70 mt-2">
            Simulated: each guess takes {SLOW_MS / 1000} s. With it on, press "Run wordlist" on any user above (dave or bob are quick to find).
          </p>

          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-lav-50 border-2 border-lav-200 p-3">
              <div className="font-semibold">⚡ SHA-256</div>
              <div className="text-sm">Billions of guesses/second on a GPU.</div>
              <div className="mt-1 text-xs text-ink/60">1,000,000-word list at 1 billion guesses/s:</div>
              <div className="font-display text-2xl font-bold text-lav-700">{fmtDuration(1_000_000 / 1e9)}</div>
            </div>
            <div className="rounded-2xl bg-peach-100 border-2 border-peach-300 p-3">
              <div className="font-semibold">🐢 Slow hash</div>
              <div className="text-sm">A handful of guesses per second.</div>
              <div className="mt-1 text-xs text-ink/60">Same list at {1000 / SLOW_MS} guesses/s (our simulation):</div>
              <div className="font-display text-2xl font-bold text-peach-800">{fmtDuration(1_000_000 / (1000 / SLOW_MS))}</div>
            </div>
          </div>
          <p className="text-xs text-ink/60 mt-1">…and that's per user, because every user has their own salt.</p>

          <div className="mt-3 flex items-center gap-2 flex-wrap" aria-live="polite">
            <span className="chip bg-white border-2 border-peach-300 text-base">
              Slow guesses felt: <strong className="font-mono ml-1"><CountUp value={slowGuesses} duration={0.2} /></strong>/{SLOW_GOAL}
            </span>
            {slowEnough && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopRun()
                  celebrate()
                  setStage('done')
                  onComplete()
                }}
              >
                Finish HashCorp ▶
              </button>
            )}
          </div>
        </ChallengeCard>
      )}
    </LevelShell>
  )
}

function pairNote(show: boolean) {
  if (!show) return null
  const a = SALTED.find((s) => s.name === 'alice')!
  const c = SALTED.find((s) => s.name === 'carol')!
  const old = LEAK.find((s) => s.name === 'alice')!
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 rounded-xl bg-butter-100 border-2 border-butter-300 p-3 text-xs font-mono space-y-0.5 overflow-x-auto">
      <div>last level: alice = carol = {old.hash.slice(0, 12)}…</div>
      <div>
        now: alice ("{a.salt}"+sunshine) = <strong>{a.hash.slice(0, 12)}…</strong>
      </div>
      <div>
        now: carol ("{c.salt}"+sunshine) = <strong>{c.hash.slice(0, 12)}…</strong>
      </div>
      <div className="font-body text-sm font-semibold text-peach-800 pt-1">Same password, completely different hashes.</div>
    </motion.div>
  )
}
