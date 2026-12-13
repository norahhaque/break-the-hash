import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { Done, celebrate } from '../components/ui'
import type { Mood } from '../components/Nibble'
import { sha256Hex } from '../lib/hashes'
import { LEAK, SALTED, WORDLIST } from './data'

type Stage = 'old' | 'alice' | 'slow'
const OLD_TABLE = new Map(WORDLIST.map((w) => [sha256Hex(w), w]))
const SLOW_MS = 500
const SLOW_USER = 'dave'

function fmtDuration(sec: number): string {
  if (sec < 1) {
    const ms = sec * 1000
    return `${ms.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${ms === 1 ? 'millisecond' : 'milliseconds'}`
  }
  if (sec < 120) return `${Math.round(sec)} seconds`
  if (sec < 7200) return `${Math.round(sec / 60)} minutes`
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

const saltOf = (user: string) => SALTED.find((s) => s.name === user)!.salt

export default function Level5({ onComplete }: LevelProps) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState<Stage>('old')
  const [oldScan, setOldScan] = useState(-1) // index of rows scanned with the old table
  const [cracked, setCracked] = useState<Record<string, string>>({})
  const [run, setRun] = useState<Run | null>(null)
  const timer = useRef<number | null>(null)
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  const oldDone = oldScan >= SALTED.length - 1

  const runOldTable = () => {
    SALTED.forEach((_, i) => window.setTimeout(() => setOldScan(i), (reduce ? 0 : 280) * (i + 1)))
  }

  const stopRun = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setRun((r) => (r ? { ...r, running: false } : r))
  }

  const startRun = (user: string, isSlow: boolean) => {
    stopRun()
    const u = SALTED.find((s) => s.name === user)!
    const delay = isSlow ? SLOW_MS : reduce ? 1 : 80
    let i = 0
    const tick = () => {
      const w = WORDLIST[i]
      const h = sha256Hex(u.salt + w)
      const hit = h === u.hash
      setRun({ user, i: i + 1, word: w, hash: h, running: !hit && i + 1 < WORDLIST.length, found: hit ? w : null, slow: isSlow })
      if (hit) {
        setCracked((c) => ({ ...c, [user]: w }))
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
    if (stage === 'alice' && cracked.alice) celebrate()
  }, [stage, cracked.alice])

  const slowDone = stage === 'slow' && !!run?.slow && run.found !== null

  const nib: { mood: Mood; text: React.ReactNode } = (() => {
    if (stage === 'old')
      return oldDone
        ? {
            mood: 'surprised',
            text: (
              <>
                Not a single match! Our old table has the hash of plain "sunshine", but the site now hashes alice's password as
                "x7Kqsunshine", which gives a completely different hash, so nothing in our table lines up anymore.
              </>
            ),
          }
        : {
            mood: 'thinking',
            text: (
              <>
                HashCorp read about what we did and added a salt, which is a short random string they stick onto the front of
                each password before hashing it, and every user gets a different one. So alice's salt is x7Kq, and instead of
                hashing "sunshine" the site now hashes "x7Kqsunshine". Let's see if our old lookup table still works.
              </>
            ),
          }
    if (stage === 'alice')
      return cracked.alice
        ? {
            mood: 'celebrating',
            text: <>Alice is cracked, so salt clearly doesn't stop guessing, it just means we have to do the guessing all over again for every user!</>,
          }
        : {
            mood: 'thinking',
            text: (
              <>
                Here's the thing though, the salt isn't a secret, it's sitting right there in the table. So we can do last level's
                trick again, we just stick alice's salt, x7Kq, onto the front of every common password before hashing it, and check
                whether any of them match her stolen hash.
              </>
            ),
          }
    return slowDone
      ? {
          mood: 'happy',
          text: <>See how long each guess took? That slowness is the whole point, and it adds up to days once the list gets big.</>,
        }
      : {
          mood: 'thinking',
          text: (
            <>
              For the last patch HashCorp switched to a slow hash, which means actually computing each hash takes way longer than
              SHA-256 does. You'd never notice the wait when you log in once, but an attacker has to sit through it for every single
              guess, so let's see what that does to our attack.
            </>
          ),
        }
  })()

  const runPanel = run && <RunPanel run={run} />

  return (
    <LevelShell
      levelId={5}
      onComplete={onComplete}
      hints={
        stage === 'old'
          ? [
              'Click "Try the old lookup table" and watch what happens to each row.',
              'The old table hashed plain passwords, but the site now hashes the salt plus the password, so every hash is different.',
              "Once you've seen that nothing matches, move on to the next step.",
            ]
          : stage === 'alice'
            ? [
                "Alice's salt is right there in the table, it isn't hidden.",
                'If we stick x7Kq onto the front of every common password and hash each one, one of them might match her stolen hash.',
                "Click the button and watch each guess get compared to alice's stolen hash.",
              ]
            : [
                `Click the button to run the same attack on ${SLOW_USER}, but with the slow hash.`,
                'Watch how long each guess takes compared to before.',
                'Then look at the comparison underneath to see what that means for a real attacker.',
              ]
      }
    >
      <Story mood={nib.mood}>{nib.text}</Story>

      {stage !== 'slow' && (
        <ChallengeCard
          type="preimage"
          title={
            stage === 'old' ? (
              <>Here's the new salted database, does our old lookup table still crack anyone?</>
            ) : (
              <>Can you still crack alice, even though her password is salted?</>
            )
          }
        >
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm border-separate border-spacing-y-1.5">
              <caption className="sr-only">Salted user table</caption>
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/60">
                  <th className="px-2">User</th>
                  <th className="px-2">Salt</th>
                  <th className="px-2">Stolen hash</th>
                  <th className="px-2" />
                </tr>
              </thead>
              <tbody>
                {SALTED.map((u, i) => {
                  const pair = (u.name === 'alice' || u.name === 'carol') && oldDone && stage === 'old'
                  const scanned = i <= oldScan
                  const pw = cracked[u.name]
                  return (
                    <tr key={u.name} className={pw ? 'bg-mint-100' : pair ? 'bg-butter-200' : u.name === 'alice' && stage === 'alice' ? 'bg-lav-100' : 'bg-white'}>
                      <td className="px-2 py-2 rounded-l-xl font-semibold">{u.name}</td>
                      <td className="px-2 py-2 font-mono text-lav-700">{u.salt}</td>
                      <td className={`px-2 py-2 font-mono ${pair ? 'text-peach-600 font-bold' : ''}`}>{u.hash.slice(0, 12)}…</td>
                      <td className="px-2 py-2 rounded-r-xl text-xs">
                        {pw ? (
                          <span className="font-semibold text-mint-800">
                            password: <span className="font-mono">{pw}</span>
                          </span>
                        ) : stage === 'old' && scanned ? (
                          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-semibold text-peach-800">
                            {OLD_TABLE.has(u.hash) ? 'match' : 'no match'}
                          </motion.span>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {stage === 'old' && oldDone && <PairNote />}

          <div className="mt-3 space-y-3">
            {stage === 'old' &&
              (oldDone ? (
                <button type="button" className="btn-primary" onClick={() => setStage('alice')}>
                  So is salt unbeatable?
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={runOldTable} disabled={oldScan >= 0}>
                  Try the old lookup table
                </button>
              ))}

            {stage === 'alice' && (
              <>
                {!cracked.alice && (
                  <button type="button" className="btn-primary" disabled={run?.running ?? false} onClick={() => startRun('alice', false)}>
                    Guess alice's password using her salt
                  </button>
                )}
                {runPanel}
                {cracked.alice && (
                  <>
                    <Done>
                      We cracked alice, but only alice. Carol uses the exact same password, but her salt is Pz2m, so her hash is
                      the hash of "Pz2msunshine", and none of the 50 hashes we just made will ever match it. To crack carol we'd
                      have to hash all 50 passwords again with her salt, and the same goes for bob, dave and everyone else, a whole
                      new run for every single user.
                    </Done>
                    <button type="button" className="btn-primary" onClick={() => (stopRun(), setRun(null), setStage('slow'))}>
                      Install the final patch
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </ChallengeCard>
      )}

      {stage === 'slow' && (
        <ChallengeCard type="preimage" title={<>What happens to the same attack when every guess is slow?</>}>
          <p className="text-[15px] text-ink/80 mb-3">
            Real slow hashes like bcrypt and Argon2 are designed this way on purpose, here we're pretending each guess takes{' '}
            {SLOW_MS / 1000} seconds, which is exaggerated, but it lets you feel the difference.
          </p>
          <div className="space-y-3">
            {!slowDone && (
              <button type="button" className="btn-primary" disabled={run?.running ?? false} onClick={() => startRun(SLOW_USER, true)}>
                {run?.running ? 'Guessing slowly…' : `Try every common password on ${SLOW_USER}, with the slow hash`}
              </button>
            )}
            {runPanel}
          </div>

          {slowDone && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-ink/60">A list of a million passwords with SHA-256</div>
                  <div className="font-display text-3xl font-bold text-lav-700">{fmtDuration(1_000_000 / 1e9)}</div>
                  <div className="text-xs text-ink/60">at a billion guesses a second on a graphics card</div>
                </div>
                <div>
                  <div className="text-sm text-ink/60">The same list with our slow hash</div>
                  <div className="font-display text-3xl font-bold text-peach-800">{fmtDuration(1_000_000 / (1000 / SLOW_MS))}</div>
                  <div className="text-xs text-ink/60">at {1000 / SLOW_MS} guesses a second</div>
                </div>
              </div>
              <p className="text-[15px] text-ink/80">
                And that's for one user, since every user has their own salt, the attacker has to pay that cost all over again for
                each person in the database!
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopRun()
                  celebrate()
                  onComplete()
                }}
              >
                Finish HashCorp
              </button>
            </motion.div>
          )}
        </ChallengeCard>
      )}
    </LevelShell>
  )
}

function PairNote() {
  const a = SALTED.find((s) => s.name === 'alice')!
  const c = SALTED.find((s) => s.name === 'carol')!
  const old = LEAK.find((s) => s.name === 'alice')!
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 border-l-4 border-butter-300 pl-3 space-y-2">
      <p className="text-[15px] text-ink/85">
        Alice and carol still both use "sunshine", but now that each of them has a different salt, their hashes come out
        completely different, so you can't even tell they share a password anymore.
      </p>
      <div className="text-xs font-mono space-y-0.5 overflow-x-auto text-ink/70">
        <div>last level, alice and carol: {old.hash.slice(0, 12)}…</div>
        <div>
          now, alice ("{a.salt}" + sunshine): <strong>{a.hash.slice(0, 12)}…</strong>
        </div>
        <div>
          now, carol ("{c.salt}" + sunshine): <strong>{c.hash.slice(0, 12)}…</strong>
        </div>
      </div>
    </motion.div>
  )
}

function RunPanel({ run }: { run: Run }) {
  const salt = saltOf(run.user)
  const target = SALTED.find((s) => s.name === run.user)!.hash
  const match = run.found !== null
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 p-3 ${run.slow ? 'bg-peach-100 border-peach-300' : 'bg-lav-50 border-lav-200'}`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center gap-2 justify-between text-sm">
        <div className="font-semibold">Guessing {run.user}'s password</div>
        <div className="text-ink/70">
          <strong className="font-mono">{run.i}</strong> of {WORDLIST.length} common passwords tried
        </div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-white overflow-hidden">
        <motion.div className="h-full bg-lav-500" animate={{ width: `${(run.i / WORDLIST.length) * 100}%` }} transition={{ duration: 0.1 }} />
      </div>

      <div className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm items-baseline">
        <span className="text-ink/60">{run.user}'s stolen hash</span>
        <span className="font-mono break-all">{target.slice(0, 16)}…</span>
        <span className="text-ink/60">
          Our guess{run.word && <>, <span className="font-mono text-ink">{salt}</span> + <span className="font-mono text-ink">{run.word}</span></>}
        </span>
        <span className={`font-mono break-all ${match ? 'text-mint-800 font-bold' : ''}`}>{run.hash ? `${run.hash.slice(0, 16)}…` : '…'}</span>
      </div>

      {match ? (
        <p className="mt-3 font-semibold text-mint-800">
          Those two hashes match, so {run.user}'s password is "{run.found}"! It took {run.i} guesses
          {run.slow ? `, which is about ${((run.i * SLOW_MS) / 1000).toFixed(1)} seconds of waiting.` : '.'}
        </p>
      ) : run.word ? (
        <p className="mt-3 text-sm text-ink/60">Those don't match, so that's not it, on to the next one.</p>
      ) : null}
    </motion.div>
  )
}
