import { motion } from 'framer-motion'
import { useId, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { AnswerForm, Done, celebrate, useShake } from '../components/ui'
import { clean, letters, mod, modInverse, solveLast, weightedMod29 } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { emptyLetters, sameWord } from './common'

type Stage = 'intro' | 'a' | 'b' | 'c' | 'done'
const ALPHA = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

const HINTS: Record<Stage, string[]> = {
  intro: [
    'Type LISTEN into the machine and then SILENT, and compare the two hashes you get.',
    'Since each letter now gets multiplied by its position, rearranging the letters changes the hash.',
    'Once you have seen both, hit "Start the puzzles" to keep going.',
  ],
  a: [
    'Write the hash out as an equation, with x standing in for the missing letter.',
    "You can't really divide in mod 29, so instead you multiply by the number that turns 3 into 1, which is called its inverse.",
    'Since 3 × 10 = 30, which is one more than 29, the inverse of 3 is 10, so x is 10 × 2.',
  ],
  b: [
    'You get to pick the first letters yourself, so choose anything and only the last letter needs solving.',
    'Put your first letters into the equation helper with 13 as the target and it will set up the equation for you.',
    'If you start with AB you get 1 + 4 + 3x ≡ 13, so 3x ≡ 8, and multiplying by 10 gives x ≡ 80 ≡ 22, which is V.',
  ],
  c: [
    'Try changing the C in CAT to a D, which pushes the total up by 1.',
    'Now change the last letter to cancel that out, you need 3 times the change to equal −1 in mod 29, which makes the change −10.',
    'T minus 10 is J, so try DAJ.',
  ],
  done: ['You solved all three.', 'This hash only multiplies and adds, so algebra breaks it.', 'Hit Continue to see what HashCorp tries next.'],
}

function Eq({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-sm bg-mint-100 rounded-xl px-3 py-2 overflow-x-auto whitespace-nowrap">{children}</div>
}

/* ---------- Toolkit ---------- */
function Toolkit({ prefix, setPrefix, target, setTarget }: { prefix: string; setPrefix: (s: string) => void; target: number; setTarget: (n: number) => void }) {
  const [a, setA] = useState(3)
  const inv = modInverse(a, 29)
  const id = useId()
  const p = clean(prefix)
  const sol = solveLast(p, target)
  const vals = letters(p)
  const [pick, setPick] = useState<string | null>(null)
  const [reveal, setReveal] = useState(false)
  const solveKey = `${p}|${target}`
  const [lastKey, setLastKey] = useState(solveKey)
  if (lastKey !== solveKey) {
    setLastKey(solveKey)
    setReveal(false)
  }

  return (
    <section className="card border-mint-300" aria-label="Mod 29 Toolkit">
      <h2 className="text-xl font-semibold mb-3">Mod 29 Toolkit</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {/* equation helper */}
        <div className="rounded-2xl bg-white border-2 border-mint-200 p-3">
          <h3 className="font-semibold">Equation helper</h3>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label htmlFor={`${id}-p`} className="text-xs font-semibold">
                Letters before x
              </label>
              <input id={`${id}-p`} className="input py-1" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="e.g. CA" />
            </div>
            <div>
              <label htmlFor={`${id}-t`} className="text-xs font-semibold">
                Target
              </label>
              <input
                id={`${id}-t`}
                type="number"
                min={0}
                max={28}
                className="input w-20 py-1"
                value={target}
                onChange={(e) => setTarget(mod(Number(e.target.value) || 0, 29))}
              />
            </div>
          </div>
          <div className="mt-2 space-y-1" aria-live="polite">
            <Eq>
              {vals.length ? vals.map((v, i) => `${i + 1}·${v}`).join(' + ') : '0'} + {sol.weight}·x ≡ {target}
            </Eq>
            <Eq>
              {sol.known} + {sol.weight}x ≡ {target} → {sol.weight}x ≡ {sol.rhs}
            </Eq>
            {!reveal ? (
              <button type="button" className="btn-soft btn-sm" onClick={() => setReveal(true)}>
                Solve for x →
              </button>
            ) : (
              <>
            <Eq>
                  x ≡ {sol.rhs}·{sol.weight}⁻¹ = {sol.rhs}·{sol.inverse} ≡ <strong>{sol.x}</strong> {sol.letter && <>→ <strong>{sol.letter}</strong></>}
                </Eq>
                {sol.letter ? (
                  <p className="text-sm text-mint-800 font-semibold">
                    Try <span className="font-mono">{p + sol.letter}</span>
                  </p>
                ) : (
                  <p className="text-sm text-peach-800 font-semibold">
                    {sol.x} isn't a letter, since letters only go from 1 to 26, so change the earlier letters and try again.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        {/* inverse finder */}
        <div className="rounded-2xl bg-white border-2 border-mint-200 p-3">
          <h3 className="font-semibold">Inverse finder</h3>
          <label htmlFor={`${id}-a`} className="text-sm">
            a =
          </label>{' '}
          <input
            id={`${id}-a`}
            type="number"
            min={1}
            max={28}
            className="input w-24 inline-block py-1"
            value={a}
            onChange={(e) => setA(Math.max(0, Math.min(28, Number(e.target.value) || 0)))}
          />
          <div className="mt-2 font-mono text-sm space-y-0.5">
            {inv.steps.map((s, i) => (
              <div key={i}>
                {s.a} = {s.q}·{s.b} + {s.r}
              </div>
            ))}
          </div>
          <div className="mt-2" aria-live="polite">
            {inv.inverse !== null ? (
              <Eq>
                {a}⁻¹ ≡ <strong>{inv.inverse}</strong> &nbsp;(check: {a}·{inv.inverse} = {a * inv.inverse} ≡ {mod(a * inv.inverse, 29)})
              </Eq>
            ) : (
              <p className="text-sm text-peach-800">No inverse: gcd({a}, 29) = {inv.gcd}.</p>
            )}
          </div>
        </div>

      </div>

      {/* letter strip */}
      <div className="mt-3">
        <h3 className="font-semibold text-sm mb-1">Letter ↔ number (click to add to the helper)</h3>
        <div className="flex flex-wrap gap-1">
          {ALPHA.map((ch, i) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                setPrefix(prefix + ch)
                setPick(ch)
              }}
              className={`w-9 rounded-lg border-2 py-0.5 text-center leading-tight transition ${
                pick === ch ? 'bg-mint-200 border-mint-600' : 'bg-white border-mint-200 hover:bg-mint-100'
              }`}
              aria-label={`${ch} equals ${i + 1}`}
            >
              <div className="font-bold text-sm">{ch}</div>
              <div className="text-[10px] font-mono text-ink/70">{i + 1}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 2a letter picker ---------- */
function PickLast({ onSolved, onWrong }: { onSolved: () => void; onWrong: () => void }) {
  const [x, setX] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const { controls, shake } = useShake()
  return (
    <div>
      <motion.div animate={controls} className="flex justify-center gap-2 mb-3 rounded-2xl">
        {['C', 'A', x ?? '_'].map((ch, i) => (
          <motion.span
            key={i + ch}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            className={`grid place-items-center h-16 w-14 rounded-2xl border-[3px] font-display text-3xl font-bold ${
              i === 2 ? 'border-dashed border-mint-600 bg-mint-100' : 'border-mint-600/40 bg-white'
            }`}
          >
            {ch}
          </motion.span>
        ))}
      </motion.div>
      <div role="radiogroup" aria-label="Pick the last letter" className="flex flex-wrap gap-1 justify-center">
        {ALPHA.map((ch) => (
          <button
            key={ch}
            type="button"
            role="radio"
            aria-checked={x === ch}
            onClick={() => {
              setX(ch)
              setMsg(null)
            }}
            className={`h-9 w-9 rounded-lg border-2 font-bold ${x === ch ? 'bg-mint-600 text-white border-mint-800' : 'bg-white border-mint-200 hover:bg-mint-100'}`}
          >
            {ch}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 flex-wrap">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            if (!x) {
              setMsg('Pick a letter for the blank first.')
              shake()
              return
            }
            const h = weightedMod29('CA' + x)
            if (h === 7) {
              onSolved()
            } else {
              setMsg(`CA${x} hashes to ${h} instead of 7, try writing out the equation in the helper below.`)
              shake()
              onWrong()
            }
          }}
        >
          Submit CA{x ?? '_'}
        </button>
        <p aria-live="polite" className="text-sm font-semibold text-peach-800">
          {msg}
        </p>
      </div>
    </div>
  )
}

/* ---------- Level ---------- */
export default function Level2({ onComplete }: LevelProps) {
  const [stage, setStage] = useState<Stage>('intro')
  const [seen, setSeen] = useState<Record<string, string>>({})
  const [nudge, setNudge] = useState(false)
  const [prefix, setPrefix] = useState('CA')
  const [target, setTarget] = useState(7)
  const [lastWin, setLastWin] = useState<string | null>(null)
  const introDone = seen.LISTEN !== undefined && seen.SILENT !== undefined

  const goto = (s: Stage) => {
    setStage(s)
    setNudge(false)
    if (s === 'b') {
      setPrefix('')
      setTarget(13)
    }
    if (s === 'c') {
      setPrefix('CA')
      setTarget(7)
    }
  }

  const puzzleNum = stage === 'a' ? 1 : stage === 'b' ? 2 : stage === 'c' ? 3 : 0

  return (
    <LevelShell
      levelId={2}
      onComplete={onComplete}
      nudge={nudge}
      hints={HINTS[stage]}
      machine={
        <HashMachine
          skin={SKINS[2]}
          cleaned
          hashFn={(s) => String(weightedMod29(s))}
          placeholder="Try LISTEN, then SILENT…"
          onHashed={(input, out) => setSeen((m) => (m[input] === out ? m : { ...m, [input]: out }))}
          below={(input) => {
            const v = letters(input)
            const total = v.reduce((a, x, i) => a + (i + 1) * x, 0)
            return (
              <p className="text-xs font-mono text-ink/70 text-center break-all">
                ({v.map((x, i) => `${i + 1}·${x}`).join(' + ')}) = {total} ≡ {mod(total, 29)} (mod 29)
              </p>
            )
          }}
        />
      }
    >
      <Story mood={stage === 'done' ? 'celebrating' : introDone ? 'surprised' : 'thinking'}>
        {stage === 'intro' && !introDone && (
          <>
            HashCorp patched things up, so now each letter gets multiplied by its position before everything is added
            together, and only the remainder after dividing by 29 is kept. Try typing LISTEN and SILENT into the machine,
            does our anagram trick still work?
          </>
        )}
        {stage === 'intro' && introDone && (
          <>
            LISTEN gives {seen.LISTEN} and SILENT gives {seen.SILENT}, so the anagram trick is dead and the patch actually
            worked. The thing is, this hash only multiplies and adds, which means it's really just an equation, and equations
            can be solved!
          </>
        )}
        {(stage === 'a' || stage === 'b' || stage === 'c') && (
          <>
            Every letter is just a number here, so the whole hash is one big equation, and if you know all the letters but one
            you can solve for the missing one.
          </>
        )}
        {stage === 'done' && (
          <>You cracked two hashes and found a second way past CAT, all with algebra, so this hash was never going to hold up!</>
        )}
      </Story>

      {stage === 'intro' && (
        <div className="space-y-3">
          <ul className="space-y-1">
            {['LISTEN', 'SILENT'].map((w) => (
              <li key={w} className="flex items-center gap-2 font-mono">
                <span aria-hidden className={`inline-block h-3 w-3 rounded-sm border-2 ${seen[w] !== undefined ? 'bg-mint-600 border-mint-600' : 'border-ink/30'}`} /> {w}
                {seen[w] !== undefined && <span className="text-mint-800 font-bold">→ {seen[w]}</span>}
              </li>
            ))}
          </ul>
          <button type="button" className={introDone ? 'btn-primary' : 'link-btn'} onClick={() => goto('a')}>
            {introDone ? 'Start the puzzles' : 'Skip ahead'}
          </button>
        </div>
      )}

      {stage !== 'intro' && (
        <>
          {puzzleNum > 0 && <div className="text-sm text-ink/60 -mb-2">Puzzle {puzzleNum} of 3</div>}
          {lastWin && <Done>{lastWin}</Done>}

          {stage === 'a' && (
            <ChallengeCard
              key="a"
              type="preimage"
              title={<>The vault's hash is 7 and we know the password is three letters starting with CA, can you figure out the last letter?</>}
            >
              <PickLast
                onSolved={() => {
                  setLastWin('CAT works, since 1·3 + 2·1 + 3·20 = 65, and 65 leaves a remainder of 7 when you divide by 29.')
                  goto('b')
                }}
                onWrong={() => setNudge(true)}
              />
            </ChallengeCard>
          )}

          {stage === 'b' && (
            <ChallengeCard
              key="b"
              type="preimage"
              title={<>This time the hash is 13 and there's no intel at all, so pick any letters you like for the start and solve for the last one.</>}
            >
              <AnswerForm
                label="Any word with hash 13"
                hideLabel
                placeholder="e.g. AB?"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  const h = weightedMod29(v)
                  return h === 13 ? { ok: true } : { ok: false, msg: `That one hashes to ${h} instead of 13, try solving for the last letter with the toolkit.` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={([v]) => {
                  setLastWin(`${clean(v)} hashes to 13, so you cracked it without knowing a single thing about the password.`)
                  setTimeout(() => goto('c'), 700)
                }}
              />
            </ChallengeCard>
          )}

          {stage === 'c' && (
            <ChallengeCard key="c" type="second" title={<>Only CAT is approved to get in, can you find a different word that hashes to the same thing?</>}>
              <AnswerForm
                label="A different word with the same hash as CAT"
                hideLabel
                placeholder="Not CAT…"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  if (clean(v) === 'CAT') return sameWord()
                  const h = weightedMod29(v)
                  return h === 7 ? { ok: true } : { ok: false, msg: `That one hashes to ${h} instead of 7, so it won't get past the door.` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={([v]) => {
                  setLastWin(`${clean(v)} hashes to 7 just like CAT, so you found a second way past the door.`)
                  celebrate()
                  goto('done')
                }}
              />
            </ChallengeCard>
          )}

          {stage === 'done' ? (
            <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
              Continue
            </button>
          ) : (
            <Toolkit prefix={prefix} setPrefix={setPrefix} target={target} setTarget={setTarget} />
          )}
        </>
      )}
    </LevelShell>
  )
}
