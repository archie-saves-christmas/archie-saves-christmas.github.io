import type { ReactNode } from 'react'
import { furPath } from './fur'
import './art.css'

export type ArchiePose = 'sit' | 'stand' | 'run' | 'sniff' | 'sleep' | 'celebrate' | 'curious' | 'petted' | 'discover' | 'sad'
type Eyes = 'open' | 'happy' | 'closed' | 'wide' | 'sad'
type Mouth = 'calm' | 'smile' | 'sad'

const C = {
  line: '#4b2f1f',
  tan: '#cf8f55',
  tanLight: '#ecc08a',
  tanDark: '#a5663a',
  cream: '#f6e6cb',
  creamShade: '#dfc39c',
  grey: '#8b939c',
  greyLight: '#b9bfc4',
  greyDark: '#666f79',
  pink: '#eeaa9c',
  black: '#231c1b',
}
const outline = { stroke: C.line, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const HEAD = furPath(
  [[0, -80], [44, -74], [76, -48], [86, -4], [98, 48], [82, 92], [40, 98], [0, 88], [-40, 98], [-82, 92], [-98, 48], [-86, -4], [-76, -48], [-44, -74]],
  { size: 11, step: 27, lean: [0, 8], seed: 11 },
)
const MUZZLE = furPath([[0, 2], [32, 14], [60, 44], [50, 78], [0, 80], [-50, 78], [-60, 44], [-32, 14]], { size: 9, step: 24, lean: [0, 7], seed: 5 })
const BROW = furPath([[4, -72], [40, -60], [66, -30], [44, -24], [16, -28], [4, -44]], { size: 6, step: 13, lean: [4, 4], seed: 3 })
const EAR = 'M-34 34Q-44 2-36-26Q-32-24-31-20Q-26-64-6-88Q4-76 8-62L14-66Q26-34 28-14L35-16Q42 8 40 34Z'
const SIT_BODY = furPath([[0, -92], [54, -66], [72, 0], [70, 62], [36, 88], [-36, 88], [-70, 62], [-72, 0], [-54, -66]], { size: 11, step: 29, lean: [0, 9], seed: 21 })
const SIT_BACK = furPath([[-34, -80], [-66, -40], [-104, 30], [-108, 80], [-60, 92], [-40, 20]].reverse() as [number, number][], { size: 10, step: 26, lean: [-2, 8], seed: 4 })
const TAIL = furPath([[-12, 10], [-30, -34], [-14, -78], [18, -86], [36, -56], [22, -16], [14, 12]], { size: 13, step: 24, lean: [0, 7], seed: 13 })
const LEG = furPath([[-19, -50], [19, -50], [18, 10], [22, 42], [0, 48], [-22, 42], [-18, 10]], { size: 6, step: 21, lean: [0, 6], seed: 8 })
const SIDE_BODY = furPath([[-104, -36], [-40, -52], [40, -50], [96, -40], [108, 6], [84, 44], [0, 48], [-80, 44], [-112, 8]], { size: 10, step: 27, lean: [-4, 8], seed: 17 })
const SADDLE = furPath([[-106, -34], [-40, -50], [40, -49], [84, -42], [70, 0], [10, 14], [-60, 10], [-104, 8]], { size: 9, step: 25, lean: [-3, 8], seed: 6 })
const LIE_BODY = furPath([[-128, 30], [-116, -26], [-60, -60], [10, -56], [70, -20], [84, 36], [40, 54], [-90, 54]], { size: 10, step: 27, lean: [-2, 7], seed: 23 })
const LIE_SADDLE = furPath([[-122, 0], [-104, -34], [-56, -58], [10, -54], [60, -22], [20, 6], [-60, 4]], { size: 9, step: 25, lean: [-2, 7], seed: 2 })

function Ear({ side }: { side: 'left' | 'right' }) {
  return (
    <g transform={side === 'left' ? 'translate(-56 -62) rotate(-16)' : 'translate(56 -62) scale(-1 1) rotate(-16)'}>
      <g className={`ear ear-${side}`}>
        <path d={EAR} fill={C.tan} {...outline} />
        <path d="M-20 22Q-24-22-6-62Q12-30 22 22Z" fill={C.pink} />
        <path d="M-23 34Q-18-4-13-22Q-7-2-4 4Q4-16 9-24Q14 2 27 34Z" fill={C.tanLight} />
      </g>
    </g>
  )
}

function Eye({ x, eyes }: { x: number; eyes: Eyes }) {
  if (eyes === 'happy') return <path d={`M${x - 15} 0Q${x} -20 ${x + 15} 0`} fill="none" {...outline} strokeWidth={6} />
  if (eyes === 'closed') return <path d={`M${x - 15} -6Q${x} 8 ${x + 15} -6`} fill="none" {...outline} strokeWidth={6} />
  const r = eyes === 'wide' ? 18 : eyes === 'sad' ? 20 : 15
  return (
    <g className="eye">
      <circle cx={x} cy={-5} r={r} fill={C.black} />
      <circle cx={x + 5} cy={-11} r={r * 0.34} fill="#fff" />
      <circle cx={x - 5} cy={1} r={r * 0.16} fill="#fff" opacity=".8" />
      {eyes === 'sad' && <path d={`M${x - 13} 7Q${x} 17 ${x + 13} 7Q${x} 11 ${x - 13} 7Z`} fill="#a9d6ee" />}
    </g>
  )
}

export function ArchieHead({ eyes = 'open', mouth = 'calm', hat = false }: { eyes?: Eyes; mouth?: Mouth; hat?: boolean }) {
  return (
    <g className="head">
      <Ear side="left" />
      <Ear side="right" />
      <path d={HEAD} fill={C.tan} {...outline} />
      <ellipse cx="-39" cy="-2" rx="25" ry="23" fill={C.tanDark} opacity=".55" />
      <ellipse cx="39" cy="-2" rx="25" ry="23" fill={C.tanDark} opacity=".55" />
      <path d={BROW} fill={C.tanLight} />
      <path d={BROW} fill={C.tanLight} transform="scale(-1 1)" />
      <path d="M0-80Q8-50 3-16Q0-8-3-16Q-8-50 0-80Z" fill={C.cream} />
      <path d={MUZZLE} fill={C.tanLight} />
      <path d="M-46 62Q-24 70 0 68Q24 70 46 62Q40 90 20 88Q0 94-20 88Q-40 90-46 62Z" fill={C.tanDark} opacity=".6" />
      <path d="M0 24Q-14 0-26-8M0 24Q14 0 26-8M-30 34Q-52 48-58 70M30 34Q52 48 58 70M-74 10Q-80 40-72 66M74 10Q80 40 72 66" fill="none" stroke={C.cream} strokeWidth="5" strokeLinecap="round" />
      <Eye x={-37} eyes={eyes} />
      <Eye x={37} eyes={eyes} />
      {eyes === 'sad' && (
        <g>
          <path d="M-64-26Q-44-34-22-46M64-26Q44-34 22-46" fill="none" {...outline} strokeWidth={7} />
          {[-46, 46].map((x) => <path key={x} className="tear" d={`M${x} 16Q${x + 10} 32 ${x} 36Q${x - 10} 32 ${x} 16Z`} fill="#8fcdf0" {...outline} strokeWidth={2.5} />)}
        </g>
      )}
      {mouth === 'smile' && (
        <g>
          <path d="M-25 57Q0 66 25 57Q22 82 0 83Q-22 82-25 57Z" fill="#6d2a2a" {...outline} />
          <path className="tongue" d="M-14 66Q0 62 14 66Q17 95 0 96Q-17 95-14 66Z" fill="#ef7f91" {...outline} strokeWidth={2.5} />
        </g>
      )}
      <path d={mouth === 'smile' ? 'M0 44V56M-28 55Q-12 66 0 56Q12 66 28 55' : mouth === 'sad' ? 'M0 44V56M-24 74Q-14 58 0 58Q14 58 24 74' : 'M0 44V58M-20 64Q-6 66 0 58Q6 66 20 64'} fill="none" {...outline} />
      <path d="M-20 28Q-19 15 0 15Q19 15 20 28Q18 45 0 47Q-18 45-20 28Z" fill={C.black} />
      <ellipse cx="-6" cy="22" rx="7" ry="3.5" fill="#fff" opacity=".55" />
      {hat && <SantaHat />}
    </g>
  )
}

function SantaHat() {
  return (
    <g transform="translate(4 -80) rotate(8)">
      <path d="M-46 4Q-34-66 26-74Q70-70 74-28Q50-46 44-2Z" fill="#c9342f" {...outline} />
      <path d="M-56 8Q-52-10 0-8Q52-10 54 8Q52 20 0 18Q-52 20-56 8Z" fill="#fffaf0" {...outline} />
      <circle cx="75" cy="-22" r="14" fill="#fffaf0" {...outline} />
    </g>
  )
}

function Leg({ x, y, className = '', back = false }: { x: number; y: number; className?: string; back?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`leg ${className}`}>
        <path d={LEG} fill={back ? C.creamShade : C.cream} {...outline} />
        <path d="M-7 36V45M7 36V45" {...outline} strokeWidth={2.5} />
      </g>
    </g>
  )
}

