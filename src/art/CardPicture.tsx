import type { ReactNode } from 'react'
import type { ChapterId } from '../config/campaign'
import { ArchieHead } from './Archie'
import { STAR_PATH } from './shapes'

const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const PICTURES: Record<ChapterId, ReactNode> = {
  1: (
    <g transform="rotate(-6 60 50)">
      <rect x="22" y="24" width="76" height="54" rx="5" fill="#fff8e8" {...line} />
      <path d="M22 28L60 56L98 28" fill="none" {...line} />
      <circle cx="60" cy="58" r="11" fill="#c9342f" {...line} />
      <path d="M60 63C52 57 56 51 60 55C64 51 68 57 60 63Z" fill="#ffd9d0" />
    </g>
  ),
  2: <path d={STAR_PATH} transform="translate(60 53) scale(.4)" fill="#f6c344" {...line} strokeWidth={8} />,
  3: (
    <g>
      <path d="M18 28L46 20L74 28L102 20V74L74 82L46 74L18 82Z" fill="#f3dfb0" {...line} />
      <path d="M46 20V74M74 28V82" {...line} strokeWidth={1.5} />
      <path d="M28 66Q42 44 56 56T86 40" fill="none" stroke="#c9342f" strokeWidth="4" strokeDasharray="6 7" strokeLinecap="round" />
      <path d="M82 28L94 40M94 28L82 40" stroke="#c9342f" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  4: (
    <g>
      <path d="M60 84C10 54 30 14 60 34C90 14 110 54 60 84Z" fill="#b8743d" {...line} />
      <path d="M60 75C22 52 36 24 60 43C84 24 98 52 60 75Z" fill="none" stroke="#fff8e8" strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" />
    </g>
  ),
  5: (
    <g>
      <path d="M34 70Q42 62 42 46Q42 24 60 24Q78 24 78 46Q78 62 86 70Z" fill="#f0b43c" {...line} />
      <circle cx="60" cy="76" r="7" fill="#d28f24" {...line} />
      <path d="M50 24Q60 8 70 24" fill="none" stroke="#c9342f" strokeWidth="6" strokeLinecap="round" />
      <path d="M96 24V44M96 24L106 28" fill="none" {...line} />
      <circle cx="92" cy="45" r="5" fill="#4b2f1f" />
    </g>
  ),
  6: (
    <g>
      <rect x="28" y="44" width="64" height="40" fill="#3f8a6d" {...line} />
      <rect x="23" y="32" width="74" height="15" rx="3" fill="#4ea383" {...line} />
      <path d="M60 32V84" stroke="#f8e2ae" strokeWidth="10" />
      <path d="M60 32Q36 8 34 24Q36 34 60 32Q84 34 86 24Q84 8 60 32Z" fill="#f8e2ae" {...line} />
    </g>
  ),
  7: <g transform="translate(60 66) scale(.36)"><ArchieHead eyes="happy" mouth="smile" hat /></g>,
}

export function CardPicture({ chapter }: { chapter: ChapterId }) {
  return <svg viewBox="0 0 120 100" aria-hidden="true">{PICTURES[chapter]}</svg>
}
