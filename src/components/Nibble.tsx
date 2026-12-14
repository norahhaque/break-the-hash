import { motion, useReducedMotion } from 'framer-motion'

export type Mood = 'happy' | 'thinking' | 'surprised' | 'celebrating' | 'sad' | 'waving'

interface Props {
  mood?: Mood
  size?: number
  /** Glitch = Nibble's sneaky twin from the Bonus level. */
  glitch?: boolean
  className?: string
}

/** Nibble: a small round robot-blob with a visor face, antenna bulb and stubby arms. Original design. */
export default function Nibble({ mood = 'happy', size = 96, glitch = false, className = '' }: Props) {
  const reduce = useReducedMotion()
  const body = glitch ? '#276076' : '#7DB7A2'
  const belly = glitch ? '#3a7a92' : '#A9D2C3'
  const trim = glitch ? '#F6B9D7' : '#111233'
  const eye = glitch ? '#F6B9D7' : '#F6CE7F'
  const bulb = glitch ? '#F6CE7F' : '#F6CE7F'

  const armsUp = mood === 'celebrating'
  const wave = mood === 'waving'

  const eyes = (() => {
    switch (mood) {
      case 'celebrating':
        return (
          <g stroke={eye} strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M33 58 q6 -8 12 0" />
            <path d="M55 58 q6 -8 12 0" />
          </g>
        )
      case 'surprised':
        return (
          <g fill={eye}>
            <circle cx="39" cy="56" r="6.5" />
            <circle cx="61" cy="56" r="6.5" />
            <circle cx="41" cy="54" r="2" fill="#fff" />
            <circle cx="63" cy="54" r="2" fill="#fff" />
          </g>
        )
      case 'sad':
        return (
          <g fill={eye}>
            <ellipse cx="39" cy="58" rx="4.5" ry="4" />
            <ellipse cx="61" cy="58" rx="4.5" ry="4" />
            <path d="M32 50 l12 3" stroke={eye} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M68 50 l-12 3" stroke={eye} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )
      case 'thinking':
        return (
          <g fill={eye}>
            <circle cx="41" cy="53" r="4.5" />
            <circle cx="63" cy="53" r="4.5" />
          </g>
        )
      default:
        return (
          <g fill={eye}>
            <ellipse cx="39" cy="56" rx="5" ry="6" />
            <ellipse cx="61" cy="56" rx="5" ry="6" />
            <circle cx="41" cy="54" r="1.8" fill="#fff" />
            <circle cx="63" cy="54" r="1.8" fill="#fff" />
          </g>
        )
    }
  })()

  const mouth = (() => {
    switch (mood) {
      case 'celebrating':
        return <path d="M42 66 q8 10 16 0 z" fill={eye} />
      case 'surprised':
        return <ellipse cx="50" cy="68" rx="3.5" ry="4" fill={eye} />
      case 'sad':
        return <path d="M43 70 q7 -6 14 0" stroke={eye} strokeWidth="3" fill="none" strokeLinecap="round" />
      case 'thinking':
        return <path d="M45 68 h9" stroke={eye} strokeWidth="3" strokeLinecap="round" />
      default:
        return <path d="M43 66 q7 6 14 0" stroke={eye} strokeWidth="3" fill="none" strokeLinecap="round" />
    }
  })()

  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`${reduce ? '' : 'bob'} ${className}`}
      role="img"
      aria-label={`${glitch ? 'Glitch' : 'Your robot sidekick'} looks ${mood}`}
      key={mood}
      initial={reduce ? false : { scale: 0.9 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
    >
      {/* antenna */}
      {glitch ? (
        <path d="M50 22 l-4 -6 l6 -3 l-4 -6" stroke={trim} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <line x1="50" y1="22" x2="50" y2="10" stroke={trim} strokeWidth="3" strokeLinecap="round" />
      )}
      <circle cx={glitch ? 48 : 50} cy={glitch ? 6 : 8} r="5" fill={bulb} />
      {/* feet */}
      <ellipse cx="36" cy="92" rx="9" ry="5" fill={trim} />
      <ellipse cx="64" cy="92" rx="9" ry="5" fill={trim} />
      {/* arms */}
      <motion.g
        style={{ originX: 0.9, originY: 0.15 }}
        animate={armsUp ? { rotate: 140 } : { rotate: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
      >
        <ellipse cx="9" cy="62" rx="7" ry="10" fill={body} stroke={trim} strokeWidth="2.5" />
      </motion.g>
      <motion.g
        style={{ originX: 0.1, originY: 0.15 }}
        animate={
          armsUp
            ? { rotate: -140 }
            : wave && !reduce
              ? { rotate: [-120, -160, -120] }
              : wave
                ? { rotate: -140 }
                : { rotate: 0 }
        }
        transition={wave && !reduce ? { repeat: Infinity, duration: 0.9 } : { type: 'spring', stiffness: 300, damping: 12 }}
      >
        <ellipse cx="91" cy="62" rx="7" ry="10" fill={body} stroke={trim} strokeWidth="2.5" />
      </motion.g>
      {/* body */}
      <ellipse cx="50" cy="58" rx="38" ry="35" fill={body} stroke={trim} strokeWidth="3" />
      <ellipse cx="50" cy="78" rx="20" ry="9" fill={belly} />
      {/* visor */}
      <rect x="24" y="40" width="52" height="36" rx="18" fill="#141893" stroke={trim} strokeWidth="2.5" />
      {eyes}
      {mouth}
      {/* cheeks */}
      <circle cx="28" cy="70" r="4" fill="#F6B9D7" opacity="0.9" />
      <circle cx="72" cy="70" r="4" fill="#F6B9D7" opacity="0.9" />
      {mood === 'thinking' && (
        <g fill={trim}>
          <circle cx="86" cy="26" r="3" />
          <circle cx="92" cy="17" r="4" />
        </g>
      )}
      {mood === 'celebrating' && (
        <g fill="#F6CE7F" stroke="#111233" strokeWidth="1.2">
          <path d="M12 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
          <path d="M86 30 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" />
        </g>
      )}
    </motion.svg>
  )
}

/** Nibble + a speech bubble. */
export function Says({
  mood = 'happy',
  children,
  glitch = false,
  size = 72,
}: {
  mood?: Mood
  children: React.ReactNode
  glitch?: boolean
  size?: number
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="shrink-0">
        <Nibble mood={mood} size={size} glitch={glitch} />
      </div>
      <motion.div
        key={String(children).slice(0, 40)}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        className="min-w-0"
        aria-live="polite"
      >
        {glitch && <div className="text-xs font-bold uppercase tracking-[0.15em] text-peach-600">Glitch</div>}
        <div className="mt-0.5 text-base sm:text-[17px] leading-relaxed">{children}</div>
      </motion.div>
    </div>
  )
}
