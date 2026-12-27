import type { ReactNode } from 'react'
import { Fir } from './Backdrop'
import { Gingerbread, ITEMS } from './Items'

const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** The living room of the last two chapters, 400 by 330. The tree, the table and the basket are drawn on top of it. */
export function RoomWall({ night = false }: { night?: boolean }) {
  return (
    <>
      <rect width="400" height="330" fill={night ? '#5a2f3d' : '#7f3b3a'} />
      <g fill={night ? '#643646' : '#8d4643'}>{[20, 100, 180, 260, 340].map((x) => <rect key={x} x={x} width="36" height="240" />)}</g>
      <rect x="178" y="34" width="108" height="104" rx="6" fill="#f3dfb8" />
      <rect x="187" y="43" width="90" height="86" fill="#1b2a4a" />
      <path d="M187 112Q214 96 238 110T277 104V129H187Z" fill="#dbe8f5" />
      <path d="M232 43V129M187 86H277" stroke="#f3dfb8" strokeWidth="6" />
      <rect y="236" width="400" height="94" fill="#b9784a" />
    </>
  )
}

export type Placed = 'bauble' | 'garland' | 'bell' | 'teapot' | 'gingerbread' | 'candle' | 'ball' | 'bone' | 'toy'

export function RoomTree({ has }: { has: (item: Placed) => boolean }) {
  return (
    <g>
      <Fir x={0} y={104} s={1.5} fill="#3a7d62" />
      {has('garland') && <g fill="none" stroke="#f6e7b8" strokeWidth="3"><path d="M-26-34Q0-14 26-34M-44 26Q0 54 44 26" />{[[-18, -26, '#e2574f'], [0, -22, '#f6c344'], [18, -26, '#6fa8dc'], [-32, 34, '#f6c344'], [-11, 42, '#f3a6c0'], [11, 42, '#5ab88e'], [32, 34, '#e2574f']].map(([x, y, c]) => <circle key={x} className="light" cx={x} cy={y} r="6" fill={c as string} stroke="none" />)}</g>}
      {has('bauble') && <g transform="translate(-14 8) scale(.52)">{ITEMS.bauble}</g>}
      {has('bell') && <g transform="translate(22 2) scale(.52)">{ITEMS.bell}</g>}
    </g>
  )
}

export function RoomTable({ has, icing }: { has: (item: Placed) => boolean; icing: number[] }) {
  return (
    <g>
      <path d="M-52 10V74M52 10V74" stroke="#8a5530" strokeWidth="10" strokeLinecap="round" />
      <path d="M-68-4H68L62 36Q46 26 31 36Q15 26 0 36Q-15 26-31 36Q-46 26-62 36Z" fill="#fffaf0" {...line} />
      <path d="M-62 20Q-46 12-31 20Q-15 12 0 20Q15 12 31 20Q46 12 62 20" fill="none" stroke="#c9342f" strokeWidth="3" />
      {has('teapot') && <g transform="translate(-40 -34) scale(.9)">{ITEMS.teapot}</g>}
      {has('gingerbread') && <g transform="translate(6 -22) scale(.62)"><Gingerbread icing={icing} /></g>}
      {has('candle') && <g transform="translate(46 -28) scale(.8)">{ITEMS.candle}</g>}
    </g>
  )
}

export function RoomBasket({ has, children }: { has: (item: Placed) => boolean; children?: ReactNode }) {
  return (
    <g>
      <ellipse cy="-6" rx="78" ry="17" fill="#a5663a" {...line} />
      <ellipse cy="-4" rx="66" ry="11" fill="#e2b7a8" />
      {has('ball') && <g transform="translate(-44 -20) scale(.7)">{ITEMS.ball}</g>}
      {has('toy') && <g transform="translate(2 -26) scale(.85)">{ITEMS.toy}</g>}
      {has('bone') && <g transform="translate(44 -20) rotate(-24) scale(.7)">{ITEMS.bone}</g>}
      {children}
      <path d="M-78-6Q-74 34-54 36H54Q74 34 78-6Q46 13 0 13Q-46 13-78-6Z" fill="#c98a52" {...line} />
      <path d="M-66 14Q0 34 66 14M-60 26Q0 42 60 26" fill="none" stroke="#8a5530" strokeWidth="3" />
    </g>
  )
}
