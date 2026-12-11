export type ChallengeType = 'crack' | 'forge' | 'twins' | 'mine'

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

export const SKINS: Record<number, MachineSkin> = {
  0: { name: 'Doorbot Mk.0', body: '#ffd3bf', trim: '#e0612c', accent: '#fff7d6' },
  1: { name: 'Adder Mk.1', body: '#ffefad', trim: '#c99a00', accent: '#ffffff' },
  2: { name: 'Modulo Mk.2', body: '#b9f0dc', trim: '#1f9e74', accent: '#fff7d6', badge: 'mod 29' },
  3: { name: 'Scrambler Mk.3', body: '#ddd2ff', trim: '#5b3fc4', accent: '#dcf8ee', extraGear: true, badge: '3 chars' },
  4: { name: 'SHA-256 Pro', body: '#c4b3fb', trim: '#2e1f66', accent: '#ffe27a', extraGear: true, badge: '256-bit' },
  5: { name: 'SHA-256 + Salt', body: '#ede7ff', trim: '#2e1f66', accent: '#8ee3c3', extraGear: true, badge: 'salted' },
  6: { name: "Glitch's Committer", body: '#3b2f5c', trim: '#ff6fae', accent: '#8ee3c3', extraGear: true, badge: 'commit' },
}

export const LEVELS: LevelMeta[] = [
  {
    id: 0,
    title: 'The Doorman',
    short: 'Doorman',
    types: ['crack'],
    learned: [
      'A login only checks the fingerprint (the hash), so ANY input with the right hash gets in.',
      'You never needed the real password.',
      'This hash ignored almost all of its input. Only the first letter mattered.',
    ],
    patch: { title: 'Security patch v1', text: 'We now use EVERY letter.', detail: 'New hash = the sum of all letter values (A=1 … Z=26).' },
    skin: SKINS[0],
  },
  {
    id: 1,
    title: 'Letter Sum',
    short: 'Letter Sum',
    types: ['forge'],
    learned: [
      'Addition ignores order: every anagram has the same sum.',
      'Swapping letter values around (+1 here, −1 there) also keeps the sum.',
      'A secure hash has to care WHERE each letter is.',
    ],
    patch: {
      title: 'Security patch v2',
      text: 'Each letter is now multiplied by its position, and we keep the result mod 29.',
      detail: 'hash = (1·c₁ + 2·c₂ + 3·c₃ + …) mod 29',
    },
    skin: SKINS[1],
  },
  {
    id: 2,
    title: 'Weighted mod 29',
    short: 'Mod 29',
    types: ['crack', 'crack', 'forge'],
    learned: [
      'This hash is linear: only multiply and add. Linear equations can be solved.',
      'Modular inverses let you "divide" mod 29, which broke both Crack and Forge.',
      '29 is prime, so every weight 1–28 has an inverse. No hiding place.',
    ],
    patch: {
      title: 'Security patch v3',
      text: 'We replaced the math with a real scrambler, SHA-256! …but to save space we only keep the first 3 characters.',
      detail: '3 hex characters = 16³ = 4,096 possible hashes.',
    },
    skin: SKINS[2],
  },
  {
    id: 3,
    title: 'The Scrambler',
    short: 'Scrambler',
    types: ['mine', 'twins'],
    learned: [
      'Good scrambling (the avalanche effect) kills algebra. Only guessing is left.',
      'But a short output is still guessable: a preimage takes about N tries.',
      'Collisions take only about √N tries (the birthday paradox).',
    ],
    patch: {
      title: 'Security patch v4',
      text: 'Full 256-bit SHA-256.',
      detail: 'The hash is now secure. So the attacker goes after the passwords instead.',
    },
    skin: SKINS[3],
  },
  {
    id: 4,
    title: 'The Leak',
    short: 'The Leak',
    types: ['crack'],
    learned: [
      "A perfect hash doesn't protect a guessable password.",
      'Precomputed lookup tables make cracking common passwords instant.',
      'Identical passwords give identical hashes, so they give each other away.',
    ],
    patch: { title: 'Security patch v5', text: 'Every user now gets a random salt. We store SHA-256(salt + password).' },
    skin: SKINS[4],
  },
  {
    id: 5,
    title: 'Salt',
    short: 'Salt',
    types: ['crack'],
    learned: [
      'Salt kills precomputed tables and hides identical passwords.',
      'Slow hashing (bcrypt, Argon2) kills fast guessing.',
      'A strong, unique password still matters. Eve was never cracked.',
    ],
    skin: SKINS[5],
  },
  {
    id: 6,
    title: 'Rock, Paper, Hash',
    short: 'Bonus',
    types: ['crack'],
    learned: [
      'A hash only hides an input that is hard to guess.',
      'With only 3 possible moves, even SHA-256 hides nothing.',
      'Adding a long random value (like a salt) fixes it.',
    ],
    skin: SKINS[6],
  },
]

export const TYPE_INFO: Record<ChallengeType, { label: string; long: string; def: string; color: string; icon: string }> = {
  crack: {
    label: 'Crack',
    long: 'Crack (preimage)',
    def: "You're given only a hash. Find ANY input that produces it.",
    color: 'bg-peach-200 text-peach-800 border-peach-300',
    icon: '🔓',
  },
  forge: {
    label: 'Forge',
    long: 'Forge (second preimage)',
    def: "You're given a specific input. Find a DIFFERENT input with the same hash.",
    color: 'bg-butter-200 text-butter-700 border-butter-300',
    icon: '🖋️',
  },
  twins: {
    label: 'Twins',
    long: 'Twins (collision)',
    def: "You're given nothing. Find ANY two different inputs with the same hash.",
    color: 'bg-mint-200 text-mint-800 border-mint-300',
    icon: '👯',
  },
  mine: {
    label: 'Mine',
    long: 'Mine (partial preimage)',
    def: 'Find an input whose hash starts with a pattern (like Bitcoin mining).',
    color: 'bg-lav-200 text-lav-900 border-lav-300',
    icon: '⛏️',
  },
}
