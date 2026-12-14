export type ChallengeType = 'preimage' | 'second' | 'collision' | 'partial'

export interface MachineSkin {
  name: string
  body: string // fill colours
  trim: string
  accent: string
  extraGear?: boolean
  badge?: string
}

export interface LevelMeta {
  id: number
  title: string
  short: string
  types: ChallengeType[]
  learned: string[]
  /** Introduces the NEXT level's hash. */
  patch?: { title: string; text: string; detail?: string }
  skin: MachineSkin
}

/** The cryptographic concept each level teaches, shown on its complete screen. */
export interface Concept {
  name: string
  definition?: string
  /** Paragraphs; a { def } entry is shown highlighted like the definition, for a second key idea. */
  how: (string | { def: string })[]
  rule: string
}

export const CONCEPTS: Record<number, Concept> = {
  0: {
    name: 'Pre-image resistance',
    definition:
      "A secure hash should be one-way, meaning that if all you have is the hash, it should be practically impossible to find any input that produces it.",
    how: [
      "You were only given the hash 19, and you found an input that matches it in a few seconds, since this hash only looks at the first letter and any word starting with S works.",
      "An input that produces a given hash is called a pre-image, and you never needed the real password, SECRET, because the door only checks whether the hashes match.",
      "With only 26 possible hashes, finding a pre-image was never going to be hard.",
    ],
    rule: 'A good hash has to depend on the whole input, and it needs far too many possible outputs for anyone to guess.',
  },
  1: {
    name: 'Second pre-image resistance',
    definition:
      "If someone gives you one input, it should be practically impossible to find a different input that has the same hash.",
    how: [
      "You were given SILENT, which hashes to 79, and you found a different word with the same hash, which is called a second pre-image.",
      "Adding up letter values doesn't care about order, so any rearrangement like LISTEN or TINSEL adds up to the same total. You could also raise one letter by 1 and lower another by 1, like turning SILENT into THLENT, and the total stays the same.",
    ],
    rule: 'A good hash has to care about where each letter is, not just which letters show up.',
  },
  2: {
    name: 'Pre-image and second pre-image resistance, broken with algebra',
    how: [
      "This hash only multiplies and adds, which makes it linear, so if you fix every letter except one you're left with a single equation with one unknown. For CA_ that's 5 + 3x ≡ 7 (mod 29), which simplifies to 3x ≡ 2.",
      "You can't really divide in mod 29, so to get rid of the 3 you multiply by its inverse instead, which the extended Euclidean algorithm finds for you. The inverse of 3 is 10, since 3 × 10 = 30 and that's 1 more than 29, so x ≡ 2 × 10 = 20, which is T.",
      "That same trick solved every puzzle, the two pre-images and the second pre-image of CAT, and since 29 is prime every position weight has an inverse, so there was always a way in.",
    ],
    rule: 'A good hash has to be nonlinear, so that no equation can lead from the hash back to the input.',
  },
  3: {
    name: 'Collision resistance',
    definition: 'It should be practically impossible to find any two different inputs that have the same hash.',
    how: [
      "SHA-256 scrambles everything so thoroughly that changing one letter changes about half the bits, which is called the avalanche effect, so there was no algebra to do. The weakness was that HashCorp only kept the first 3 hex characters.",
      "Each hex character is one of 16 symbols, 0 to 9 and then a to f, so 3 of them only give 16 × 16 × 16 = 4,096 possible hashes.",
      "Mining a hash that starts with 000, which is a partial pre-image, took around 4,096 guesses, but finding any two words with the same hash, which is a collision, only took around 80. That's the birthday paradox, matching any pair takes about √N tries while matching one specific target takes about N.",
    ],
    rule: 'A good hash needs a long output. Full SHA-256 has 2²⁵⁶ possible hashes, so finding a collision would take around 2¹²⁸ tries, which no computer could ever finish.',
  },
  4: {
    name: 'Dictionary attacks and salt',
    definition:
      "A dictionary attack is when you take a list of passwords people commonly use, hash every one of them yourself, and check whether any of those hashes show up in a stolen database.",
    how: [
      "SHA-256 has all three properties of a good hash and you never broke it! You didn't need to, because pre-image resistance only protects inputs that are hard to guess and passwords like “sunshine” and “123456” are on every list.",
      "Because the same password always gives the same hash, you only had to hash the list once to build a lookup table and that one table cracked every user at the same time. It also gave away that alice and carol share a password, since their hashes were identical.",
      {
        def: "A salt is a short random string that the site generates for each user and sticks onto the front of their password before hashing, so the site stores hash(salt + password) instead of just hash(password).",
      },
      "The salt is saved right next to the hash and isn't a secret, its only job is to make every user's hash different and that's what fixes the problem above.",
      "With a salt, two users with the same password end up with completely different hashes and a lookup table built ahead of time is useless because it would have to be rebuilt separately for every single salt.",
    ],
    rule: "Hashing passwords isn't enough on its own, every user also needs their own random salt so one lookup table can't crack everyone at once.",
  },
  5: {
    name: 'Salting and slow hashing',
    definition:
      "A salt is a random string stored next to each user's password hash and mixed into the password before hashing, so that the same password gives a different hash for every user.",
    how: [
      "The salt isn't secret, but it made every hash in the database different, so the lookup table from last level matched nothing, and alice and carol no longer looked like they shared a password.",
      "Salt doesn't stop guessing though. You still cracked alice by going through the whole list again with her salt attached, the difference is that all that work only counts for her, and carol would need a completely separate run with her own salt.",
      "That's why sites also use slow password hashes like bcrypt and Argon2, which make every single guess expensive, so a list that takes milliseconds to check with SHA-256 can take days.",
    ],
    rule: "Store passwords with a salt and a slow password hash, and pick a password that isn't on any list, like eve did.",
  },
  6: {
    name: 'Commitments',
    how: [
      "Sending the hash of your move first is called a commitment, it locks in your choice without showing it, and revealing the move afterwards lets anyone check that it never changed.",
      "With only three possible moves you could just hash all of them, so pre-image resistance wasn't protecting anything.",
      "Adding a long random nonce, which works a lot like a salt, made the input impossible to guess, so the commitment finally kept Glitch's move hidden.",
    ],
    rule: "A hash can only hide an input that's hard to guess.",
  },
}