function Tail({ x, y, turn }: { x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g className="tail">
        <path d={TAIL} fill={C.greyLight} {...outline} />
        <path d="M-6 0Q-16-36 0-66M8 0Q4-34 18-62" fill="none" stroke={C.cream} strokeWidth="7" strokeLinecap="round" />
      </g>
    </g>
  )
}

function Sitting() {
  return (
    <>
      <Tail x={-88} y={98} turn={-38} />
      <path d={SIT_BACK} fill={C.grey} {...outline} />
      <path d="M-80 0Q-92 30-92 60M-62-30Q-78 0-78 40" fill="none" stroke={C.greyDark} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="-68" cy="92" rx="34" ry="16" fill={C.creamShade} {...outline} />
      <ellipse cx="64" cy="92" rx="30" ry="16" fill={C.creamShade} {...outline} />
      <path d={SIT_BODY} fill={C.cream} {...outline} />
      <path d="M-30-10Q-20 8-30 26M0 0Q10 18 0 36M32-10Q24 8 32 26" fill="none" stroke={C.creamShade} strokeWidth="6" strokeLinecap="round" />
      <Leg x={-25} y={60} />
      <Leg x={25} y={60} />
    </>
  )
}

function Standing() {
  return (
    <>
      <Leg x={-62} y={68} className="leg-a" back />
      <Leg x={86} y={68} className="leg-b" back />
      <Tail x={-100} y={-24} turn={-16} />
      <path d={SIDE_BODY} fill={C.cream} {...outline} />
      <path d={SADDLE} fill={C.grey} />
      <path d="M-70-32Q-58-20-60-6M-30-38Q-16-22-20-4M14-38Q28-22 22-2" fill="none" stroke={C.greyDark} strokeWidth="4" strokeLinecap="round" />
      <Leg x={-86} y={72} className="leg-b" />
      <Leg x={60} y={72} className="leg-a" />
    </>
  )
}

