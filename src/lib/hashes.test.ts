import { describe, it, expect } from 'vitest'
import {
  clean, letters, firstLetterHash, sumHash, weightedMod29, mod, modInverse,
  sha256Hex, truncHash, bitDiff, solveLast, randomWord,
} from './hashes'

describe('letters / clean', () => {
  it('uppercases and strips non A–Z', () => {
    expect(clean('Hi, there 42!')).toBe('HITHERE')
    expect(letters('abz')).toEqual([1, 2, 26])
    expect(letters('  ')).toEqual([])
  })
})

describe('firstLetterHash', () => {
  it('uses only the first letter', () => {
    expect(firstLetterHash('SECRET')).toBe(19)
    expect(firstLetterHash('sandwich')).toBe(19)
    expect(firstLetterHash('123 apple')).toBe(1)
    expect(firstLetterHash('')).toBe(0)
  })
})

describe('sumHash', () => {
  it.each(['SILENT', 'LISTEN', 'TINSEL', 'THLENT'])('%s = 79', (w) => {
    expect(sumHash(w)).toBe(79)
  })
})

describe('weightedMod29', () => {
  const cases: [string, number][] = [
    ['CAT', 7], ['DAJ', 7], ['ABV', 13], ['LISTEN', 15], ['SILENT', 22], ['DOG', 26], ['BEY', 0], ['CCI', 7],
  ]
  it.each(cases)('%s = %i', (w, h) => expect(weightedMod29(w)).toBe(h))
})

describe('mod', () => {
  it('is always non-negative', () => {
    expect(mod(-1, 29)).toBe(28)
    expect(mod(-30, 29)).toBe(28)
    expect(mod(58, 29)).toBe(0)
    expect(mod(7, 29)).toBe(7)
  })
})

describe('modInverse mod 29', () => {
  it.each([[3, 10], [5, 6], [7, 25], [2, 15]])('%i⁻¹ = %i', (a, inv) => {
    const r = modInverse(a, 29)
    expect(r.inverse).toBe(inv)
    expect(mod(a * inv, 29)).toBe(1)
  })
  it('every 1..28 has an inverse because 29 is prime', () => {
    for (let a = 1; a < 29; a++) expect(mod(a * (modInverse(a, 29).inverse as number), 29)).toBe(1)
  })
  it('reports no inverse when gcd ≠ 1', () => {
    expect(modInverse(4, 8).inverse).toBeNull()
    expect(modInverse(0, 29).inverse).toBeNull()
  })
  it('returns Euclid steps', () => {
    const r = modInverse(7, 29)
    expect(r.steps[0]).toEqual({ a: 29, b: 7, q: 4, r: 1 })
  })
})

describe('sha256Hex', () => {
  it('matches known vectors', () => {
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    expect(sha256Hex('password').startsWith('5e884898da28')).toBe(true)
    expect(sha256Hex('sunshine').startsWith('a941a4c4fd0c')).toBe(true)
    expect(sha256Hex('123456').startsWith('8d969eef6eca')).toBe(true)
    expect(sha256Hex('qwerty').startsWith('65e84be33532')).toBe(true)
    expect(sha256Hex('x7Kq' + 'sunshine').startsWith('c3a682835dc6')).toBe(true)
    expect(sha256Hex('Pz2m' + 'sunshine').startsWith('3875dd77c24a')).toBe(true)
  })
  it('matches crypto.subtle (WebCrypto)', async () => {
    for (const s of ['abc', 'sunshine', 'héllo wörld 🔐', '', 'x'.repeat(1000)]) {
      const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
      expect(sha256Hex(s)).toBe(hex)
    }
  })
})

describe('truncHash', () => {
  it('hashes the cleaned uppercase input', () => {
    expect(truncHash('a b c', 3)).toBe(sha256Hex('ABC').slice(0, 3))
    expect(truncHash('hello', 64)).toBe(sha256Hex('HELLO'))
  })
})

describe('bitDiff', () => {
  it('counts differing bits', () => {
    expect(bitDiff('00', 'ff')).toBe(8)
    expect(bitDiff(sha256Hex('hello'), sha256Hex('hellp'))).toBe(131)
  })
})

describe('solveLast (Level 2 equation helper)', () => {
  it('2a: CA_ with target 7 → T', () => {
    const s = solveLast('CA', 7)
    expect(s).toMatchObject({ known: 5, weight: 3, rhs: 2, inverse: 10, x: 20, letter: 'T' })
  })
  it('2b: AB_ with target 13 → V', () => {
    expect(solveLast('AB', 13).letter).toBe('V')
  })
  it('2c: DA_ with target 7 → J', () => {
    expect(solveLast('DA', 7).letter).toBe('J')
  })
  it('reports non-letter solutions', () => {
    // BE + x·3 ≡ 0 → x = 25 (Y) ; find a prefix whose solution is 0/27/28
    const s = solveLast('A', 1) // 1 + 2x ≡ 1 → x ≡ 0
    expect(s.x).toBe(0)
    expect(s.letter).toBeNull()
  })
})

describe('Level 3 search sanity', () => {
  it('random search finds 1-char prefix "0" quickly and collisions in 3 hex chars', () => {
    let tries = 0
    while (truncHash(randomWord(), 1) !== '0') tries++
    expect(tries).toBeLessThan(1000)
    const seen = new Map<string, string>()
    let found = false
    for (let i = 0; i < 2000 && !found; i++) {
      const w = randomWord()
      const h = truncHash(w, 3)
      const prev = seen.get(h)
      if (prev && prev !== w) found = true
      else seen.set(h, w)
    }
    expect(found).toBe(true)
  })
})
