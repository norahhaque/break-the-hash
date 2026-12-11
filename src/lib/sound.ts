// Tiny Web Audio blips. Muted by default; the App flips `enabled` from saved settings.
let ctx: AudioContext | null = null
let enabled = false

export function setSoundEnabled(on: boolean) {
  enabled = on
}

function tone(freq: number, dur = 0.06, type: OscillatorType = 'sine', gain = 0.05, delay = 0) {
  if (!enabled) return
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  } catch {
    /* audio not available */
  }
}

export const sfx = {
  type: () => tone(520 + Math.random() * 180, 0.035, 'triangle', 0.03),
  print: () => tone(880, 0.05, 'square', 0.02),
  wrong: () => { tone(220, 0.12, 'sawtooth', 0.03); tone(180, 0.14, 'sawtooth', 0.03, 0.1) },
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'triangle', 0.05, i * 0.08)),
  click: () => tone(660, 0.03, 'sine', 0.03),
}