function Lying() {
  return (
    <>
      <Tail x={-116} y={36} turn={-70} />
      <g className="breath">
        <path d={LIE_BODY} fill={C.cream} {...outline} />
        <path d={LIE_SADDLE} fill={C.grey} />
      </g>
      <ellipse cx="-64" cy="50" rx="40" ry="15" fill={C.cream} {...outline} />
    </>
  )
}

const LOOK: Record<ArchiePose, { eyes: Eyes; mouth: Mouth; head: string }> = {
  sit: { eyes: 'open', mouth: 'calm', head: 'translate(0 -128)' },
  curious: { eyes: 'wide', mouth: 'calm', head: 'translate(0 -128)' },
  petted: { eyes: 'happy', mouth: 'smile', head: 'translate(0 -128)' },
  discover: { eyes: 'wide', mouth: 'smile', head: 'translate(0 -128)' },
  sad: { eyes: 'sad', mouth: 'sad', head: 'translate(0 -112)' },
  stand: { eyes: 'open', mouth: 'smile', head: 'translate(96 -72) scale(.88)' },
  run: { eyes: 'open', mouth: 'smile', head: 'translate(100 -70) scale(.88)' },
  sniff: { eyes: 'open', mouth: 'calm', head: 'translate(126 18) rotate(10) scale(.86)' },
  celebrate: { eyes: 'happy', mouth: 'smile', head: 'translate(96 -72) scale(.88)' },
  sleep: { eyes: 'closed', mouth: 'calm', head: 'translate(62 4) rotate(6) scale(.86)' },
}

