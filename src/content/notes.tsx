import type { ReactNode } from 'react'

export interface Notes {
  job: ReactNode
  math: ReactNode
  broke: ReactNode
  real: ReactNode
  patch: ReactNode
}

const M = ({ children }: { children: ReactNode }) => (
  <span className="font-mono bg-lav-50 rounded px-1 py-0.5 text-[0.95em] whitespace-nowrap">{children}</span>
)
const Box = ({ children }: { children: ReactNode }) => (
  <div className="font-mono text-sm bg-lav-50 border-2 border-lav-100 rounded-xl px-3 py-2 my-2 overflow-x-auto">{children}</div>
)
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer noopener" className="text-lav-700 underline font-semibold break-words">
    {children}
  </a>
)

export const NOTES: Record<number, Notes> = {
  0: {
    job: (
      <>
        <p>
          <strong>Crack (preimage):</strong> you're given only a hash. Find <em>any</em> input that produces it.
        </p>
        <p>
          The word "any" matters. A login never checks your password directly. It hashes what you typed and compares fingerprints. So
          any input with the right fingerprint gets in.
        </p>
      </>
    ),
    math: (
      <>
        <p>
          A <strong>hash function</strong> turns any input into a short, fixed-size output called a <strong>digest</strong>. It's{' '}
          <strong>deterministic</strong>: the same input always gives the same hash.
        </p>
        <p>
          Hashes are everywhere: storing passwords, checking that a downloaded file wasn't changed, naming every commit in Git, and
          chaining blocks together in blockchains.
        </p>
        <Box>Doorman hash = value of the first letter (A=1 … Z=26)</Box>
        <p>
          So <M>SECRET → 19</M>, and <M>SANDWICH → 19</M> too.
        </p>
      </>
    ),
    broke: (
      <p>
        The hash ignored almost all of its input. Only 26 outputs exist, and you can control the output by choosing one letter. Any
        word starting with S opens the door.
      </p>
    ),
    real: (
      <p>
        Sites store password <em>hashes</em>, not passwords. When you log in, the site hashes what you typed and compares. That's
        exactly why "any matching input works" is dangerous: an attacker never needs your real password, only something that hashes
        the same.
      </p>
    ),
    patch: (
      <p>
        HashCorp now uses <strong>every</strong> letter: the hash is the sum of all letter values. Surely that's enough?
      </p>
    ),
  },
  1: {
    job: (
      <>
        <p>
          <strong>Forge (second preimage):</strong> you're given a specific input. Find a <em>different</em> input with the same
          hash.
        </p>
        <p>
          Being handed the original can help the attacker: you can study it and make small tweaks that keep the hash the same,
          instead of searching from scratch.
        </p>
      </>
    ),
    math: (
      <>
        <Box>Letter Sum hash = c₁ + c₂ + c₃ + …</Box>
        <p>
          <M>SILENT = 19+9+12+5+14+20 = 79</M>. Addition doesn't care about order (<M>a + b = b + a</M>), so every anagram has the
          same sum: <M>LISTEN</M>, <M>TINSEL</M>, <M>ENLIST</M>.
        </p>
        <p>
          You can also trade values: raise one letter by 1 and lower another by 1. <M>SILENT → THLENT</M> (S+1 = T, I−1 = H) still
          gives 79.
        </p>
      </>
    ),
    broke: <p>The hash ignores position. A secure hash must care WHERE each letter is, not just which letters appear.</p>,
    real: (
      <p>
        Software sites publish the hash of their installer so you can check your download. If an attacker could forge a malicious
        installer with the same hash as the published one, that check would happily approve it. That's a Forge attack.
      </p>
    ),
    patch: (
      <>
        <p>Each letter is now multiplied by its position, and the result is kept mod 29:</p>
        <Box>hash = (1·c₁ + 2·c₂ + 3·c₃ + …) mod 29</Box>
      </>
    ),
  },
  2: {
    job: (
      <>
        <p>
          <strong>Crack</strong> (2a, 2b): find any input with the given hash. <strong>Forge</strong> (2c): given CAT, find a
          different word with the same hash.
        </p>
      </>
    ),
    math: (
      <>
        <h4 className="font-semibold mt-2">Clock arithmetic</h4>
        <p>
          <M>a mod m</M> is the remainder after dividing by m. Like a clock: 30 mod 29 = 1, 58 mod 29 = 0. Two numbers are{' '}
          <strong>congruent</strong> mod m, written <M>a ≡ b (mod m)</M>, when they have the same remainder.
        </p>
        <h4 className="font-semibold mt-3">Modular inverses</h4>
        <p>
          You can't "divide by 3" mod 29, but you can multiply by the number that undoes 3: the inverse <M>3⁻¹</M>, with{' '}
          <M>3 · 3⁻¹ ≡ 1</M>. Since <M>3 × 10 = 30 ≡ 1</M>, we get <M>3⁻¹ = 10</M>.
        </p>
        <p>
          An inverse of a mod m exists exactly when <M>gcd(a, m) = 1</M>. 29 is prime, so every weight 1–28 has an inverse.
        </p>
        <h4 className="font-semibold mt-3">Worked example: 7⁻¹ mod 29 (extended Euclid)</h4>
        <Box>
          29 = 4·7 + 1 &nbsp;→&nbsp; 1 = 29 − 4·7
          <br />
          so −4·7 ≡ 1 (mod 29)
          <br />
          7⁻¹ ≡ −4 ≡ 25 &nbsp;&nbsp; check: 7·25 = 175 = 6·29 + 1 ✓
        </Box>
        <h4 className="font-semibold mt-3">Solving 2a</h4>
        <Box>
          C A x → 1·3 + 2·1 + 3·x ≡ 7<br />
          5 + 3x ≡ 7 → 3x ≡ 2<br />
          x ≡ 10·2 = 20 → T
        </Box>
      </>
    ),
    broke: (
      <>
        <p>
          The hash is <strong>linear</strong>: it only multiplies and adds. Fix every letter but one, and you get one linear equation
          in one unknown. Inverses solve it instantly.
        </p>
        <p>
          Forging works the same way. CAT → DAT adds +1, so the last letter must change by e where <M>3e ≡ −1</M>, so{' '}
          <M>e ≡ 10·(−1) ≡ 19 ≡ −10</M>. T − 10 = J, giving <M>DAJ</M>.
        </p>
      </>
    ),
    real: (
      <p>
        Simple checksums used for catching typos and transmission errors are linear in just this way. They're great at catching
        accidents but useless against an attacker, who can solve for a fix-up value.
      </p>
    ),
    patch: (
      <p>
        HashCorp swaps the algebra for a real scrambler, <strong>SHA-256</strong>, but keeps only the first 3 hex characters to save
        space. That's 16³ = 4,096 possible hashes.
      </p>
    ),
  },
  3: {
    job: (
      <>
        <p>
          <strong>Mine (partial preimage):</strong> find an input whose hash starts with a pattern. Bitcoin miners do exactly this,
          searching for a block hash that starts with many zeros.
        </p>
        <p>
          <strong>Twins (collision):</strong> you're given nothing. Find any two different inputs with the same hash.
        </p>
      </>
    ),
    math: (
      <>
        <h4 className="font-semibold">Avalanche effect</h4>
        <p>
          Change one input letter and about half of SHA-256's 256 output bits flip, in a pattern that looks random. No equation
          connects input and output, so algebra is useless. Only guessing is left.
        </p>
        <h4 className="font-semibold mt-3">Pigeonhole principle</h4>
        <p>
          There are infinitely many inputs but only 4,096 three-char hashes, so collisions <em>must</em> exist. The only question is
          how fast you can find one.
        </p>
        <h4 className="font-semibold mt-3">Birthday paradox: the √N rule</h4>
        <p>
          With 23 people in a room there's a 50% chance that <em>some</em> two share a birthday. But you'd need about 253 people for a
          50% chance that someone shares <em>your</em> birthday. "Any pair" grows much faster than "match this one".
        </p>
        <Box>
          Preimage (Crack/Mine): ≈ N tries
          <br />
          Collision (Twins): ≈ √N tries
          <br />
          For N = 4,096: ≈ 4,096 vs ≈ 64–80
        </Box>
        <h4 className="font-semibold mt-3">The n-bit rule</h4>
        <p>
          For an n-bit hash, a preimage takes about <M>2ⁿ</M> tries and a collision about <M>2ⁿᐟ²</M>. Three hex chars = 12 bits:{' '}
          <M>2¹² = 4,096</M> and <M>2⁶ = 64</M>.
        </p>
        <h4 className="font-semibold mt-3">Inside SHA-256 (high level)</h4>
        <p>
          The message is padded, split into 512-bit blocks, and each block goes through 64 rounds of nonlinear mixing using XOR, AND,
          bit rotations and addition mod 2³². The output is 256 bits (64 hex characters).
        </p>
      </>
    ),
    broke: (
      <p>
        The scrambling was great, but the output was too short. 4,096 outputs can be searched by brute force in a moment, and
        collisions show up after only a few dozen tries.
      </p>
    ),
    real: (
      <p>
        Output size and design both matter. MD5 is broken: collisions can be made on purpose. SHA-1 was broken in practice in 2017 by
        the SHAttered attack, which produced two different files with the same SHA-1 hash. SHA-256 is still considered secure.
      </p>
    ),
    patch: (
      <>
        <p>Full 256-bit SHA-256. Now:</p>
        <Box>
          Crack ≈ 2²⁵⁶ tries
          <br />
          Twins ≈ 2¹²⁸ tries
        </Box>
        <p>Both are impossible, even with every computer on Earth. The hash is secure. So the attacker goes after the passwords.</p>
      </>
    ),
  },
  4: {
    job: (
      <p>
        <strong>Crack:</strong> you have the stolen hashes only. Find passwords that produce them.
      </p>
    ),
    math: (
      <>
        <p>
          Sites store <strong>hashes instead of passwords</strong> so a leaked database doesn't directly reveal anyone's password.
          SHA-256 can't be reversed. But you can hash <em>guesses</em> and compare.
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Brute force:</strong> try every possible password. Hopeless for long ones.
          </li>
          <li>
            <strong>Dictionary attack:</strong> try a list of common passwords. People are predictable.
          </li>
          <li>
            <strong>Lookup table:</strong> hash the whole dictionary <em>once</em>, then crack any leaked hash instantly by lookup.{' '}
            <strong>Rainbow tables</strong> are a space-saving version of the same idea.
          </li>
        </ul>
      </>
    ),
    broke: (
      <p>
        SHA-256 didn't fail here. The <em>passwords</em> did. Common passwords sit in every wordlist, and with no salt, one
        precomputed table cracks every user at once. Identical passwords even show up as identical hashes (alice and carol).
      </p>
    ),
    real: (
      <>
        <p>
          In 2012, LinkedIn was breached. It was first reported as 6.5 million password hashes, but in 2016 the full dump revealed
          about 117 million accounts. The passwords were stored as <strong>unsalted SHA-1</strong> hashes, so hundreds of thousands
          were cracked quickly. "linkedin" was the second most common password (172,523 times).
        </p>
        <p className="text-sm">
          Sources:{' '}
          <A href="https://techcrunch.com/2016/05/18/117-million-linkedin-emails-and-passwords-from-a-2012-hack-just-got-posted-online">
            TechCrunch (2016)
          </A>
          {' · '}
          <A href="https://krebsonsecurity.com/2016/05/as-scope-of-2012-breach-expands-linkedin-to-again-reset-passwords-for-some-users/">
            KrebsOnSecurity (2016)
          </A>
        </p>
      </>
    ),
    patch: (
      <p>
        Every user now gets a random <strong>salt</strong>, and HashCorp stores <M>SHA-256(salt + password)</M>.
      </p>
    ),
  },
  5: {
    job: (
      <p>
        <strong>Crack</strong> alice's salted hash. The salt is stored right next to it, so it isn't secret.
      </p>
    ),
    math: (
      <>
        <p>
          A <strong>salt</strong> is a random value, unique per user, stored next to the hash. It isn't secret. Its job is to make every
          user's hash different, even for the same password.
        </p>
        <Box>
          SHA-256("x7Kq" + "sunshine") → c3a682835dc6…
          <br />
          SHA-256("Pz2m" + "sunshine") → 3875dd77c24a…
        </Box>
        <p>
          A <strong>pepper</strong> is an optional extra secret stored separately from the database (for example in app config), so a
          database leak alone isn't enough.
        </p>
        <p>
          <strong>Slow password hashes</strong> such as <strong>bcrypt</strong>, <strong>Argon2id</strong> and{' '}
          <strong>PBKDF2</strong> are deliberately expensive to compute. One login barely notices. An attacker making millions of
          guesses really does.
        </p>
      </>
    ),
    broke: (
      <p>
        Salt didn't make cracking impossible. It killed precomputed tables and forced separate work for every user. But SHA-256 is
        built to be <em>fast</em>, so a wordlist per user is still cheap. That's why SHA-256 alone is too fast for passwords.
      </p>
    ),
    real: (
      <p>
        Real systems should store passwords with a slow, salted password hash such as Argon2id, bcrypt or PBKDF2, never plain or
        merely salted SHA-256.
      </p>
    ),
    patch: (
      <p>
        The final checklist: position matters, nonlinear scrambling, long output, unique salts, slow password hashing, and a password
        that isn't on a list.
      </p>
    ),
  },
  6: {
    job: (
      <p>
        Glitch sends a <strong>commitment</strong>, the hash of a move, before you play. You try to <strong>Crack</strong> it to see
        the move early.
      </p>
    ),
    math: (
      <>
        <p>
          A <strong>commitment scheme</strong> lets you lock in a choice without revealing it. Send <M>hash(choice)</M> now and reveal
          the choice later. Anyone can re-hash it to check you didn't change your mind.
        </p>
        <p>
          It only <em>hides</em> the choice if the input is hard to guess. Three moves means three hashes to try. Adding a long random{' '}
          <strong>nonce</strong> fixes it: <M>hash(nonce + move)</M>.
        </p>
      </>
    ),
    broke: (
      <p>
        Round 1 is Level 4 again in miniature: a tiny input space means a "lookup table" of just three entries. The random nonce works
        like a salt.
      </p>
    ),
    real: (
      <>
        <p>Commitments are used in online games, sealed-bid auctions and many cryptographic protocols.</p>
        <h4 className="font-semibold mt-3">What we didn't cover</h4>
        <p>
          <strong>Length-extension attacks:</strong> a quirk of SHA-256's design lets an attacker who knows <M>SHA-256(secret +
          message)</M> compute the hash of a longer message without knowing the secret. It broke Flickr's API in 2009. The fix is{' '}
          <strong>HMAC</strong>, a construction built for keyed hashing.
        </p>
      </>
    ),
    patch: <p>You've finished every level. Nice work, Certified Hash Breaker!</p>,
  },
}

