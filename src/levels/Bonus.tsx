import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, type LevelProps } from '../components/LevelShell'
import { Says } from '../components/Nibble'
import { Done, celebrate, useShake } from '../components/ui'
import { sha256Hex } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { sfx } from '../lib/sound'

const MOVES = ['rock', 'paper', 'scissors'] as const
type Move = (typeof MOVES)[number]
const ICON: Record<Move, string> = { rock: '🪨', paper: '📄', scissors: '✂️' }
const BEATS: Record<Move, Move> = { rock: 'scissors', paper: 'rock', scissors: 'paper' }

function randomMove(): Move {
  const b = new Uint8Array(1)
  // rejection sampling for an unbiased 0..2
  do crypto.getRandomValues(b)
  while (b[0] >= 255)
  return MOVES[b[0] % 3]
}
function randomNonce(): string {
  const b = new Uint8Array(16)
  crypto.getRandomValues(b)
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
}
function outcome(me: Move, them: Move): 'win' | 'lose' | 'tie' {
  return me === them ? 'tie' : BEATS[me] === them ? 'win' : 'lose'
}

interface Round {
  n: 1 | 2
  move: Move
  nonce: string
  commit: string
}
function newRound(n: 1 | 2): Round {
  const move = randomMove()
  const nonce = n === 2 ? randomNonce() : ''
  return { n, move, nonce, commit: sha256Hex(nonce + move) }
}