/** Archie from behind, running away from us. His feet stand at about y = 112, too. */
export function ArchieBack({ running = false }: { running?: boolean }) {
  return (
    <g className={`archie${running ? ' archie-away' : ''}`}>
      <g transform="translate(0 -96) scale(.92)">
        {['', 'scale(-1 1) '].map((flip) => <path key={flip} transform={`${flip}translate(-56 -62) rotate(-16)`} d={EAR} fill={C.tanDark} {...outline} />)}
        <path d={HEAD} fill={C.tan} {...outline} />
        <path d="M-40-30Q-34-4-44 20M0-48Q8-16 0 12M40-30Q34-4 44 20" fill="none" stroke={C.tanDark} strokeWidth="5" strokeLinecap="round" />
      </g>
      <Leg x={-36} y={64} className="leg-a" back />
      <Leg x={36} y={64} className="leg-b" back />
      <path d={SIT_BODY} transform="translate(0 6) scale(1.12 .9)" fill={C.grey} {...outline} />
      <path d="M-46-24Q-38-4-48 18M46-24Q38-4 48 18M-20 44Q-10 58-20 72M20 44Q10 58 20 72" fill="none" stroke={C.greyDark} strokeWidth="5" strokeLinecap="round" />
      <Tail x={0} y={26} turn={-4} />
    </g>
  )
}

/** Archie as a group. His feet stand at about y = 112, his middle is x = 0. */
export function ArchieFigure({ pose = 'sit', hat = false }: { pose?: ArchiePose; hat?: boolean }) {
  const { eyes, mouth, head } = LOOK[pose]
  const side = pose === 'stand' || pose === 'run' || pose === 'sniff' || pose === 'celebrate'
  return (
    <g className={`archie archie-${pose}`} transform={pose === 'sleep' ? 'translate(0 22)' : undefined}>
      <g className="whole" >
        {side ? <Standing /> : pose === 'sleep' ? <Lying /> : <Sitting />}
        <g transform={head}>
          <ArchieHead eyes={eyes} mouth={mouth} hat={hat} />
        </g>
      </g>
      {pose === 'sleep' && (
        <g className="zzz" fill="#6f7fa6" fontFamily="inherit" fontWeight="800">
          <text x="140" y="-80" fontSize="30">z</text>
          <text x="162" y="-108" fontSize="40">z</text>
        </g>
      )}
    </g>
  )
}

export function Archie({ pose = 'sit', hat = false, label = 'Archie', className, children }: { pose?: ArchiePose; hat?: boolean; label?: string; className?: string; children?: ReactNode }) {
  return (
    <svg viewBox="-215 -290 460 430" role="img" aria-label={label} className={className}>
      <ellipse cx="0" cy="112" rx="130" ry="12" fill="#3b2a3f" opacity=".16" />
      <ArchieFigure pose={pose} hat={hat} />
      {children}
    </svg>
  )
}
