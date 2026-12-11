import { useState } from 'react'
import HashMachine from '../components/HashMachine'
import LevelShell, { ChallengeCard, Story, type LevelProps } from '../components/LevelShell'
import { AnswerForm, Done, celebrate } from '../components/ui'
import { firstLetterHash } from '../lib/hashes'
import { SKINS } from '../lib/levels'
import { emptyLetters, VaultDoor } from './common'

const TARGET = 19

export default function Level0({ onComplete }: LevelProps) {
  const [solved, setSolved] = useState(false)
  const [nudge, setNudge] = useState(false)

  return (
    <LevelShell
      levelId={0}
      onComplete={onComplete}
      nudge={nudge}
      hints={['Try a few words in the machine. What changes the hash?', 'Only one letter seems to matter.', '19 is S.']}
      machine={<HashMachine skin={SKINS[0]} cleaned hashFn={(s) => String(firstLetterHash(s))} placeholder="Try a word…" />}
    >
      <Story mood={solved ? 'celebrating' : 'happy'}>
        {solved ? (
          <>The door couldn't tell the difference. That's the whole trick!</>
        ) : (
          <>
            HashCorp's front door hashes your password and compares it to the stored hash. We don't know the password… but we have
            the <strong>Hash Machine</strong>!
          </>
        )}
      </Story>

      <ChallengeCard type="crack" title={<>The vault's password hash is <span className="font-mono text-peach-600">19</span>. Get in.</>} done={solved}>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-center">
          <div>
            {!solved ? (
              <AnswerForm
                label="Password"
                placeholder="Type a password…"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  const h = firstLetterHash(v)
                  return h === TARGET ? { ok: true } : { ok: false, msg: `That hashes to ${h}, not 19. Try the machine!` }
                }}
                onWrong={() => setNudge(true)}
                onCorrect={() => {
                  setSolved(true)
                  celebrate()
                }}
              />
            ) : (
              <div className="space-y-3">
                <Done>
                  🔓 Access granted. (The real password was SECRET. The door couldn't tell the difference.)
                </Done>
                <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
                  Continue ▶
                </button>
              </div>
            )}
          </div>
          <VaultDoor open={solved} />
        </div>
      </ChallengeCard>
    </LevelShell>
  )
}
