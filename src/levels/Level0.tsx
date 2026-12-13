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
      hints={[
        'Type a few different words into the machine and watch which part of the word actually changes the hash.',
        'If you look closely, only the first letter seems to matter, the rest of the word is ignored.',
        'Letters are numbered A = 1 through Z = 26, so 19 is S, and any word starting with S will work.',
      ]}
      machine={<HashMachine skin={SKINS[0]} cleaned hashFn={(s) => String(firstLetterHash(s))} placeholder="Try a word…" />}
    >
      <Story mood={solved ? 'celebrating' : 'happy'}>
        {solved ? (
          <>The door only checks whether the hashes match, so it had no way of knowing you didn't use the real password!</>
        ) : (
          <>
            HashCorp's front door doesn't store your password, it turns it into a number called a hash and compares that to the
            hash it has on file. We don't know the password, but we do have the Hash Machine, so try some words in it and see
            what comes out.
          </>
        )}
      </Story>

      <ChallengeCard type="preimage" title={<>The vault's password hash is <span className="font-mono text-peach-600">19</span>, can you get in?</>} done={solved}>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-center">
          <div>
            {!solved ? (
              <AnswerForm
                label="Password"
                hideLabel
                placeholder="Type a password…"
                check={([v]) => {
                  const e = emptyLetters(v)
                  if (e) return e
                  const h = firstLetterHash(v)
                  return h === TARGET ? { ok: true } : { ok: false, msg: `That one hashes to ${h} instead of 19, try a few words in the machine to see how it works.` }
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
                  Access granted! The real password was SECRET but the door couldn't tell the difference.
                </Done>
                <button type="button" className="btn-primary" onClick={onComplete} autoFocus>
                  Continue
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
