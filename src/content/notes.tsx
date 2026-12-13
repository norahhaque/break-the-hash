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
          This is a <strong>pre-image attack</strong>, you're only given a hash and you have to find any input that produces it. A
          secure hash is supposed to be <strong>pre-image resistant</strong>, which means this should be practically impossible.
        </p>
        <p>
          The word "any" is the important part. A login never actually checks your password, it hashes whatever you typed and
          compares that to the hash it has stored, so any input with the right hash gets you in!
        </p>
      </>
    ),
    math: (
      <>
        <p>
          A <strong>hash function</strong> takes an input of any length and turns it into a short output of a fixed size, which is
          called the hash or the <strong>digest</strong>. It's also <strong>deterministic</strong>, meaning the same input always gives
          the same hash.
        </p>
        <p>
          Hashes show up all over the place, sites use them to store passwords, downloads use them to prove a file wasn't changed, Git
          uses them to name every commit, and blockchains use them to link blocks together.
        </p>
        <Box>Doorman hash = the value of the first letter (A = 1 … Z = 26)</Box>
        <p>
          So <M>SECRET → 19</M>, but <M>SANDWICH → 19</M> as well, since they both start with S.
        </p>
      </>
    ),
    broke: (
      <p>
        This hash ignored almost everything you typed, so there were only 26 possible hashes, and you could pick whichever one you
        wanted just by choosing the first letter. Any word starting with S opens the door.
      </p>
    ),
    real: (
      <p>
        Real sites store the hash of your password instead of the password itself, and when you log in they hash what you typed and
        compare the two. That's exactly why "any matching input works" is so dangerous, an attacker never needs your real password,
        just something that hashes the same.
      </p>
    ),
    patch: (
      <p>
        HashCorp now uses every letter, the new hash adds up the values of all the letters in the word. Surely that's enough?
      </p>
    ),
  },
  1: {
    job: (
      <>
        <p>
          This is a <strong>second pre-image attack</strong>, you're given a specific input and you have to find a different input that
          has the same hash.
        </p>
        <p>
          Being handed the original actually helps the attacker, because you can study it and make small changes that keep the hash the
          same, instead of searching from scratch.
        </p>
      </>
    ),
    math: (
      <>
        <Box>Letter Sum hash = c₁ + c₂ + c₃ + …</Box>
        <p>
          <M>SILENT = 19 + 9 + 12 + 5 + 14 + 20 = 79</M>. Since addition doesn't care about order, every rearrangement of the same
          letters adds up to the same total, so <M>LISTEN</M>, <M>TINSEL</M> and <M>ENLIST</M> all hash to 79 too.
        </p>
        <p>
          You can also trade value between letters, if you raise one letter by 1 and lower another by 1 the total doesn't move, so{' '}
          <M>SILENT → THLENT</M> (S + 1 = T and I − 1 = H) still gives 79.
        </p>
      </>
    ),
    broke: (
      <p>
        This hash completely ignores position, it only cares which letters show up and not where they are. A secure hash has to care
        about where every letter sits.
      </p>
    ),
    real: (
      <p>
        Software sites often publish the hash of their installer so you can check that your download wasn't tampered with. If an
        attacker could build a harmful installer with the same hash as the real one, that check would happily approve it, and that's
        exactly a second pre-image attack.
      </p>
    ),
    patch: (
      <>
        <p>Each letter now gets multiplied by its position, and only the remainder after dividing by 29 is kept.</p>
        <Box>hash = (1·c₁ + 2·c₂ + 3·c₃ + …) mod 29</Box>
      </>
    ),
  },
  2: {
    job: (
      <p>
        The first two puzzles are <strong>pre-image attacks</strong>, you're given a hash and have to find any word that produces it.
        The third is a <strong>second pre-image attack</strong>, you're given CAT and have to find a different word with the same hash.
      </p>
    ),
    math: (
      <>
        <h4 className="font-semibold mt-2">Clock arithmetic</h4>
        <p>
          <M>a mod m</M> is the remainder you get after dividing a by m, and it wraps around like a clock does, so 30 mod 29 = 1 and 58
          mod 29 = 0. When two numbers leave the same remainder we say they're <strong>congruent</strong>, written{' '}
          <M>a ≡ b (mod m)</M>.
        </p>
        <h4 className="font-semibold mt-3">Modular inverses</h4>
        <p>
          You can't really "divide by 3" in mod 29, but you can multiply by the number that undoes 3, which is called its inverse,{' '}
          <M>3⁻¹</M>, and it's the number where <M>3 · 3⁻¹ ≡ 1</M>. Since <M>3 × 10 = 30 ≡ 1</M>, the inverse of 3 is 10.
        </p>
        <p>
          A number only has an inverse mod m when <M>gcd(a, m) = 1</M>, and since 29 is prime, every weight from 1 to 28 has one!
        </p>
        <h4 className="font-semibold mt-3">Worked example, 7⁻¹ mod 29 with extended Euclid</h4>
        <Box>
          29 = 4·7 + 1 &nbsp;→&nbsp; 1 = 29 − 4·7
          <br />
          so −4·7 ≡ 1 (mod 29)
          <br />
          7⁻¹ ≡ −4 ≡ 25 &nbsp;&nbsp; check: 7·25 = 175 = 6·29 + 1
        </Box>
        <h4 className="font-semibold mt-3">Solving the first puzzle</h4>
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
          This hash is <strong>linear</strong>, it only multiplies and adds, so if you fix every letter but one you're left with a single
          equation with one unknown, and inverses solve that right away.
        </p>
        <p>
          The CAT puzzle works the same way. Changing C to D adds 1 to the total, so the last letter has to change by some amount e where{' '}
          <M>3e ≡ −1</M>, which gives <M>e ≡ 10·(−1) ≡ −10</M>. T minus 10 is J, so <M>DAJ</M> works.
        </p>
      </>
    ),
    real: (
      <p>
        Simple checksums, the kind used to catch typos and transmission errors, are linear in exactly this way. They're great at
        catching accidents, but useless against an attacker, who can just solve for whatever value fixes the total.
      </p>
    ),
    patch: (
      <p>
        HashCorp swaps the algebra for a real hash, <strong>SHA-256</strong>, but to save space they only keep the first 3 characters.
        Each character is one of 16 hex symbols, so that's 16 × 16 × 16 = 4,096 possible hashes.
      </p>
    ),
  },
  3: {
    job: (
      <>
        <p>
          The first puzzle is a <strong>partial pre-image</strong>, also called mining, where you look for an input whose hash starts with
          a certain pattern. Bitcoin miners do exactly this, searching for a block whose hash starts with lots of zeros.
        </p>
        <p>
          The second is a <strong>collision attack</strong>, where you're given nothing at all and just have to find any two different
          inputs with the same hash.
        </p>
      </>
    ),
    math: (
      <>
        <h4 className="font-semibold">Hexadecimal</h4>
        <p>
          SHA-256 writes its output in hex, which uses 16 symbols (0 to 9 and then a to f) instead of the usual 10 digits. Each hex
          character stands for 4 bits, so 3 characters are 12 bits, and that gives 16³ = 2¹² = 4,096 possible values.
        </p>
        <h4 className="font-semibold mt-3">Avalanche effect</h4>
        <p>
          If you change one letter of the input, about half of SHA-256's 256 output bits flip, in a pattern that looks completely random.
          There's no equation connecting the input to the output, so algebra is useless and guessing is the only thing left.
        </p>
        <h4 className="font-semibold mt-3">Pigeonhole principle</h4>
        <p>
          There are infinitely many possible inputs but only 4,096 three-character hashes, so collisions have to exist, the only question
          is how fast you can find one.
        </p>
        <h4 className="font-semibold mt-3">Birthday paradox, the √N rule</h4>
        <p>
          In a room of just 23 people there's a 50% chance that some two of them share a birthday, but you'd need about 253 people for a
          50% chance that someone shares your birthday. Matching any pair gets likely much faster than matching one specific thing.
        </p>
        <Box>
          Pre-image (or mining): ≈ N tries
          <br />
          Collision: ≈ √N tries
          <br />
          For N = 4,096: ≈ 4,096 vs ≈ 64–80
        </Box>
        <h4 className="font-semibold mt-3">The n-bit rule</h4>
        <p>
          For a hash with n bits, a pre-image takes about <M>2ⁿ</M> tries and a collision takes about <M>2ⁿᐟ²</M>. Three hex characters
          are 12 bits, so that's <M>2¹² = 4,096</M> and <M>2⁶ = 64</M>.
        </p>
        <h4 className="font-semibold mt-3">Inside SHA-256, roughly</h4>
        <p>
          The message gets padded and split into 512-bit blocks, and each block goes through 64 rounds of mixing that use XOR, AND, bit
          rotations and addition mod 2³². What comes out is 256 bits, which is 64 hex characters.
        </p>
      </>
    ),
    broke: (
      <p>
        The scrambling was great, the problem was that the output was way too short. 4,096 hashes can be searched by brute force in a
        moment, and collisions show up after only a few dozen tries!
      </p>
    ),
    real: (
      <p>
        Both the output size and the design matter. MD5 is broken, people can make collisions on purpose, and SHA-1 was broken in
        practice in 2017 by the SHAttered attack, which made two different files with the same SHA-1 hash. SHA-256 is still considered
        secure.
      </p>
    ),
    patch: (
      <>
        <p>HashCorp now keeps the full SHA-256 hash, all 64 characters, so now:</p>
        <Box>
          Pre-image ≈ 2²⁵⁶ tries
          <br />
          Collision ≈ 2¹²⁸ tries
        </Box>
        <p>
          Both are impossible, even with every computer on Earth working together, so the hash itself is finally safe, and next we go
          after the passwords people chose instead.
        </p>
      </>
    ),
  },
  4: {
    job: (
      <p>
        This is a <strong>pre-image attack</strong> again, all you have are the stolen hashes, and you need to find passwords that
        produce them.
      </p>
    ),
    math: (
      <>
        <p>
          Sites store hashes instead of passwords so that a leaked database doesn't directly give away anyone's password. SHA-256 can't
          be reversed, but nothing stops you from hashing your own guesses and comparing them.
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Brute force</strong> means trying every possible password, which is hopeless for long ones.
          </li>
          <li>
            <strong>A dictionary attack</strong> means trying a list of common passwords, and it works because people are predictable.
          </li>
          <li>
            <strong>A lookup table</strong> means hashing the whole dictionary once, and then cracking any leaked hash instantly just by
            looking it up. <strong>Rainbow tables</strong> are a space-saving version of the same idea.
          </li>
        </ul>
      </>
    ),
    broke: (
      <p>
        SHA-256 didn't fail here, the passwords did. Common passwords are in every wordlist, and with no salt, one table built ahead of
        time cracks every user at once. Identical passwords even show up as identical hashes, which is how alice and carol gave
        themselves away.
      </p>
    ),
    real: (
      <>
        <p>
          In 2012 LinkedIn was breached, and while it was first reported as 6.5 million password hashes, the full dump that came out in
          2016 covered about 117 million accounts. The passwords were stored as unsalted SHA-1 hashes, so hundreds of thousands of them
          were cracked quickly, and "linkedin" itself was the second most common password, used 172,523 times!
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
        Every user now gets their own random <strong>salt</strong>, and HashCorp stores <M>SHA-256(salt + password)</M>.
      </p>
    ),
  },
  5: {
    job: (
      <p>
        This is a <strong>pre-image attack</strong> on a salted hash, you need to find alice's password even though it was salted. The
        salt is stored right next to her hash, so it isn't a secret.
      </p>
    ),
    math: (
      <>
        <p>
          A <strong>salt</strong> is a random value that's different for every user and stored right next to their hash. It isn't
          secret, its whole job is to make every user's hash different, even when two people pick the same password.
        </p>
        <Box>
          SHA-256("x7Kq" + "sunshine") → c3a682835dc6…
          <br />
          SHA-256("Pz2m" + "sunshine") → 3875dd77c24a…
        </Box>
        <p>
          A <strong>pepper</strong> is an optional extra secret that's kept separately from the database, for example in the app's
          settings, so that leaking the database alone isn't enough.
        </p>
        <p>
          <strong>Slow password hashes</strong> like <strong>bcrypt</strong>, <strong>Argon2id</strong> and <strong>PBKDF2</strong> are
          built to be expensive to compute on purpose. A single login barely notices the wait, but an attacker making millions of guesses
          really does.
        </p>
      </>
    ),
    broke: (
      <p>
        Salt didn't make cracking impossible, it made tables built ahead of time useless and forced separate work for every user. But
        SHA-256 is designed to be fast, so running a wordlist for each user is still cheap, which is why SHA-256 on its own is too fast
        for passwords.
      </p>
    ),
    real: (
      <>
        <p>
          Real systems should store passwords with a slow, salted password hash like Argon2id, bcrypt or PBKDF2, and never with plain or
          even salted SHA-256.
        </p>
        <h4 className="font-semibold mt-3">Something we didn't cover</h4>
        <p>
          A quirk of SHA-256's design, called a <strong>length-extension attack</strong>, lets someone who knows{' '}
          <M>SHA-256(secret + message)</M> work out the hash of a longer message without ever knowing the secret. It broke Flickr's API
          in 2009, and the fix is <strong>HMAC</strong>, a way of using hashes that's built for mixing in a secret key.
        </p>
      </>
    ),
    patch: (
      <p>
        That's the whole checklist, position has to matter, the scrambling has to be nonlinear, the output has to be long, every user
        needs their own salt, password hashing should be slow, and your password shouldn't be on any list!
      </p>
    ),
  },
}