export default function Bonus({ onComplete }: LevelProps) {
  const [round, setRound] = useState<Round>(() => newRound(1))
  const [pick, setPick] = useState<Move | null>(null)
  const [verified, setVerified] = useState(false)
  const [tried3, setTried3] = useState(false)
  const [machineMatch, setMachineMatch] = useState<string | null>(null)
  const [nudge, setNudge] = useState(false)
  const { controls, shake } = useShake()

  const result = pick ? outcome(pick, round.move) : null
  const r1won = round.n === 1 && result === 'win'
  const plainHashes = useMemo(() => MOVES.map((m) => ({ m, h: sha256Hex(m) })), [])

  const choose = (m: Move) => {
    setPick(m)
    const o = outcome(m, round.move)
    if (o === 'win') {
      sfx.success()
      if (round.n === 1) celebrate()
    } else {
      shake()
      if (round.n === 1) setNudge(true)
    }
  }

  const glitchSays = (() => {
    if (round.n === 1) {
      if (!pick)
        return (
          <>
            Heh. I've locked in my move. Here's my commitment: <span className="font-mono break-all">{round.commit.slice(0, 16)}…</span> No peeking! 😼
          </>
        )
      if (r1won) return <>WHAT?! How did you know I'd play {round.move}?!</>
      return <>Ha! I played {round.move}. Wanna go again?</>
    }
    if (!pick)
      return (
        <>
          Fine. This time I hash a <strong>long random nonce</strong> + my move. Good luck hashing <em>that</em>.
        </>
      )
    return (
      <>
        I played {round.move}! {result === 'win' ? 'Lucky guess…' : result === 'tie' ? 'A tie, hmph.' : 'Glitch wins!'} Here's my nonce, check
        that I didn't cheat.
      </>
    )
  })()

  return (
    <LevelShell
      levelId={6}
      onComplete={onComplete}
      types={['crack']}
      nudge={nudge}
      hints={
        round.n === 1
          ? ['How many moves could Glitch possibly have hashed?', 'Hash "rock", "paper" and "scissors" in the machine.', 'The one that matches the commitment is Glitch\'s move. Play what beats it!']
          : ['Try the round-1 trick. Does it still work?', 'The nonce is 128 random bits. Way too many to guess.', "You'll just have to guess the move. Then verify Glitch's commitment."]
      }
      machine={
        <HashMachine
          skin={SKINS[6]}
          hashFn={sha256Hex}
          longOutput
          placeholder='Try "rock"…'
          onHashed={(input, out) => setMachineMatch(out === round.commit ? input : null)}
          below={(_, out) =>
            out === round.commit ? (
              <p className="text-center font-semibold text-mint-800">🎯 Matches Glitch's commitment!</p>
            ) : (
              <p className="text-center text-xs text-ink/60">Doesn't match Glitch's commitment.</p>
            )
          }
        />
      }
    >
      <div className="card bg-gradient-to-br from-white to-lav-50">
        <Says mood={round.n === 1 && !pick ? 'thinking' : r1won || result === 'win' ? 'celebrating' : 'happy'}>
          Rock, paper, scissors online against my sneaky twin, <strong>Glitch</strong>! To stop cheating, Glitch sends{' '}
          <span className="font-mono">sha256(move)</span> first and reveals the move after.
        </Says>
        <div className="mt-3">
          <Says glitch mood={result === 'win' ? 'surprised' : result === 'lose' ? 'celebrating' : 'thinking'}>
            {glitchSays}
          </Says>
        </div>
      </div>

      <ChallengeCard
        type="crack"
        done={round.n === 2 && verified}
        title={round.n === 1 ? <>Round 1: crack Glitch's commitment</> : <>Round 2: commitment with a nonce</>}
      >
        <div className="rounded-xl bg-[#2e2346] text-white px-3 py-2 font-mono text-xs break-all">
          <span className="text-[#ff6fae] font-bold">commitment:</span> {round.commit}
        </div>
        {round.n === 2 && (
          <p className="text-xs text-ink/70 mt-1 font-mono">
            = sha256(<span className="text-lav-700">????????????????????????????????</span> + move)
          </p>
        )}

        {round.n === 2 && !pick && (
          <div className="mt-3">
            <button type="button" className="btn-soft btn-sm" onClick={() => setTried3(true)}>
              🔁 Try the round-1 trick
            </button>
            {tried3 && (
              <ul className="mt-2 font-mono text-xs space-y-0.5">
                {plainHashes.map(({ m, h }) => (
                  <li key={m}>
                    sha256("{m}") = {h.slice(0, 16)}… <span className="text-peach-800 font-bold">✗ no match</span>
                  </li>
                ))}
                <li className="font-body text-sm font-semibold text-peach-800 pt-1">The nonce hides the move. You'll have to actually guess!</li>
              </ul>
            )}
          </div>
        )}

        <motion.div animate={controls} className="mt-4 grid grid-cols-3 gap-2 rounded-2xl">
          {MOVES.map((m) => (
            <button
              key={m}
              type="button"
              disabled={!!pick}
              onClick={() => choose(m)}
              className={`btn-soft flex-col py-3 ${pick === m ? 'ring-4 ring-lav-300' : ''}`}
            >
              <span className="text-3xl" aria-hidden>
                {ICON[m]}
              </span>
              <span className="capitalize">{m}</span>
            </button>
          ))}
        </motion.div>
        {machineMatch && !pick && round.n === 1 && (
          <p className="mt-2 text-sm text-mint-800 font-semibold">
            The machine says Glitch committed to <span className="font-mono">{machineMatch}</span>…
          </p>
        )}

        <div aria-live="polite" className="mt-3 space-y-2">
          {pick && (
            <p className="text-lg font-semibold">
              You: {ICON[pick]} {pick} · Glitch: {ICON[round.move]} {round.move} →{' '}
              <span className={result === 'win' ? 'text-mint-800' : result === 'lose' ? 'text-peach-800' : 'text-lav-700'}>
                {result === 'win' ? 'You win!' : result === 'lose' ? 'You lose!' : 'Tie!'}
              </span>
            </p>
          )}

          {round.n === 1 && pick && !r1won && (
            <>
              <p className="text-sm">
                Hint: Glitch's commitment is just <span className="font-mono">sha256(move)</span>. There are only 3 moves…
              </p>
              <button type="button" className="btn-primary" onClick={() => (setRound(newRound(1)), setPick(null), setMachineMatch(null))}>
                Rematch ▶
              </button>
            </>
          )}

          {r1won && (
            <>
              <Done>🎉 There are only 3 possible moves, so you just hashed them all! A hash can't hide something that easy to guess.</Done>
              <button type="button" className="btn-primary" onClick={() => (setRound(newRound(2)), setPick(null), setMachineMatch(null))}>
                Round 2 ▶
              </button>
            </>
          )}

          {round.n === 2 && pick && (
            <div className="rounded-2xl bg-lav-50 border-2 border-lav-200 p-3 space-y-2">
              <div className="font-mono text-xs break-all">
                nonce: <strong>{round.nonce}</strong>
                <br />
                move: <strong>{round.move}</strong>
              </div>
              {!verified ? (
                <button
                  type="button"
                  className="btn-mint btn-sm"
                  onClick={() => {
                    setVerified(sha256Hex(round.nonce + round.move) === round.commit)
                    sfx.success()
                    celebrate()
                  }}
                >
                  ✔ Verify commitment
                </button>
              ) : (
                <>
                  <div className="font-mono text-xs break-all">
                    sha256(nonce + "{round.move}") = {sha256Hex(round.nonce + round.move)}
                  </div>
                  <Done>✅ Matches the commitment. Glitch played fair! The nonce hid the move, and the hash proves it never changed.</Done>
                  <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
                    Finish bonus ▶
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </ChallengeCard>
    </LevelShell>
  )
}
