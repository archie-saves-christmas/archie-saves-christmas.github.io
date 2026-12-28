import type { ReactNode } from 'react'
import { ArchieFigure } from './Archie'
import './art.css'

const skin = '#fbdcc8'
const shade = '#eeb79d'
const line = { stroke: '#a8664e', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/**
 * Her left arm, reaching in from the left with the palm down. Seen from the front the thumb of a
 * left hand is then on the near (lower) side. Do not mirror this drawing: it would become a right hand.
 */
export function LeftHand({ longSleeve = false }: { longSleeve?: boolean }) {
  // The arm turns around the start of the short sleeve, also when the sleeve is longer.
  const start = longSleeve ? -3000 : -420
  return (
    <g className="hand" style={{ transformOrigin: `${-420 - start}px 0` }}>
      <path d="M-290-44L-130-38Q-96-36-72-40Q-30-46 0-34L62-14Q74-8 69 1Q64 8 52 4L20-2Q56 8 72 20Q82 30 73 37Q65 42 54 34L16 16Q46 32 56 45Q62 56 52 60Q44 62 35 53L4 32Q24 48 28 58Q30 68 20 69Q12 68 6 60Q-16 38-40 32Q-84 24-130 28L-290 34Z" fill={skin} {...line} />
      <path d="M-290 14L-130 12Q-84 10-40 20Q-14 30 6 58Q-16 38-40 32Q-84 24-130 28L-290 34Z" fill={shade} opacity=".6" />
      <path d="M-62 18Q-34 22-14 44Q0 60-4 72Q-10 82-22 74Q-38 52-62 44Z" fill={skin} {...line} />
      <path d="M-18 74Q-8 78-5 68Q-10 62-16 65Z" fill="#f7b5ae" />
      <path d="M58-13Q70-8 66 0Q58-2 56-6ZM62 17Q76 27 72 33Q63 32 60 26ZM44 41Q56 50 52 56Q44 54 41 49Z" fill="#f7b5ae" />
      {/* The watch, drawn after lh_watch_sport: white strap, black rounded case, white dots and hands. */}
      <g transform="translate(-118 -5) rotate(2) scale(.98 1)">
        <path d="M-22-42Q0-48 22-42L22 40Q0 46-22 40Z" fill="#fdfdfb" stroke="#8f8f96" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-22 30Q0 36 22 30L22 40Q0 46-22 40Z" fill="#d9d9df" />
        <rect x="-28" y="-24" width="56" height="48" rx="15" fill="#17171b" stroke="#000" strokeWidth="3" />
        <rect x="-4" y="24" width="12" height="4" rx="2" fill="#17171b" />
        <g fill="#fff">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6
            return <circle key={i} cx={Math.sin(a) * 19} cy={-Math.cos(a) * 17} r={i % 3 ? 1.4 : 2.4} />
          })}
        </g>
        <path d="M0 0L7-7M0 0L4 12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        <circle r="3.5" fill="#fff" />
        <path d="M-22-11Q-21-18-13-19" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".5" />
      </g>
      <path d={`M${start}-66L-420-66L-262-60Q-250-6-262 50L-420 60L${start} 60Z`} fill="#c9443d" stroke="#7d2623" strokeWidth="3" />
      <path d="M-270-64Q-244-66-244-58Q-236-4-244 48Q-246 56-270 54Q-260-6-270-64Z" fill="#fffaf0" stroke="#7d2623" strokeWidth="3" />
    </g>
  )
}

/** Reward scene: her left hand with the white smartwatch strokes Archie's head, or somebody else's. */
export function Petting({ label = 'Good boy, Archie!', hat = false, children }: { label?: string; hat?: boolean; children?: ReactNode }) {
  return (
    <svg viewBox="-260 -330 480 460" role="img" aria-label={label} className="petting">
      <ellipse cx="0" cy="112" rx="130" ry="12" fill="#3b2a3f" opacity=".16" />
      {children ?? <ArchieFigure pose="petted" hat={hat} />}
      <g transform="translate(-14 -224) rotate(12)">
        <LeftHand />
      </g>
      <Hearts />
    </svg>
  )
}

function Hearts() {
  return (
    <g fill="#e2574f">
      {[[120, -210, 1], [150, -150, 0.7], [104, -262, 0.6]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="heart" style={{ animationDelay: `${i * 0.6}s` }} d="M0 14C-30-6-16-26 0-12C16-26 30-6 0 14Z" />
        </g>
      ))}
    </g>
  )
}

/** The same hand for the main screen: it reaches in, strokes for a moment and goes away again. Goes inside `<Archie>`. */
export function QuickPetting() {
  return (
    <g pointerEvents="none">
      <g transform="translate(-14 -224) rotate(12)">
        <g className="reach">
          {/* On a wide screen the arm still has to come from the edge. */}
          <LeftHand longSleeve />
        </g>
      </g>
      <Hearts />
    </g>
  )
}