export const SKINS: Record<number, MachineSkin> = {
  0: { name: 'Doorbot Mk.0', body: '#F6CE7F', trim: '#111233', accent: '#FFFFFF' },
  1: { name: 'Adder Mk.1', body: '#F6B9D7', trim: '#111233', accent: '#FFFFFF' },
  2: { name: 'Modulo Mk.2', body: '#7DB7A2', trim: '#111233', accent: '#F6CE7F', badge: 'mod 29' },
  3: { name: 'Scrambler Mk.3', body: '#C2E1FC', trim: '#111233', accent: '#F6CE7F', extraGear: true, badge: '3 chars' },
  4: { name: 'SHA-256 Pro', body: '#857ACA', trim: '#111233', accent: '#F6CE7F', extraGear: true, badge: '256-bit' },
  5: { name: 'SHA-256 + Salt', body: '#C2E1FC', trim: '#111233', accent: '#7DB7A2', extraGear: true, badge: 'salted' },
  6: { name: "Glitch's Committer", body: '#3b2f5c', trim: '#ff6fae', accent: '#8ee3c3', extraGear: true, badge: 'commit' },
}

export const LEVELS: LevelMeta[] = [
  {
    id: 0,
    title: 'The Doorman',
    short: 'Doorman',
    types: ['preimage'],
    learned: [
      'A login only checks the hash, so any input with the right hash gets in, and you never needed the real password.',
      'This hash ignored almost everything you typed, since only the first letter mattered.',
    ],
    patch: { title: 'Security patch v1', text: 'From now on every letter counts.', detail: 'The new hash adds up the value of every letter, where A = 1 and Z = 26.' },
    skin: SKINS[0],
  },
  {
    id: 1,
    title: 'Letter Sum',
    short: 'Letter Sum',
    types: ['second'],
    learned: [
      'Adding letters up ignores their order, so every rearrangement of a word gets the same hash.',
      'Moving value from one letter to another, like +1 on one and −1 on another, keeps the total the same too.',
    ],
    patch: {
      title: 'Security patch v2',
      text: 'Each letter now gets multiplied by its position, and we only keep the remainder after dividing by 29.',
      detail: 'hash = (1·c₁ + 2·c₂ + 3·c₃ + …) mod 29',
    },
    skin: SKINS[1],
  },
  {
    id: 2,
    title: 'Weighted mod 29',
    short: 'Mod 29',
    types: ['preimage', 'preimage', 'second'],
    learned: [
      'A hash that only multiplies and adds is just an equation, and equations can be solved.',
      'Modular inverses let you "divide" in mod 29, and since 29 is prime there was always an inverse to use.',
    ],
    patch: {
      title: 'Security patch v3',
      text: 'We replaced the math with SHA-256, a real hash, but to save space we only keep the first 3 characters of it.',
      detail: 'Each character is one of 16 hex symbols, so that is 16 × 16 × 16 = 4,096 possible hashes.',
    },
    skin: SKINS[2],
  },
  {
    id: 3,
    title: 'The Scrambler',
    short: 'Scrambler',
    types: ['partial', 'collision'],
    learned: [
      'Good scrambling makes algebra useless, but a short output can still be guessed.',
      'Hitting a specific hash takes about N tries, while finding any collision only takes about √N.',
    ],
    patch: {
      title: 'Security patch v4',
      text: 'We now keep the full SHA-256 hash, all 64 characters.',
      detail: 'That makes the hash itself safe, so next time we go after the passwords people chose instead.',
    },
    skin: SKINS[3],
  },
  {
    id: 4,
    title: 'The Leak',
    short: 'The Leak',
    types: ['preimage'],
    learned: [
      "Even a perfect hash can't protect a password that's easy to guess.",
      'Without salt, one lookup table cracks everyone at once, and matching hashes give away matching passwords.',
    ],
    patch: { title: 'Security patch v5', text: 'Every user now gets their own random salt, and we hash the salt and password together.' },
    skin: SKINS[4],
  },
  {
    id: 5,
    title: 'Salt',
    short: 'Salt',
    types: ['preimage'],
    learned: [
      'Salt makes lookup tables useless and hides when two people share a password.',
      'Slow hashing makes every guess expensive, and a strong password still matters, eve was never cracked.',
    ],
    skin: SKINS[5],
  },
  {
    id: 6,
    title: 'Rock, Paper, Hash',
    short: 'Bonus',
    types: ['preimage'],
    learned: [
      'With only three possible moves, even SHA-256 hid nothing.',
      'Adding a long random nonce, a lot like a salt, is what made the commitment actually hide the move.',
    ],
    skin: SKINS[6],
  },
]

export const TYPE_INFO: Record<ChallengeType, { label: string; long: string; def: string; color: string }> = {
  preimage: {
    label: 'Pre-image',
    long: 'Pre-image resistance (one-way)',
    def: "You're given only a hash. Find ANY input that produces it. A secure hash makes this practically impossible.",
    color: 'bg-peach-200 text-peach-800 border-peach-300',
  },
  second: {
    label: 'Second pre-image',
    long: 'Second pre-image resistance',
    def: "You're given one input. Find a DIFFERENT input with the same hash. A secure hash makes this practically impossible.",
    color: 'bg-butter-200 text-butter-700 border-butter-300',
  },
  collision: {
    label: 'Collision',
    long: 'Collision resistance',
    def: "You're given nothing. Find ANY two different inputs with the same hash. A secure hash makes this practically impossible.",
    color: 'bg-mint-200 text-mint-800 border-mint-300',
  },
  partial: {
    label: 'Partial pre-image',
    long: 'Partial pre-image (mining)',
    def: 'Find an input whose hash starts with a pattern, like Bitcoin mining. An easier version of a pre-image.',
    color: 'bg-lav-200 text-lav-900 border-lav-300',
  },
}
