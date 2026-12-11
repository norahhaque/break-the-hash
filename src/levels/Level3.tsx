import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { AnswerForm, CountUp, Done, celebrate } from '../components/ui'
import { bitDiff, clean, hexToBits, randomWord, sha256Hex, truncHash } from '../lib/hashes'
import { SKINS, type ChallengeType } from '../lib/levels'
import { emptyLetters } from './common'
import { sfx } from '../lib/sound'

type Stage = 'intro' | 'mine' | 'twins' | 'done'

const HINTS = [
  "Changing one letter scrambles everything. Algebra won't work anymore.",
  'Use the auto button.',
  'In Twins, ANY two matches count. Why would that be faster?',
]

/* ---------------- Avalanche demo ---------------- */
function BitStrip({ bits, other, label }: { bits: string; other: string; label: string }) {
  return (
    <div>
      <div className="text-xs font-semibold mb-1">{label}</div>
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }} aria-hidden>
        {[...bits].map((b, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[2px] ${
              b !== other[i] ? (b === '1' ? 'bg-peach-600' : 'bg-peach-300') : b === '1' ? 'bg-lav-500' : 'bg-lav-100'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

function Avalanche() {
  const [a, setA] = useState('HELLO')
  const [b, setB] = useState('HELLP')
  const id = useId()
  const ha = sha256Hex(clean(a))
  const hb = sha256Hex(clean(b))
  const d = bitDiff(ha, hb)
  return (
    <section className="card" aria-label="Avalanche demo">
      <h2 className="text-xl font-semibold mb-1">🌊 Avalanche demo</h2>
      <p className="text-sm text-ink/70 mb-3">Change ONE letter and watch all 256 bits of SHA-256. Differing bits are orange.</p>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div>
          <label htmlFor={`${id}-a`} className="sr-only">
            First input
          </label>
          <input id={`${id}-a`} className="input" value={a} onChange={(e) => setA(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-b`} className="sr-only">
            Second input
          </label>
          <input id={`${id}-b`} className="input" value={b} onChange={(e) => setB(e.target.value)} />
        </div>
      </div>
      <div className="space-y-3">
        <BitStrip bits={hexToBits(ha)} other={hexToBits(hb)} label={`SHA-256(${clean(a) || '""'})`} />
        <BitStrip bits={hexToBits(hb)} other={hexToBits(ha)} label={`SHA-256(${clean(b) || '""'})`} />
      </div>
      <p className="mt-3 text-center text-lg" aria-live="polite">
        <strong className="text-peach-600">
          <CountUp value={d} duration={0.4} />
        </strong>{' '}
        of 256 bits differ{clean(a) === clean(b) ? ' (same input!)' : ''}. Roughly half, in a pattern no equation can predict.
      </p>
    </section>
  )
}

/* ---------------- Auto-miner ---------------- */
function useRafLoop() {
  const raf = useRef<number | null>(null)
  const stop = () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
  }
  useEffect(() => stop, [])
  return { raf, stop }
}

function Miner({ onMined }: { onMined: (word: string, tries: number, zeros: number) => void }) {
  const [zeros, setZeros] = useState(3)
  const [running, setRunning] = useState(false)
  const [tries, setTries] = useState(0)
  const [ticker, setTicker] = useState<{ w: string; h: string }[]>([])
  const [found, setFound] = useState<{ w: string; h: string; tries: number; zeros: number } | null>(null)
  const { raf, stop } = useRafLoop()
  const reduce = useReducedMotion()
  const id = useId()

  const start = () => {
    stop()
    setFound(null)
    setRunning(true)
    let n = 0
    const prefix = '0'.repeat(zeros)
    const z = zeros
    const perFrame = reduce ? 100_000 : ([0, 2, 8, 40, 400][zeros] ?? 400)
    const step = () => {
      const t0 = performance.now()
      let last: { w: string; h: string }[] = []
      // capped batch per frame: visible ticker, a few seconds per run, UI stays responsive
      for (let k = 0; k < perFrame && performance.now() - t0 < 12; k++) {
        const w = randomWord(5)
        const h = sha256Hex(w)
        n++
        if (last.length > 5) last.shift()
        last.push({ w, h })
        if (h.startsWith(prefix)) {
          setTries(n)
          setTicker(last.slice(-6))
          setFound({ w, h, tries: n, zeros: z })
          setRunning(false)
          raf.current = null
          sfx.success()
          onMined(w, n, z)
          return
        }
      }
      setTries(n)
      setTicker(last.slice(-6))
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  return (
    <div className="rounded-2xl bg-lav-50 border-2 border-lav-200 p-3">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <h3 className="font-semibold">⛏️ Auto-Miner</h3>
        <div className="flex items-center gap-2">
          <label htmlFor={id} className="text-sm font-semibold whitespace-nowrap">
            Leading zeros: {zeros}
          </label>
          <input
            id={id}
            type="range"
            min={1}
            max={4}
            value={zeros}
            disabled={running}
            onChange={(e) => setZeros(Number(e.target.value))}
            className="accent-lav-700 w-28"
          />
        </div>
      </div>
      <p className="text-xs text-ink/70 mt-1">
        Target: hash starts with <span className="font-mono font-bold">{'0'.repeat(zeros)}</span>. Expected ≈{' '}
        <strong>{(16 ** zeros).toLocaleString()}</strong> tries. Each extra zero = about 16× more work.
      </p>
      <div className="mt-2 flex gap-2 flex-wrap">
        {running ? (
          <button type="button" className="btn-peach btn-sm" onClick={() => (stop(), setRunning(false))}>
            ■ Stop
          </button>
        ) : (
          <button type="button" className="btn-primary btn-sm" onClick={start}>
            ▶ {found ? 'Mine again' : 'Start mining'}
          </button>
        )}
        <div className="chip bg-white border-2 border-lav-200 text-base">
          Tries: <strong className="font-mono">{tries.toLocaleString()}</strong>
        </div>
      </div>
      <ol className="mt-2 font-mono text-xs space-y-0.5 min-h-[7.5rem]" aria-hidden>
        {ticker.map((t, i) => (
          <motion.li
            key={tries + '-' + i}
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className={`truncate ${found && t.w === found.w ? 'text-mint-800 font-bold' : 'text-ink/70'}`}
          >
            {t.w} → <span className="font-bold">{t.h.slice(0, zeros + 3)}</span>
            {t.h.slice(zeros + 3, 20)}…
          </motion.li>
        ))}
      </ol>
      <div aria-live="polite">
        {found && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="mt-2 rounded-xl bg-mint-100 border-2 border-mint-300 px-3 py-2 text-sm">
            ⛏️ Block found! <span className="font-mono font-bold">{found.w}</span> →{' '}
            <span className="font-mono">
              <strong>{found.h.slice(0, found.zeros)}</strong>
              {found.h.slice(found.zeros, 16)}…
            </span>{' '}
            after <strong>{found.tries.toLocaleString()}</strong> tries.
            {found.zeros < 3 && <div className="text-peach-800 font-semibold mt-1">Nice! But the block needs 000. Slide up to 3 zeros.</div>}
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* ---------------- Collision hunter ---------------- */
const SIDE = 64
const CELL = 5

function Hunter({ onFound }: { onFound: (a: string, b: string, tries: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [running, setRunning] = useState(false)
  const [tries, setTries] = useState(0)
  const [lit, setLit] = useState(0)
  const [hit, setHit] = useState<{ a: string; b: string; h: string; idx: number; tries: number } | null>(null)
  const [last, setLast] = useState<{ w: string; h: string } | null>(null)
  const { raf, stop } = useRafLoop()
  const reduce = useReducedMotion()

  const draw = (fn: (g: CanvasRenderingContext2D) => void) => {
    const g = canvas.current?.getContext('2d')
    if (g) fn(g)
  }
  const clear = () =>
    draw((g) => {
      g.fillStyle = '#f6f3ff'
      g.fillRect(0, 0, SIDE * CELL, SIDE * CELL)
      g.fillStyle = '#ede7ff'
      for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) g.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1)
    })
  useEffect(clear, [])

  const start = () => {
    stop()
    clear()
    setHit(null)
    setRunning(true)
    const seen = new Map<string, string>()
    let n = 0
    const perFrame = reduce ? 10_000 : 1
    const step = () => {
      for (let k = 0; k < perFrame; k++) {
        const w = randomWord(5)
        const h = truncHash(w, 3)
        n++
        const idx = parseInt(h, 16)
        const prev = seen.get(h)
        setLast({ w, h })
        if (prev !== undefined && prev !== w) {
          draw((g) => {
            g.fillStyle = '#e0612c'
            g.fillRect((idx % SIDE) * CELL - 1, Math.floor(idx / SIDE) * CELL - 1, CELL + 1, CELL + 1)
          })
          setTries(n)
          setLit(seen.size)
          setHit({ a: prev, b: w, h, idx, tries: n })
          setRunning(false)
          raf.current = null
          sfx.success()
          onFound(prev, w, n)
          return
        }
        seen.set(h, w)
        draw((g) => {
          g.fillStyle = '#1f9e74'
          g.fillRect((idx % SIDE) * CELL, Math.floor(idx / SIDE) * CELL, CELL - 1, CELL - 1)
        })
      }
      setTries(n)
      setLit(seen.size)
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  return (
    <div className="rounded-2xl bg-mint-100/60 border-2 border-mint-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">👯 Collision Hunter</h3>
        <div className="chip bg-white border-2 border-mint-200 text-base">
          Tries: <strong className="font-mono">{tries}</strong> · Cells lit: <strong className="font-mono">{lit}</strong>/4,096
        </div>
      </div>
      <p className="text-xs text-ink/70 mt-1">One cell per possible 3-char hash (64 × 64 = 4,096). A word lights its cell. Land on a lit cell = twins!</p>
      <div className="relative mx-auto mt-2 w-full max-w-[320px]">
        <canvas
          ref={canvas}
          width={SIDE * CELL}
          height={SIDE * CELL}
          className="w-full h-auto rounded-xl border-2 border-mint-300 bg-white"
          role="img"
          aria-label={`Grid of 4,096 possible hashes, ${lit} lit${hit ? `, collision at ${hit.h}` : ''}`}
        />
        {hit && (
          <motion.span
            className="absolute rounded-full border-4 border-peach-600 pointer-events-none"
            style={{
              width: '9%',
              aspectRatio: '1',
              left: `${((hit.idx % SIDE) + 0.5) / 0.64 - 4.5}%`,
              top: `${(Math.floor(hit.idx / SIDE) + 0.5) / 0.64 - 4.5}%`,
            }}
            initial={{ scale: 3, opacity: 0 }}
            animate={{ scale: [3, 1, 1.4, 1], opacity: 1 }}
            transition={{ duration: 0.8 }}
            aria-hidden
          />
        )}
      </div>
      <div className="mt-2 flex items-center gap-2 flex-wrap">
        {running ? (
          <button type="button" className="btn-peach btn-sm" onClick={() => (stop(), setRunning(false))}>
            ■ Stop
          </button>
        ) : (
          <button type="button" className="btn-mint btn-sm" onClick={start}>
            ▶ {hit ? 'Hunt again' : 'Start hunting'}
          </button>
        )}
        {last && running && (
          <span className="font-mono text-xs text-ink/70">
            {last.w} → {last.h}
          </span>
        )}
      </div>
      <div aria-live="polite">
        {hit && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="mt-2 rounded-xl bg-peach-100 border-2 border-peach-300 px-3 py-2 text-sm">
            💥 Twins after <strong>{hit.tries}</strong> tries: <span className="font-mono font-bold">{hit.a}</span> and{' '}
            <span className="font-mono font-bold">{hit.b}</span> both hash to <span className="font-mono font-bold">{hit.h}</span>
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* ---------------- Level ---------------- */
export default function Level3({ onComplete }: LevelProps) {
  const [stage, setStage] = useState<Stage>('intro')
  const [mineTries, setMineTries] = useState<number | null>(null)
  const [twinsTries, setTwinsTries] = useState<number | null>(null)
  const [mined, setMined] = useState<string | null>(null)
  const [twins, setTwins] = useState<[string, string] | null>(null)
  const [nudge, setNudge] = useState(false)

  const types: ChallengeType[] = stage === 'twins' ? ['twins'] : stage === 'done' ? ['mine', 'twins'] : ['mine']
  const mineShown = mineTries ?? 4096
  const ratio = twinsTries ? mineShown / twinsTries : null

  return (
    <LevelShell
      levelId={3}
      onComplete={onComplete}
      types={types}
      nudge={nudge}
      hints={HINTS}
      machine={
        <HashMachine
          skin={SKINS[3]}
          cleaned
          hashFn={(s) => truncHash(s, 3)}
          placeholder="Try changing ONE letter…"
          below={(input) => (
            <p className="text-[11px] font-mono text-ink/60 text-center break-all">
              full SHA-256: <strong className="text-ink">{sha256Hex(input).slice(0, 3)}</strong>
              {sha256Hex(input).slice(3)} (we keep 3)
            </p>
          )}
        />
      }
    >
      <Story mood={stage === 'done' ? 'celebrating' : stage === 'intro' ? 'surprised' : 'thinking'}>
        {stage === 'intro' && (
          <>
            HashCorp installed <strong>SHA-256</strong>, a real scrambler! Try changing ONE letter in the machine. The hash jumps
            somewhere totally new. But they only keep <strong>3 characters</strong>…
          </>
        )}
        {stage === 'mine' && <>No algebra left. Only guessing. Good thing computers are fast at guessing!</>}
        {stage === 'twins' && <>Now find ANY two words with the same 3-char hash. Any pair counts…</>}
        {stage === 'done' && <>Twins was WAY faster than mining. That's the birthday paradox!</>}
      </Story>

      {stage === 'intro' && (
        <>
          <Avalanche />
          <div className="card">
            <p className="mb-3">
              The scrambling is unpredictable now, so algebra is useless. <strong>Only guessing is left.</strong> But there are only 16³ ={' '}
              <strong>4,096</strong> possible hashes…
            </p>
            <button type="button" className="btn-primary" onClick={() => setStage('mine')}>
              Start guessing ▶
            </button>
          </div>
        </>
      )}

      {stage !== 'intro' && (
        <ChallengeCard
          type="mine"
          done={!!mined}
          title={
            <>
              3a · Mine a block: find a word whose hash starts with <span className="font-mono text-lav-700">000</span>.
            </>
          }
        >
          <p className="text-sm text-ink/70 mb-3">
            Like Bitcoin mining: keep guessing until the hash starts with zeros. Nobody can shortcut it. You just try, try, try.
          </p>
          {stage === 'mine' ? (
            <div className="space-y-3">
              <Miner
                onMined={(w, n, z) => {
                  if (z >= 3) {
                    setMineTries(n)
                    setMined(w)
                    celebrate()
                    setTimeout(() => setStage('twins'), 1600)
                  }
                }}
              />
              <AnswerForm
                label="Or submit a word yourself"
                placeholder="A word whose hash starts with 000"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  const h = truncHash(v, 3)
                  return h === '000' ? { ok: true } : { ok: false, msg: `That hashes to ${h}. Needs 000!` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={([v]) => {
                  setMined(clean(v))
                  celebrate()
                  setTimeout(() => setStage('twins'), 900)
                }}
              />
            </div>
          ) : (
            <Done>
              ⛏️ Block mined with <span className="font-mono">{mined}</span>
              {mineTries ? ` after ${mineTries.toLocaleString()} tries.` : '.'}
            </Done>
          )}
        </ChallengeCard>
      )}

      {(stage === 'twins' || stage === 'done') && (
        <ChallengeCard type="twins" done={!!twins} title={<>3b · Find ANY two different words with the same 3-char hash.</>}>
          {stage === 'twins' ? (
            <div className="space-y-3">
              <Hunter
                onFound={(a, b, n) => {
                  setTwinsTries(n)
                  setTwins([a, b])
                  celebrate()
                  setTimeout(() => setStage('done'), 1200)
                }}
              />
              <AnswerForm
                label="Or submit two words yourself"
                fields={2}
                placeholder={['First word', 'Second word']}
                check={([a, b]) => {
                  const e = emptyLetters(a) ?? emptyLetters(b)
                  if (e) return e
                  if (clean(a) === clean(b)) return { ok: false, msg: 'Those are the same word! Twins must be different.' }
                  const ha = truncHash(a, 3)
                  const hb = truncHash(b, 3)
                  return ha === hb ? { ok: true } : { ok: false, msg: `${ha} ≠ ${hb}. Not twins (yet).` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={([a, b]) => {
                  setTwins([clean(a), clean(b)])
                  celebrate()
                  setTimeout(() => setStage('done'), 900)
                }}
              />
            </div>
          ) : (
            <Done>
              👯 Twins: <span className="font-mono">{twins?.[0]}</span> &amp; <span className="font-mono">{twins?.[1]}</span>
            </Done>
          )}
        </ChallengeCard>
      )}

      {stage === 'done' && (
        <motion.section initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="card border-butter-300">
          <h2 className="text-xl font-semibold mb-3">🎂 The birthday paradox</h2>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-lav-50 border-2 border-lav-200 p-3">
              <div className="text-sm font-semibold">⛏️ Mining took</div>
              <div className="text-3xl font-display font-bold text-lav-700">
                <CountUp value={mineShown} duration={1.2} />
              </div>
              <div className="text-xs text-ink/60">{mineTries ? 'tries' : 'tries (expected; you mined by hand!)'}</div>
            </div>
            <div className="rounded-2xl bg-mint-100 border-2 border-mint-300 p-3">
              <div className="text-sm font-semibold">👯 Twins took</div>
              <div className="text-3xl font-display font-bold text-mint-800">
                <CountUp value={twinsTries ?? 80} duration={1.2} />
              </div>
              <div className="text-xs text-ink/60">{twinsTries ? 'tries' : 'tries (typical; you found yours by hand!)'}</div>
            </div>
          </div>
          <p className="mt-3 text-center text-lg">
            Twins was about <strong className="text-peach-600">{Math.max(1, Math.round(ratio ?? mineShown / 80))}×</strong> faster!
            <span className="block text-sm text-ink/60">Luck varies run to run. On average it's about 4,096 vs 80, roughly 50×.</span>
          </p>
          <div className="mt-3 rounded-2xl bg-butter-100 p-3 text-[15px] space-y-1">
            <p>
              🎉 In a room of <strong>23 people</strong>, there's a 50% chance that <em>some two</em> share a birthday.
            </p>
            <p>
              🎯 But you'd need about <strong>253 people</strong> for a 50% chance that someone matches <em>your</em> birthday.
            </p>
            <p>
              Matching a specific target takes ≈ <strong>N</strong> tries. Matching <em>any pair</em> takes only ≈ <strong>√N</strong>. With
              N = 4,096: about 4,096 vs about 64–80.
            </p>
          </div>
          <button type="button" className="btn-primary mt-4" onClick={onComplete}>
            Continue ▶
          </button>
        </motion.section>
      )}
    </LevelShell>
  )
}
