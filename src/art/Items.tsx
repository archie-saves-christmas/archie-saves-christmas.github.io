import type { ReactNode } from 'react'
import { STAR_PATH } from './shapes'

const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** Colours of the sugar balls in chapter 4. The gingerbread only gets the first three: white, red and blue. */
export const SUGAR = ['#fffaf0', '#d93a34', '#2f62c9', '#f6c344', '#3f9a63', '#f39ac0', '#8a56b8', '#ef8a32', '#6b3f2a']
const DECORATION = [[0, -13, 0], [-17, -17, 1], [17, -17, 1], [-26, -2, 2], [26, -2, 2], [-14, 12, 0], [14, 12, 0], [0, 23, 1]] as const

export function Gingerbread() {
  return (
    <g>
      <path d="M0 38C-58 2-38-46 0-21C38-46 58 2 0 38Z" fill="#b8743d" {...line} />
      <path d="M0 31C-47 1-31-38 0-15C31-38 47 1 0 31Z" fill="none" stroke="#fffaf0" strokeWidth="2.5" strokeLinecap="round" />
      {DECORATION.map(([x, y, colour], i) => <circle key={i} cx={x} cy={y} r="4.6" fill={SUGAR[colour]} stroke="#8a5530" strokeWidth="1.2" />)}
    </g>
  )
}

const bulbs = [[-28, -4, '#e2574f'], [-14, 8, '#f6c344'], [1, 11, '#6fa8dc'], [16, 7, '#5aa886'], [29, -5, '#f3a6c0']] as const