export const GLOSSARY: [string, string][] = [
  ['Hash', 'A function that turns any input into a short, fixed-size output, always the same for the same input.'],
  ['Digest', 'The output of a hash function. Also called "the hash".'],
  ['Preimage', 'An input that produces a given hash. Finding one = Crack.'],
  ['Second preimage', 'A different input with the same hash as a given input. Finding one = Forge.'],
  ['Collision', 'Any two different inputs with the same hash. Finding one = Twins.'],
  ['Modular arithmetic', 'Arithmetic that wraps around, like a clock. a mod m is the remainder after dividing by m.'],
  ['Modular inverse', 'a⁻¹ mod m is the number with a·a⁻¹ ≡ 1 (mod m). It exists when gcd(a, m) = 1.'],
  ['Birthday paradox', 'Collisions show up after about √N tries, far sooner than the ~N needed to hit one specific value.'],
  ['Avalanche effect', 'Changing one input bit flips about half the output bits, unpredictably.'],
  ['Salt', 'A random, per-user value mixed into the password before hashing. Not secret. Kills lookup tables.'],
  ['Lookup / rainbow table', 'A precomputed list of hashes of likely passwords, so cracking becomes a quick lookup.'],
  ['Slow hash (bcrypt / Argon2)', 'A password hash designed to be expensive, making each guess costly for attackers.'],
]