export const GLOSSARY: [string, string][] = [
  ['Hash', 'A function that turns any input into a short output of a fixed size, and always gives the same output for the same input.'],
  ['Digest', 'The output of a hash function, which is usually just called "the hash".'],
  ['Pre-image resistance', "If all you have is a hash, it should be practically impossible to find an input that produces it, so the hash is one-way."],
  ['Second pre-image resistance', 'If you have one input, it should be practically impossible to find a different input with the same hash.'],
  ['Collision resistance', 'It should be practically impossible to find any two different inputs that have the same hash.'],
  ['Modular arithmetic', 'Arithmetic that wraps around like a clock, where a mod m is the remainder after dividing a by m.'],
  ['Modular inverse', 'The number a⁻¹ where a·a⁻¹ ≡ 1 (mod m), which only exists when gcd(a, m) = 1.'],
  ['Hexadecimal', 'A way of writing numbers with 16 symbols, 0 to 9 and then a to f, where each character stands for 4 bits.'],
  ['Birthday paradox', 'Collisions show up after about √N tries, which is way sooner than the roughly N tries it takes to hit one specific value.'],
  ['Avalanche effect', 'Changing a single bit of the input flips about half the bits of the output, in a way nobody can predict.'],
  ['Salt', "A random value that's different for every user and mixed into the password before hashing. It isn't secret, but it makes lookup tables useless."],
  ['Lookup / rainbow table', 'A list of hashes of likely passwords made ahead of time, so cracking a stolen hash becomes a quick lookup.'],
  ['Slow hash (bcrypt / Argon2)', 'A password hash designed to be expensive to compute, so every guess costs an attacker real time.'],
]