/** Everything that can be picked up, each about 70 wide and drawn around 0,0. */
export const ITEMS = {
  flour: <g><path d="M-24-22Q0-30 24-22L28 28Q0 35-28 28Z" fill="#fffaf0" {...line} /><path d="M-24-22Q-14-34 0-29Q14-34 24-22Q0-15-24-22Z" fill="#e6d8bd" {...line} /><path d="M0 18V-6M0 4Q-12 2-12-7Q-1-6 0 4M0 4Q12 2 12-7Q1-6 0 4M0 14Q-12 12-12 3Q-1 4 0 14M0 14Q12 12 12 3Q1 4 0 14" fill="#f0b43c" stroke="#b98524" strokeWidth="2" /></g>,
  honey: <g><path d="M-22-14Q-30 6-22 28Q0 34 22 28Q30 6 22-14Z" fill="#f0a92e" {...line} /><path d="M-24-26H24V-14H-24Z" fill="#c9342f" {...line} /><rect x="-15" y="-4" width="30" height="21" rx="4" fill="#fff8e8" {...line} strokeWidth={2} /><path d="M0 1L7 5V11L0 15L-7 11V5Z" fill="#f6c344" stroke="#b98524" strokeWidth="1.5" /></g>,
  egg: <path d="M0-28C16-28 25 0 23 10C21 24 12 29 0 29C-12 29-21 24-23 10C-25 0-16-28 0-28Z" fill="#f3d3b3" {...line} />,
  spice: <g><path d={STAR_PATH} transform="translate(-6 -4) scale(.24)" fill="#8a5a3c" {...line} strokeWidth={10} /><path d="M2 26L28-14L34-10L10 30Z" fill="#c07a45" {...line} /></g>,
  butter: <g><path d="M-32 0L-22-16H32V8L24 20H-32Z" fill="#f9dc74" {...line} /><path d="M-32 0H24L32-16M24 0V20" fill="none" {...line} /></g>,
  onionName: <g><path d="M0-34Q4-20 16-14Q34-4 26 14Q18 28 0 28Q-18 28-26 14Q-34-4-16-14Q-4-20 0-34Z" fill="#c98a52" {...line} /><path d="M-10-10Q-20 8-8 25M10-10Q20 8 8 25M0-18V26" fill="none" stroke="#8a5530" strokeWidth="2" /></g>,
  bauble: <g><circle cy="5" r="24" fill="#c9342f" {...line} /><rect x="-7" y="-27" width="14" height="10" fill="#f6c344" {...line} /><path d="M-15-2Q-12-11-4-13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M-23 8Q0 18 23 8" fill="none" stroke="#f6c344" strokeWidth="4" /></g>,
  garland: <g><path d="M-36-14Q0 22 36-14" fill="none" stroke="#2f6b57" strokeWidth="4" strokeLinecap="round" />{bulbs.map(([x, y, c]) => <circle key={x} cx={x} cy={y} r="7" fill={c} {...line} strokeWidth={2} />)}</g>,
  bell: <g><path d="M-26 18Q-17 10-17-6Q-17-26 0-26Q17-26 17-6Q17 10 26 18Z" fill="#f0b43c" {...line} /><circle cy="23" r="6" fill="#d28f24" {...line} /><path d="M-8-26Q0-38 8-26" fill="none" stroke="#c9342f" strokeWidth="5" strokeLinecap="round" /></g>,
  teapot: <g><path d="M-10 26H10L15 33H-15Z" fill="#c99326" {...line} /><path d="M-20-16Q-26 8-10 26H10Q26 8 20-16Z" fill="#f0b43c" {...line} /><path d="M-22-8Q-36-10-33 4Q-30 10-21 6M22-8Q36-10 33 4Q30 10 21 6" fill="none" {...line} strokeWidth={4} /><path d="M-23-22H23V-15H-23Z" fill="#c99326" {...line} /><path d="M-10-22Q-9-32 0-32Q9-32 10-22Z" fill="#f6d584" {...line} /><path d="M0 8H12V14" fill="none" {...line} strokeWidth={4} /><path d="M-12-8Q-14 4-9 14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /></g>,
  candle: <g><path d="M0-36Q12-22 0-14Q-12-22 0-36Z" fill="#f6a52e" {...line} strokeWidth={2} /><rect x="-9" y="-12" width="18" height="34" rx="3" fill="#fffaf0" {...line} /><path d="M-22 22H22L16 31H-16Z" fill="#c9342f" {...line} /></g>,
  ball: <g><circle r="23" fill="#d6e04c" {...line} /><path d="M-18-14Q-2 0-14 18M18-14Q2 0 14 18" fill="none" stroke="#fff" strokeWidth="3.5" /></g>,
  bone: <path d="M-18-8Q-22-22-32-15Q-40-7-30 0Q-40 7-32 15Q-22 22-18 8H18Q22 22 32 15Q40 7 30 0Q40-7 32-15Q22-22 18-8Z" fill="#fff8e8" {...line} />,
  toy: <g><path d="M-18 16L-26 32M18 16L26 32M-7 20L-9 34M7 20L9 34" stroke="#f0b43c" strokeWidth="7" strokeLinecap="round" /><path d="M-26 32L-24 28M26 32L24 28M-9 34L-8 30M9 34L8 30" stroke="#7a5aa6" strokeWidth="7" strokeLinecap="round" /><ellipse cy="8" rx="25" ry="16" fill="#2b7a8c" {...line} /><circle cy="-13" r="17" fill="#37899b" {...line} /><path d="M-14-22Q-32-28-28-10Q-22-4-15-8ZM14-22Q32-28 28-10Q22-4 15-8Z" fill="#2b7a8c" {...line} /><circle cx="-6" cy="-15" r="2.5" /><circle cx="6" cy="-15" r="2.5" /><path d="M0-9Q-3 2 6 4" fill="none" {...line} strokeWidth={6} /><path d="M0-9Q-3 2 6 4" fill="none" stroke="#37899b" strokeWidth="2.5" /></g>,
} satisfies Record<string, ReactNode>

export function ItemPicture({ item, className }: { item: keyof typeof ITEMS; className?: string }) {
  return <svg viewBox="-42 -42 84 84" aria-hidden="true" className={className}>{ITEMS[item]}</svg>
}
