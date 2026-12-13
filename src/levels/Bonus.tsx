import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, type LevelProps } from '../components/LevelShell'
import { Says } from '../components/Nibble'
import { Done, celebrate, useShake } from '../components/ui'
import { sha256Hex } from '../lib/hashes'
import { SKINS } from '../lib/levels'

const MOVES = ['rock', 'paper', 'scissors'] as const
type Move = (typeof MOVES)[number]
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
            I've already locked in my move, and here's the hash of it so you know I can't change it later, no peeking!
          </>
        )
      if (r1won) return <>Wait, how did you know I was going to play {round.move}?</>
      return <>I played {round.move}, so I win this one, want to go again?</>
    }
    if (!pick)
      return (
        <>
          Fine, this time I'm sticking a long random string called a nonce onto my move before I hash it, so good luck guessing
          that.
        </>
      )
    return (
      <>
        I played {round.move}, {result === 'win' ? 'so you got lucky' : result === 'tie' ? "so it's a tie" : 'so I win'}, and here's my nonce
        so you can check that I didn't switch my move.
      </>
    )
  })()

  return (
    <LevelShell
      levelId={6}
      onComplete={onComplete}
      nudge={nudge}
      hints={
        round.n === 1
          ? [
              'Think about how many different moves Glitch could possibly have hashed, there are only three.',
              'Type rock, paper and scissors into the machine one at a time and compare each hash to the commitment.',
              "Whichever one matches is Glitch's move, so play whatever beats it.",
            ]
          : [
              'Try the trick from round 1 and see whether it still works.',
              'The nonce is 128 random bits, which is far too many possibilities to ever guess.',
              "You'll just have to pick a move, and afterwards you can check that Glitch didn't cheat.",
            ]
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
              <p className="text-center font-semibold text-mint-800">This matches Glitch's commitment.</p>
            ) : (
              <p className="text-center text-xs text-ink/60">This doesn't match Glitch's commitment.</p>
            )
          }
        />
      }
    >
      <div className="pt-1">
        <Says mood={round.n === 1 && !pick ? 'thinking' : r1won || result === 'win' ? 'celebrating' : 'happy'}>
          We're playing rock, paper, scissors online against my sneaky twin Glitch, and to stop anyone from cheating, Glitch sends
          the hash of its move first and only reveals the actual move after you've picked yours. That hash is called a commitment.
        </Says>
        <div className="mt-4">
          <Says glitch mood={result === 'win' ? 'surprised' : result === 'lose' ? 'celebrating' : 'thinking'}>
            {glitchSays}
          </Says>
        </div>
      </div>

      <ChallengeCard
        type="preimage"
        done={round.n === 2 && verified}
        title={round.n === 1 ? <>Can you figure out Glitch's move from its commitment before you pick yours?</> : <>Now that the move is hidden behind a nonce, can you still figure it out?</>}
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
              Try the trick from round 1
            </button>
            {tried3 && (
              <ul className="mt-2 font-mono text-xs space-y-0.5">
                {plainHashes.map(({ m, h }) => (
                  <li key={m}>
                    sha256("{m}") = {h.slice(0, 16)}… <span className="text-peach-800 font-bold">no match</span>
                  </li>
                ))}
                <li className="font-body text-sm font-semibold text-peach-800 pt-1">None of them match anymore, because the nonce hides the move, so this time you'll actually have to guess.</li>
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
              className={`btn-soft py-4 text-lg ${pick === m ? 'ring-4 ring-lav-300' : ''}`}
            >
              <span className="capitalize">{m}</span>
            </button>
          ))}
        </motion.div>
        {machineMatch && !pick && round.n === 1 && (
          <p className="mt-2 text-sm text-mint-800 font-semibold">
            The machine says Glitch's commitment is the hash of {machineMatch}, so you know what it played.
          </p>
        )}

        <div aria-live="polite" className="mt-3 space-y-2">
          {pick && (
            <p className="text-lg font-semibold">
              You played {pick} and Glitch played {round.move},{' '}
              <span className={result === 'win' ? 'text-mint-800' : result === 'lose' ? 'text-peach-800' : 'text-lav-700'}>
                {result === 'win' ? 'so you win.' : result === 'lose' ? 'so you lose.' : "so it's a tie."}
              </span>
            </p>
          )}

          {round.n === 1 && pick && !r1won && (
            <>
              <p className="text-sm">
                Glitch's commitment is just the hash of its move, and there are only three moves it could be, so try hashing them.
              </p>
              <button type="button" className="btn-primary" onClick={() => (setRound(newRound(1)), setPick(null), setMachineMatch(null))}>
                Rematch
              </button>
            </>
          )}

          {r1won && (
            <>
              <Done>There are only three possible moves, so you hashed all of them and found the one that matched, which shows a hash can't hide something that's easy to guess.</Done>
              <button type="button" className="btn-primary" onClick={() => (setRound(newRound(2)), setPick(null), setMachineMatch(null))}>
                Round 2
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
                    celebrate()
                  }}
                >
                  Verify commitment
                </button>
              ) : (
                <>
                  <div className="font-mono text-xs break-all">
                    sha256(nonce + "{round.move}") = {sha256Hex(round.nonce + round.move)}
                  </div>
                  <Done>It matches the commitment, so Glitch played fair, the nonce kept the move hidden and the hash proves it never changed!</Done>
                  <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
                    Finish bonus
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
