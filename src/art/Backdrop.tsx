import type { ReactNode } from 'react'
import { ArchieFigure, type ArchiePose } from './Archie'

export type Place = 'home' | 'porch' | 'forest'

export function Fir({ x, y, s = 1, fill = '#2f6b57' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-7" y="-16" width="14" height="18" fill="#6b4632" />
      <path d="M0-150L30-104H16L44-60H24L56-12H-56L-24-60H-44L-16-104H-30Z" fill={fill} />
      <path d="M0-150L14-128Q0-120-14-128ZM-30-60Q-20-52-10-60T10-60T30-60L24-68H-24ZM-52-14Q-38-6-24-14T0-14T24-14T52-14L46-23H-46Z" fill="#fff" opacity=".85" />
    </g>
  )
}

const PLACES: Record<Place, ReactNode> = {
  home: (
    <>
      <rect width="400" height="360" fill="#7f3b3a" />
      <g fill="#8d4643">{[20, 100, 180, 260, 340].map((x) => <rect key={x} x={x} width="36" height="270" />)}</g>
      <rect x="40" y="40" width="112" height="126" rx="6" fill="#f3dfb8" />
      <rect x="50" y="50" width="92" height="106" fill="#27456e" />
      <path d="M50 134Q80 116 104 132T142 126V156H50Z" fill="#fff" />
      <path d="M96 50V156M50 103H142" stroke="#f3dfb8" strokeWidth="7" />
      <g fill="#fff"><circle cx="70" cy="72" r="3" /><circle cx="116" cy="84" r="3" /><circle cx="126" cy="64" r="2" /><circle cx="80" cy="92" r="2" /></g>
      <Fir x={352} y={276} s={1.35} fill="#3a7d62" />
      <g>{[[334, 206, '#f6c344'], [372, 214, '#e2574f'], [350, 176, '#8fc1e8'], [366, 250, '#f6c344'], [346, 150, '#e2574f']].map(([x, y, c]) => <circle key={`${x}`} cx={x} cy={y} r="8" fill={c as string} />)}</g>
      <rect y="270" width="400" height="90" fill="#b9784a" />
      <g fill="#9aa9ae" stroke="#5d6b72" strokeWidth="3" strokeLinejoin="round">
        <path d="M44 330V218Q44 196 68 196H292Q316 196 316 218V330Z" />
        <path d="M180 198V300" />
        <path d="M22 344V312Q22 300 34 300H326Q338 300 338 312V344Z" fill="#b4c1c5" />
        <path d="M10 346V262Q10 244 28 244Q46 244 46 262V346ZM314 346V262Q314 244 332 244Q350 244 350 262V346Z" fill="#b4c1c5" />
      </g>
    </>
  ),
  porch: (
    <>
      <rect width="400" height="360" fill="#a9d3ea" />
      <path d="M0 210Q90 150 200 196T400 176V360H0Z" fill="#dceef7" />
      <Fir x={44} y={262} s={0.95} />
      <Fir x={366} y={256} s={1.1} fill="#3a7d62" />
      <path d="M0 262Q120 236 230 258T400 248V360H0Z" fill="#fff" />
    </>
  ),
  forest: (
    <>
      <rect width="400" height="360" fill="#1b2a4a" />
      <circle cx="322" cy="62" r="28" fill="#fbeeb9" />
      <circle cx="334" cy="54" r="25" fill="#1b2a4a" />
      <g fill="#fff">{[[40, 40], [110, 70], [180, 30], [250, 84], [376, 110], [86, 118]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g>
      <Fir x={60} y={262} s={1.4} fill="#22524c" />
      <Fir x={166} y={246} s={1} fill="#1d4742" />
      <Fir x={338} y={266} s={1.5} fill="#22524c" />
      <path d="M0 262Q120 236 230 258T400 248V360H0Z" fill="#c4d4ea" />
    </>
  ),
}

/** Story picture: Archie somewhere, doing something. */
export function Scene({ place, pose, hat, children }: { place: Place; pose: ArchiePose; hat?: boolean; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label="Archie" className="scene">
      {PLACES[place]}
      <g transform="translate(190 246) scale(.72)">
        <ellipse cy="112" rx="130" ry="12" fill="#3b2a3f" opacity=".2" />
        <ArchieFigure pose={pose} hat={hat} />
      </g>
      {children}
    </svg>
  )
}
