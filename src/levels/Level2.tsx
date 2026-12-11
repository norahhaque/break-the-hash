import { AnimatePresence, motion } from 'framer-motion'
import { useId, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { AnswerForm, Done, celebrate, useShake } from '../components/ui'
import { clean, letters, mod, modInverse, solveLast, weightedMod29 } from '../lib/hashes'
import { SKINS, type ChallengeType } from '../lib/levels'
import { emptyLetters, sameWord } from './common'
import { sfx } from '../lib/sound'

type Stage = 'intro' | 'a' | 'b' | 'c' | 'done'
const ALPHA = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

const HINTS: Record<Stage, string[]> = {
  intro: ['Type LISTEN into the machine, then SILENT.', 'Position now matters: the anagram trick gives different hashes.', 'Then press "Start the challenges".'],
  a: [
    'Write the equation with x as the missing letter.',
    '"Dividing by 3" mod 29 means multiplying by the number that makes 3·? ≡ 1.',
    '3 × 10 = 30 ≡ 1. So x ≡ 10 · 2.',
  ],
  b: [
    'Pick ANY first letters you like. Only the last one needs solving.',
    'Put your first letters in the Equation Helper with target 13.',
    'Try AB_: 1 + 4 + 3x ≡ 13 → 3x ≡ 8 → x ≡ 80 ≡ 22 → V. So ABV.',
  ],
  c: [
    'Change C to D. The total goes up by 1.',
    'Fix it with the last letter: you need 3·(change) ≡ −1, so change ≡ −10.',
    'T − 10 = J. Try DAJ.',
  ],
  done: ['You did it!', 'Linear hashes can be solved.', 'On to the next patch.'],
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
      <h2 className="text-xl font-semibold mb-3">🧰 Mod 29 Toolkit</h2>
      <div className="grid md:grid-cols-2 gap-4">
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
                    {sol.x} isn't a letter (letters are 1–26). Change the earlier letters and try again.
                  </p>
                )}
              </>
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
                sfx.click()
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
              sfx.click()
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
              setMsg('Pick a letter first!')
              shake()
              return
            }
            const h = weightedMod29('CA' + x)
            if (h === 7) {
              sfx.success()
              onSolved()
            } else {
              setMsg(`CA${x} hashes to ${h}, not 7. Try the equation helper!`)
              shake()
              onWrong()
            }
          }}
        >
          Submit CA{x ?? '_'}
        </button>
        <p aria-live="polite" className="text-sm font-semibold text-peach-800">
          {msg && '🙈 ' + msg}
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
  const introDone = seen.LISTEN !== undefined && seen.SILENT !== undefined
  const order: Stage[] = ['intro', 'a', 'b', 'c', 'done']
  const past = (s: Stage) => order.indexOf(stage) > order.indexOf(s)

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

  const types: ChallengeType[] = stage === 'c' ? ['forge'] : stage === 'done' ? ['crack', 'forge'] : ['crack']

  return (
    <LevelShell
      levelId={2}
      onComplete={onComplete}
      types={types}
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
            New patch: each letter is multiplied by its position, then everything is taken <strong>mod 29</strong>. Type{' '}
            <strong>LISTEN</strong> and <strong>SILENT</strong> into the machine. Does our anagram trick still work?
          </>
        )}
        {stage === 'intro' && introDone && (
          <>
            LISTEN → <strong>{seen.LISTEN}</strong>, SILENT → <strong>{seen.SILENT}</strong>. The anagram trick is dead. The patch
            worked… for now. But it's just multiply-and-add. That's <em>algebra</em>.
          </>
        )}
        {(stage === 'a' || stage === 'b' || stage === 'c') && <>Every letter is a number, so the hash is an equation. Let's solve it!</>}
        {stage === 'done' && <>Cracked twice and forged once, all with algebra. Linear hashes don't stand a chance.</>}
      </Story>

      {stage === 'intro' && (
        <div className="card">
          <ul className="space-y-1 mb-3">
            {['LISTEN', 'SILENT'].map((w) => (
              <li key={w} className="flex items-center gap-2 font-mono">
                <span aria-hidden>{seen[w] !== undefined ? '✅' : '⬜'}</span> {w}
                {seen[w] !== undefined && <span className="text-mint-800 font-bold">→ {seen[w]}</span>}
              </li>
            ))}
          </ul>
          <button type="button" className={introDone ? 'btn-primary' : 'btn-soft'} onClick={() => goto('a')}>
            {introDone ? 'Start the challenges ▶' : 'Skip ahead ▶'}
          </button>
        </div>
      )}

      {stage !== 'intro' && (
        <>
          <ChallengeCard type="crack" done={past('a')} title={<>2a · Vault hash is <span className="font-mono">7</span>. Intel: the password has 3 letters and starts with CA.</>}>
            {stage === 'a' ? (
              <PickLast onSolved={() => goto('b')} onWrong={() => setNudge(true)} />
            ) : (
              <Done>✅ CAT: 1·3 + 2·1 + 3·20 = 65 ≡ 7. Cracked with algebra!</Done>
            )}
          </ChallengeCard>

          <AnimatePresence>
            {past('a') && (
              <ChallengeCard key="b" type="crack" done={past('b')} title={<>2b · Hash is <span className="font-mono">13</span>. No intel.</>}>
                {stage === 'b' ? (
                  <>
                    <p className="text-sm text-ink/70 mb-2">Any input works. Choose some first letters, then solve for the last one.</p>
                    <AnswerForm
                      label="Any word with hash 13"
                      placeholder="e.g. AB?"
                      check={([v]) => {
                        const e = emptyLetters(v)
                        if (e) return e
                        const h = weightedMod29(v)
                        return h === 13 ? { ok: true } : { ok: false, msg: `That hashes to ${h}, not 13.` }
                      }}
                      onWrong={() => setNudge(true)}
                      onCorrect={() => setTimeout(() => goto('c'), 700)}
                    />
                  </>
                ) : (
                  <Done>✅ Hash 13 cracked with no intel at all.</Done>
                )}
              </ChallengeCard>
            )}
            {past('b') && (
              <ChallengeCard
                key="c"
                type="forge"
                done={past('c')}
                title={
                  <>
                    2c · Only <span className="font-mono">CAT</span> is approved. Submit a <em>different</em> word with the same hash.
                  </>
                }
              >
                {stage === 'c' ? (
                  <AnswerForm
                    label="Your forged word"
                    placeholder="Not CAT…"
                    check={([v]) => {
                      const e = emptyLetters(v)
                      if (e) return e
                      if (clean(v) === 'CAT') return sameWord()
                      const h = weightedMod29(v)
                      return h === 7 ? { ok: true } : { ok: false, msg: `That hashes to ${h}, not 7.` }
                    }}
                    onWrong={() => setNudge(true)}
                    onCorrect={() => {
                      celebrate()
                      goto('done')
                    }}
                  />
                ) : (
                  <Done>✅ Forged! Same hash as CAT.</Done>
                )}
              </ChallengeCard>
            )}
          </AnimatePresence>

          {stage === 'done' ? (
            <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
              Continue ▶
            </button>
          ) : (
            <Toolkit prefix={prefix} setPrefix={setPrefix} target={target} setTarget={setTarget} />
          )}
        </>
      )}
    </LevelShell>
  )
}

