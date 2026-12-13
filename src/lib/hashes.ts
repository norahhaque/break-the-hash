import { sha256 } from "js-sha256";

/** Uppercase and strip everything except A–Z. This is exactly what Levels 0–3 hash. */
export function clean(s: string): string {
  return s.toUpperCase().replace(/[^A-Z]/g, "");
}

/** Letter values: A=1 … Z=26 (after cleaning). */
export function letters(s: string): number[] {
  return [...clean(s)].map((c) => c.charCodeAt(0) - 64);
}

export function letterOf(n: number): string {
  return n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : "?";
}

/** Always non-negative remainder. */
export function mod(a: number, m: number): number {
  return ((a % m) + m) % m;
}

/** Level 0: value of the first letter (0 if there are no letters). */
export function firstLetterHash(s: string): number {
  const v = letters(s);
  return v.length ? v[0] : 0;
}

/** Level 1: sum of letter values. */
export function sumHash(s: string): number {
  return letters(s).reduce((a, b) => a + b, 0);
}

/** Level 2: (1·c1 + 2·c2 + 3·c3 + …) mod 29. */
export function weightedMod29(s: string): number {
  return mod(
    letters(s).reduce((acc, v, i) => acc + (i + 1) * v, 0),
    29,
  );
}

export interface EuclidStep {
  /** a = q·b + r */
  a: number;
  b: number;
  q: number;
  r: number;
}

export interface InverseResult {
  inverse: number | null;
  gcd: number;
  steps: EuclidStep[];
}

/** Modular inverse via the extended Euclidean algorithm. Returns the division steps for display. */
export function modInverse(a: number, m: number): InverseResult {
  const steps: EuclidStep[] = [];
  // We run Euclid on (m, a) so the steps read naturally: 29 = q·a + r …
  let r0 = m;
  let r1 = mod(a, m);
  let t0 = 0;
  let t1 = 1;
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    const rem = r0 - q * r1;
    steps.push({ a: r0, b: r1, q, r: rem });
    [r0, r1] = [r1, rem];
    [t0, t1] = [t1, t0 - q * t1];
  }
  const gcd = r0;
  return { inverse: gcd === 1 ? mod(t0, m) : null, gcd, steps };
}

export function sha256Hex(s: string): string {
  return sha256(s);
}

/** Level 3: first n hex chars of SHA-256 of the cleaned uppercase input. */
export function truncHash(s: string, n: number): string {
  return sha256Hex(clean(s)).slice(0, n);
}

export function hexToBits(hex: string): string {
  return [...hex]
    .map((h) => parseInt(h, 16).toString(2).padStart(4, "0"))
    .join("");
}

export function bitDiff(hexA: string, hexB: string): number {
  const a = hexToBits(hexA);
  const b = hexToBits(hexB);
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function randomWord(len = 5, rand: () => number = Math.random): string {
  let w = "";
  for (let i = 0; i < len; i++) w += ALPHA[Math.floor(rand() * 26)];
  return w;
}

/**
 * Solve the Level 2 equation for the LAST letter:
 *   known + weight·x ≡ target (mod 29)
 * where `prefix` are the earlier letters and the unknown goes in position prefix.length+1.
 */
export function solveLast(prefix: string, target: number) {
  const vals = letters(prefix);
  const known = mod(
    vals.reduce((acc, v, i) => acc + (i + 1) * v, 0),
    29,
  );
  const weight = vals.length + 1;
  const rhs = mod(target - known, 29);
  const inv = modInverse(weight, 29);
  const x = inv.inverse === null ? null : mod(rhs * inv.inverse, 29);
  return {
    known,
    weight,
    rhs,
    inverse: inv.inverse,
    x,
    letter: x !== null && x >= 1 && x <= 26 ? letterOf(x) : null,
  };
}
