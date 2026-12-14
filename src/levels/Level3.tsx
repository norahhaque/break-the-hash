import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { AnswerForm, CountUp, Done, celebrate } from '../components/ui'
import { bitDiff, clean, hexToBits, randomWord, sha256Hex, truncHash } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { emptyLetters } from './common'

type Stage = 'intro' | 'partial' | 'collision' | 'done'

const HINTS = [
  "Changing even one letter scrambles the whole hash, so there's no equation to solve anymore and guessing is the only option.",
  'Guessing by hand would take forever, so let the auto tool do the guessing for you.',
  "For a collision any two matching words count, so every new guess has a chance to match any of the guesses before it, which is why it's so much faster.",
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
    <section className="card-plain" aria-label="Avalanche demo">
      <h2 className="text-xl font-semibold mb-1">Avalanche demo</h2>
      <p className="text-sm text-ink/70 mb-3">Change just one letter in either box and watch all 256 bits of the SHA-256 hash, the bits that come out different are pink.</p>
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
        of 256 bits are different{clean(a) === clean(b) ? ', since both boxes say the same thing' : ''}, which is roughly half, in a pattern that no equation can predict.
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
        <h3 className="font-semibold">Auto-Miner</h3>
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
        We want a hash that starts with <span className="font-mono font-bold">{'0'.repeat(zeros)}</span>, which should take
        around <strong>{(16 ** zeros).toLocaleString()}</strong> tries, and every extra zero makes it about 16 times more work.
      </p>
      <div className="mt-2 flex gap-2 flex-wrap">
        {running ? (
          <button type="button" className="btn-peach btn-sm" onClick={() => (stop(), setRunning(false))}>
            ■ Stop
          </button>
        ) : (
          <button type="button" className="btn-primary btn-sm" onClick={start}>
            {found ? 'Mine again' : 'Start mining'}
          </button>
        )}
        <div className="text-sm text-ink/80">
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
            Found it, <span className="font-mono font-bold">{found.w}</span> →{' '}
            <span className="font-mono">
              <strong>{found.h.slice(0, found.zeros)}</strong>
              {found.h.slice(found.zeros, 16)}…
            </span>{' '}
            after <strong>{found.tries.toLocaleString()}</strong> tries.
            {found.zeros < 3 && (
              <div className="text-peach-800 font-semibold mt-1">That works, but the vault needs 000, so slide it up to 3 zeros and mine again.</div>
            )}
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
      g.fillStyle = '#F1F7FE'
      g.fillRect(0, 0, SIDE * CELL, SIDE * CELL)
      g.fillStyle = '#C2E1FC'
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
            g.fillStyle = '#C2477F'
            g.fillRect((idx % SIDE) * CELL - 1, Math.floor(idx / SIDE) * CELL - 1, CELL + 1, CELL + 1)
          })
          setTries(n)
          setLit(seen.size)
          setHit({ a: prev, b: w, h, idx, tries: n })
          setRunning(false)
          raf.current = null
          onFound(prev, w, n)
          return
        }
        seen.set(h, w)
        draw((g) => {
          g.fillStyle = '#1D21B5'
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
        <h3 className="font-semibold">Collision Hunter</h3>
        <div className="text-sm text-ink/80">
          Tries: <strong className="font-mono">{tries}</strong> · Cells lit: <strong className="font-mono">{lit}</strong>/4,096
        </div>
      </div>
      <p className="text-xs text-ink/70 mt-1">Each square is one of the 4,096 possible hashes, every random word lights up its square, and as soon as a word lands on a square that is already lit you have a collision.</p>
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
            {hit ? 'Hunt again' : 'Start hunting'}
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
            After only <strong>{hit.tries}</strong> tries, <span className="font-mono font-bold">{hit.a}</span> and{' '}
            <span className="font-mono font-bold">{hit.b}</span> both hash to <span className="font-mono font-bold">{hit.h}</span>.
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
  const [nudge, setNudge] = useState(false)

  const mineShown = mineTries ?? 4096
  const ratio = twinsTries ? mineShown / twinsTries : null

  return (
    <LevelShell
      levelId={3}
      onComplete={onComplete}
      nudge={nudge}
      hints={HINTS}
      machine={
        <HashMachine
          skin={SKINS[3]}
          cleaned
          hashFn={(s) => truncHash(s, 3)}
          placeholder="Try changing one letter…"
          below={(input) => (
            <p className="text-[11px] font-mono text-ink/60 text-center break-all">
              full SHA-256: <strong className="text-ink">{sha256Hex(input).slice(0, 3)}</strong>
              {sha256Hex(input).slice(3)} (only the first 3 are kept)
            </p>
          )}
        />
      }
    >
      <Story mood={stage === 'done' ? 'celebrating' : stage === 'intro' ? 'surprised' : 'thinking'}>
        {stage === 'intro' && (
          <>
            HashCorp finally installed SHA-256, a real hash used all over the internet, and if you change even one letter in
            the machine the hash jumps somewhere completely new. The catch is that they only keep the first 3 characters of it.
          </>
        )}
        {stage === 'partial' && (
          <>
            There's no algebra left to do here, so the only way in is guessing, which is lucky for us because computers are
            really fast at guessing!
          </>
        )}
        {stage === 'collision' && (
          <>
            This time you don't need to match a specific hash, any two words that happen to share a hash will do, so let's see
            how long that takes.
          </>
        )}
        {stage === 'done' && (
          <>Finding a collision was way faster than mining, and there's a reason for that called the birthday paradox!</>
        )}
      </Story>

      {stage === 'intro' && (
        <>
          <Avalanche />
          <div className="px-1 space-y-3 text-[16px] leading-relaxed text-ink/90">
            <p>
              Since the scrambling is unpredictable, there's no equation to solve anymore and guessing is the only thing left.
              The good news is that there aren't many hashes to guess from.
            </p>
            <p>
              SHA-256 writes its output in hexadecimal, which uses 16 symbols (0 to 9 and then a to f) instead of the usual 10
              digits, so each character of the hash can be one of 16 things. With only 3 characters kept, that's 16 × 16 × 16,
              which means there are just 4,096 possible hashes in total.
            </p>
            <button type="button" className="btn-primary" onClick={() => setStage('partial')}>
              Start guessing
            </button>
          </div>
        </>
      )}

      {stage === 'partial' && (
        <>
          <div className="text-sm text-ink/60 -mb-2">Puzzle 1 of 2</div>
          <ChallengeCard type="partial" title={<>Can you find a word whose hash starts with 000?</>}>
            <p className="text-sm text-ink/70 mb-3">
              This is basically how Bitcoin mining works, you keep guessing until a hash starts with enough zeros, and nobody has
              a shortcut, you just keep trying.
            </p>
            <div className="space-y-3">
              <Miner
                onMined={(w, n, z) => {
                  if (z >= 3) {
                    setMineTries(n)
                    setMined(w)
                    celebrate()
                    setTimeout(() => setStage('collision'), 1600)
                  }
                }}
              />
              <AnswerForm
                label="Or type a word yourself"
                placeholder="A word whose hash starts with 000"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  const h = truncHash(v, 3)
                  return h === '000' ? { ok: true } : { ok: false, msg: `That one hashes to ${h}, so it doesn't start with 000.` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={([v]) => {
                  setMined(clean(v))
                  celebrate()
                  setTimeout(() => setStage('collision'), 900)
                }}
              />
            </div>
          </ChallengeCard>
        </>
      )}

      {stage === 'collision' && (
        <>
          <div className="text-sm text-ink/60 -mb-2">Puzzle 2 of 2</div>
          <Done>
            {mined} hashes to 000{mineTries ? `, and it took ${mineTries.toLocaleString()} tries to find it.` : '.'}
          </Done>
          <ChallengeCard type="collision" title={<>Can you find any two different words that end up with the same 3-character hash?</>}>
            <div className="space-y-3">
              <Hunter
                onFound={(_a, _b, n) => {
                  setTwinsTries(n)
                  celebrate()
                  setTimeout(() => setStage('done'), 1200)
                }}
              />
              <AnswerForm
                label="Or type two words yourself"
                fields={2}
                placeholder={['First word', 'Second word']}
                check={([a, b]) => {
                  const e = emptyLetters(a) ?? emptyLetters(b)
                  if (e) return e
                  if (clean(a) === clean(b)) return { ok: false, msg: "Those are the same word, a collision needs two different words." }
                  const ha = truncHash(a, 3)
                  const hb = truncHash(b, 3)
                  return ha === hb ? { ok: true } : { ok: false, msg: `Those hash to ${ha} and ${hb}, so they don't match yet.` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={() => {
                  celebrate()
                  setTimeout(() => setStage('done'), 900)
                }}
              />
            </div>
          </ChallengeCard>
        </>
      )}

      {stage === 'done' && (
        <motion.section initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="px-1">
          <h2 className="text-2xl font-bold mb-3">The birthday paradox</h2>
          <div className="grid grid-cols-2 gap-6 max-w-md">
            <div>
              <div className="text-sm text-ink/60">Mining took</div>
              <div className="text-4xl font-display font-bold text-lav-700">
                <CountUp value={mineShown} duration={1.2} />
              </div>
              <div className="text-xs text-ink/60">{mineTries ? 'tries' : 'tries on average'}</div>
            </div>
            <div>
              <div className="text-sm text-ink/60">The collision took</div>
              <div className="text-4xl font-display font-bold text-mint-800">
                <CountUp value={twinsTries ?? 80} duration={1.2} />
              </div>
              <div className="text-xs text-ink/60">{twinsTries ? 'tries' : 'tries on average'}</div>
            </div>
          </div>
          <div className="mt-4 space-y-3 text-[16px] leading-relaxed text-ink/90">
            <p>
              The collision was about {Math.max(1, Math.round(ratio ?? mineShown / 80))} times faster. Luck changes from run to
              run, but on average it's around 4,096 tries compared to 80.
            </p>
            <p>
              It's the same reason that in a room of just 23 people there's a 50% chance two of them share a birthday, while you
              would need about 253 people for a 50% chance that someone shares your birthday. Matching one specific thing takes
              about N tries, but matching any pair only takes about √N, and with N = 4,096 that's roughly 64 to 80.
            </p>
          </div>
          <button type="button" className="btn-primary mt-4" onClick={onComplete}>
            Continue
          </button>
        </motion.section>
      )}
    </LevelShell>
  )
}
