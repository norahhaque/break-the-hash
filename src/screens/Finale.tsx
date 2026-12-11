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
  const grad = g.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#ede7ff')
  grad.addColorStop(0.5, '#fff7d6')
  grad.addColorStop(1, '#dcf8ee')
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
  }
  rr(30, 30, W - 60, H - 60, 40)
  g.lineWidth = 10
  g.strokeStyle = '#5b3fc4'
  g.stroke()
  rr(55, 55, W - 110, H - 110, 28)
  g.lineWidth = 3
  g.setLineDash([12, 10])
  g.strokeStyle = '#c4b3fb'
  g.stroke()
  g.setLineDash([])

  // Nibble (simplified)
  const nx = W / 2
  const ny = 175
  g.fillStyle = '#c4b3fb'
  g.strokeStyle = '#5b3fc4'
  g.lineWidth = 5
  g.beginPath()
  g.ellipse(nx, ny, 70, 62, 0, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(nx, ny - 62)
  g.lineTo(nx, ny - 92)
  g.stroke()
  g.fillStyle = '#ffb898'
  g.beginPath()
  g.arc(nx, ny - 98, 10, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#2b2540'
  rr(nx - 48, ny - 28, 96, 62, 30)
  g.fill()
  g.strokeStyle = '#8ee3c3'
  g.lineWidth = 6
  g.lineCap = 'round'
  for (const dx of [-20, 20]) {
    g.beginPath()
    g.arc(nx + dx, ny + 2, 9, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
  }
  g.beginPath()
  g.arc(nx, ny + 14, 10, 0.1 * Math.PI, 0.9 * Math.PI)
  g.stroke()

  g.textAlign = 'center'
  g.fillStyle = '#2e1f66'
  g.font = '600 64px Fredoka, Nunito, sans-serif'
  g.fillText('Certified Hash Breaker', W / 2, 330)
  g.fillStyle = '#2b2540'
  g.font = '28px Nunito, sans-serif'
  g.fillText('This certifies that', W / 2, 395)
  g.fillStyle = '#e0612c'
  g.font = '700 72px Fredoka, Nunito, sans-serif'
  g.fillText(name || 'A Mysterious Hacker', W / 2, 480)
  g.fillStyle = '#2b2540'
  g.font = '26px Nunito, sans-serif'
  g.fillText('broke six hash functions and learned what makes one unbreakable:', W / 2, 545)
  g.font = '600 23px Nunito, sans-serif'
  g.fillStyle = '#126148'
  const items = CHECKLIST.map(([t]) => '✓ ' + t)
  g.fillText(items.slice(0, 3).join('    '), W / 2, 600)
  g.fillText(items.slice(3).join('    '), W / 2, 640)
  g.fillStyle = '#5b3fc4'
  g.font = '22px Nunito, sans-serif'
  g.fillText('Signed, Nibble 🤖  ·  Break the Hash  ·  ' + new Date().toLocaleDateString(), W / 2, 715)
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
      <div className="card text-center">
        <Nibble mood="celebrating" size={120} className="mx-auto" />
        <h1 className="text-3xl sm:text-4xl font-bold mt-2">HashCorp is (finally) secure!</h1>
        <p className="text-ink/70 mt-1">You broke every patch until there was nothing left to break. Here's what it took:</p>
      </div>

      <section className="card" aria-label="What a secure system needs">
        <h2 className="text-xl font-semibold mb-3">🔐 A secure password system needs…</h2>
        <ul className="space-y-2">
          {CHECKLIST.map(([t, tag], i) => (
            <motion.li
              key={t}
              initial={false}
              animate={i < shown ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0.25, x: -6, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="flex items-center gap-3 rounded-2xl bg-lav-50 border-2 border-lav-100 px-3 py-2"
            >
              <motion.span
                className="grid place-items-center h-7 w-7 rounded-full bg-mint-600 text-white font-bold"
                animate={i < shown ? { scale: [0, 1.3, 1] } : { scale: 0 }}
                aria-hidden
              >
                ✓
              </motion.span>
              <span className="font-semibold flex-1">{t}</span>
              <span className="chip bg-white text-lav-700 border border-lav-200">{tag}</span>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="card bg-gradient-to-br from-lav-100 via-butter-100 to-mint-100 border-lav-300">
        <div className="rounded-3xl border-4 border-lav-700 p-5 sm:p-8 text-center bg-white/60">
          <div className="text-xs uppercase tracking-[0.3em] text-lav-700 font-bold">Official-ish</div>
          <h2 className="text-3xl sm:text-4xl font-bold text-lav-900 mt-1">Certified Hash Breaker</h2>
          <p className="mt-3 text-ink/70">This certifies that</p>
          <p className="text-3xl sm:text-4xl font-display font-bold text-peach-600 my-2 break-words">
            {progress.name.trim() || 'A Mysterious Hacker'}
          </p>
          <p className="text-ink/70">broke six hash functions and learned what makes one unbreakable.</p>
          <p className="mt-3 text-sm text-lav-700">Signed, Nibble 🤖</p>
        </div>
        <div className="mt-4 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
          <div className="flex-1">
            <label htmlFor={id} className="font-semibold text-sm">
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
            ⬇ Download image
          </button>
        </div>
      </section>

      <div className="flex justify-center">
        <button type="button" className="btn-soft" onClick={onMap}>
          🗺 Back to the map {progress.completed.includes(6) ? '' : '(Bonus level unlocked!)'}
        </button>
      </div>
    </main>
  )
}
