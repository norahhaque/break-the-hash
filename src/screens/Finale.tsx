import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'
import Nibble from '../components/Nibble'
import { celebrate } from '../components/ui'
import { useGame } from '../components/game'

const CHECKLIST: [string, string][] = [
  ['Position matters', 'L1'],
  ['Nonlinear scrambling', 'L2'],
  ['Long output', 'L3'],
  ['Unique salts', 'L4–5'],
  ['Slow password hashing', 'L5'],
  ["A password that isn't on a list", 'eve'],
]

function drawCertificate(name: string): string {
  const W = 1200
  const H = 800
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  // Royal blue "slide" with the white outlined card from the title slide.
  g.fillStyle = '#1D21B5'
  g.fillRect(0, 0, W, H)
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
  }
  // dashed white squiggles in two corners
  g.strokeStyle = '#ffffff'
  g.lineWidth = 5
  g.lineCap = 'round'
  g.setLineDash([14, 14])
  g.beginPath()
  g.moveTo(0, 160)
  g.bezierCurveTo(80, 180, 150, 120, 120, 70)
  g.bezierCurveTo(100, 30, 40, 50, 70, 90)
  g.bezierCurveTo(100, 130, 200, 90, 230, 0)
  g.stroke()
  g.beginPath()
  g.moveTo(W, H - 180)
  g.bezierCurveTo(W - 120, H - 200, W - 160, H - 90, W - 90, H - 70)
  g.bezierCurveTo(W - 40, H - 55, W - 60, H - 10, W - 140, H)
  g.stroke()
  g.setLineDash([])

  rr(70, 60, W - 140, H - 120, 44)
  g.fillStyle = '#ffffff'
  g.fill()
  // sky-blue lip on the bottom-left, inside the outline
  g.save()
  g.clip()
  g.fillStyle = '#C2E1FC'
  g.fillRect(70, H - 60 - 16, W - 140, 16)
  g.fillRect(70, 60, 16, H - 120)
  g.restore()
  rr(70, 60, W - 140, H - 120, 44)
  g.lineWidth = 8
  g.strokeStyle = '#111233'
  g.stroke()

  // Nibble (simplified)
  const nx = W / 2
  const ny = 170
  g.fillStyle = '#7DB7A2'
  g.strokeStyle = '#111233'
  g.lineWidth = 5
  g.beginPath()
  g.ellipse(nx, ny, 66, 58, 0, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(nx, ny - 58)
  g.lineTo(nx, ny - 86)
  g.stroke()
  g.fillStyle = '#F6CE7F'
  g.beginPath()
  g.arc(nx, ny - 92, 10, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#141893'
  rr(nx - 46, ny - 26, 92, 58, 28)
  g.fill()
  g.strokeStyle = '#F6CE7F'
  g.lineWidth = 6
  g.lineCap = 'round'
  for (const dx of [-20, 20]) {
    g.beginPath()
    g.arc(nx + dx, ny + 2, 9, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
  }
  g.beginPath()
  g.arc(nx, ny + 12, 10, 0.1 * Math.PI, 0.9 * Math.PI)
  g.stroke()

  g.textAlign = 'center'
  g.fillStyle = '#111233'
  g.font = '64px "Titan One", Jua, sans-serif'
  g.fillText('CERTIFIED HASH BREAKER', W / 2, 315)
  g.font = '30px Jua, sans-serif'
  g.fillText('This certifies that', W / 2, 380)
  g.fillStyle = '#1D21B5'
  g.font = '72px Jua, sans-serif'
  g.fillText(name || 'A Mysterious Hacker', W / 2, 465)
  g.fillStyle = '#111233'
  g.font = '28px Jua, sans-serif'
  g.fillText('broke six hash functions and learned what makes one unbreakable:', W / 2, 530)
  g.font = '24px Jua, sans-serif'
  g.fillStyle = '#276076'
  const items = CHECKLIST.map(([t], i) => `${i + 1}. ${t}`)
  g.fillText(items.slice(0, 3).join('     '), W / 2, 590)
  g.fillText(items.slice(3).join('     '), W / 2, 630)
  g.fillStyle = '#1D21B5'
  g.font = '700 20px Lexend, sans-serif'
  g.letterSpacing = '6px'
  g.fillText('BREAK THE HASH  ·  ' + new Date().toLocaleDateString(), W / 2, 695)
  return c.toDataURL('image/png')
}

export default function Finale({ onMap }: { onMap: () => void }) {
  const { progress, update } = useGame()
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? CHECKLIST.length : 0)
  const id = useId()
  useEffect(() => {
    celebrate()
    if (reduce) return
    const iv = setInterval(() => setShown((s) => (s >= CHECKLIST.length ? s : s + 1)), 550)
    return () => clearInterval(iv)
  }, [reduce])

  const download = async () => {
    try {
      await document.fonts?.ready
    } catch {
      /* ignore */
    }
    const url = drawCertificate(progress.name.trim())
    const a = document.createElement('a')
    a.href = url
    a.download = 'certified-hash-breaker.png'
    a.click()
  }

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pb-16 space-y-5">
      <div className="text-center pb-2">
        <Nibble mood="celebrating" size={110} className="mx-auto" />
        <div className="eyebrow mt-3">The finale</div>
        <h1 className="title-outline text-5xl sm:text-7xl mt-3">HashCorp is (finally) secure!</h1>
        <p className="text-lg mt-4 max-w-xl mx-auto">You broke every patch until there was nothing left to break. Here's what it took:</p>
      </div>

      <section className="card" aria-label="What a secure system needs">
        <h2 className="text-2xl mb-3">A secure password system needs…</h2>
        <ul className="space-y-2">
          {CHECKLIST.map(([t, tag], i) => (
            <motion.li
              key={t}
              initial={false}
              animate={i < shown ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0.25, x: -6, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="flex items-center gap-3 rounded-2xl bg-sky-light border-[3px] border-ink px-3 py-2"
            >
              <motion.span
                className="grid place-items-center h-8 w-8 rounded-full bg-mustard border-[3px] border-ink text-ink font-title text-sm"
                animate={i < shown ? { scale: [0, 1.3, 1] } : { scale: 0 }}
                aria-hidden
              >
                {i + 1}
              </motion.span>
              <span className="text-lg flex-1">{t}</span>
              <span className="chip bg-white text-royal border-2 border-ink">{tag}</span>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="card">
        <div className="rounded-3xl border-[3.5px] border-dashed border-royal p-5 sm:p-8 text-center bg-sky-light">
          <div className="font-label text-xs uppercase tracking-[0.35em] text-royal font-bold">Official-ish</div>
          <h2 className="font-title uppercase text-3xl sm:text-5xl text-royal mt-2">Certified Hash Breaker</h2>
          <p className="mt-3 text-ink/70">This certifies that</p>
          <p className="text-4xl sm:text-5xl font-display text-peach-600 my-2 break-words">
            {progress.name.trim() || 'A Mysterious Hacker'}
          </p>
          <p className="text-ink/70">broke six hash functions and learned what makes one unbreakable.</p>
        </div>
        <div className="mt-4 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
          <div className="flex-1">
            <label htmlFor={id} className="text-base">
              Your name for the certificate
            </label>
            <input
              id={id}
              className="input mt-1 font-body"
              maxLength={32}
              value={progress.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Type your name"
            />
          </div>
          <button type="button" className="btn-primary" onClick={download}>
            Download image
          </button>
        </div>
      </section>

      <div className="flex justify-center">
        <button type="button" className="btn-primary" onClick={onMap}>
          Back to the map
        </button>
      </div>
    </main>
  )
}
