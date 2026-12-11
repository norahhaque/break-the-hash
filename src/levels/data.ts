import { sha256Hex } from '../lib/hashes'

/** Narrative "real passwords". Hashes are COMPUTED from these, never hardcoded. */
export const USERS = [
  { name: 'alice', password: 'sunshine', salt: 'x7Kq' },
  { name: 'bob', password: '123456', salt: 'Qm4r' },
  { name: 'carol', password: 'sunshine', salt: 'Pz2m' },
  { name: 'dave', password: 'qwerty', salt: 't9Lw' },
  { name: 'erin', password: 'hashcorp', salt: 'Hb3x' },
  // eve: long, random, unique. Not in any list.
  { name: 'eve', password: 'v8#Qm!t2Lr@9zXw$Kp4^', salt: 'Zn8v' },
] as const

export type UserName = (typeof USERS)[number]['name']

export const LEAK = USERS.map((u) => ({ name: u.name, hash: sha256Hex(u.password) }))
export const SALTED = USERS.map((u) => ({ name: u.name, salt: u.salt, hash: sha256Hex(u.salt + u.password) }))

export const WORDLIST = [
  '123456', 'password', '12345678', 'qwerty', '123456789', '12345', '1234', '111111', '1234567', 'dragon',
  '123123', 'baseball', 'abc123', 'football', 'monkey', 'letmein', 'cookie', 'shadow', 'master', '666666',
  'qwertyuiop', '123321', 'mustang', '1234567890', 'michael', '654321', 'superman', '1qaz2wsx', '7777777', 'iloveyou',
  'trustno1', 'princess', 'admin', 'welcome', 'login', 'starwars', 'hello', 'freedom', 'whatever', 'qazwsx',
  'ninja', 'azerty', 'solo', 'passw0rd', 'flower', 'pokemon', 'loveme', 'zaq1zaq1', 'sunshine', 'hashcorp',
]
