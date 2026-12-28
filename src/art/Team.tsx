import type { ReactNode } from 'react'

const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const RED = '#d2322d'
const BLUE = '#2a5caa'

const YELLOW = '#f2c230'
const NAVY = '#22335c'
const SHIRT = 'M-18-42L-32-37L-52 4L-34 14L-28 4V44H28V4L34 14L52 4L32-37L18-42Q0-32-18-42Z'

function Jersey({ main, second, children }: { main: string; second: string; children: ReactNode }) {
  return (
    <g>
      <path d={SHIRT} fill={main} {...line} />
      <path d="M-28 27H28V36H-28ZM-47-7L-29 3L-33 11L-50 2ZM47-7L29 3L33 11L50 2Z" fill="#fff" />
      <path d="M-28 30H28V33H-28Z" fill={second} />
      <path d="M-18-42Q0-32 18-42L13-33Q0-25-13-33Z" fill={second} {...line} strokeWidth={2} />
      {children}
      <path d={SHIRT} fill="none" {...line} />
    </g>
  )
}

/** Sokol in red, white and blue. "Sokol" means falcon; the falcon is our own drawing, not the club's logo. */
export function SokolJersey() {
  return (
    <Jersey main={BLUE} second={RED}>
      <path d="M0 21L-5 12Q-24 8-25-16Q-15-7-6-7Q-6-19 3-20Q9-20 11-13L6-10L6-7Q15-7 25-16Q24 8 5 12Z" fill="#f6c344" {...line} strokeWidth={2.2} />
      <path d="M6-16Q14-15 11-8Q9-11 6-10Z" fill="#fff" stroke="#4b2f1f" strokeWidth="1.2" /><circle cx="2.5" cy="-14.5" r="1.7" />
      <path d="M-19-4Q-12 3-5 2M19-4Q12 3 5 2" fill="none" stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
    </Jersey>
  )
}

/** Khimik means chemist, so the jersey gets a flask. Also our own drawing. */
export function KhimikJersey() {
  return (
    <Jersey main={YELLOW} second={NAVY}>
      <path d="M-6-20H6M-4-20V-8L-17 14Q-18 20-12 20H12Q18 20 17 14L4-8V-20" fill="#fff" {...line} strokeWidth={2.6} />
      <path d="M-10 6H10L15 15Q15 18 12 18H-12Q-15 18-15 15Z" fill="#4f9ad6" /><circle cx="-3" cy="11" r="2" fill="#fff" /><circle cx="5" cy="13" r="1.6" fill="#fff" />
    </Jersey>
  )
}

/** Rubin means ruby. Our own drawing again, and the colours of the two are our guess. */
export function RubinJersey() {
  return (
    <Jersey main="#9c1f3f" second="#2b2028">
      <path d="M-13-18H13L23-5L0 21L-23-5Z" fill="#ee3f62" {...line} strokeWidth={2.6} />
      <path d="M-13-18L-9-5L0-18L9-5L13-18ZM-9-5H9L0 21Z" fill="#ff8fa3" /><path d="M-23-5H23M-13-18L-9-5L0-18L9-5L13-18M-9-5L0 21L9-5" fill="none" stroke="#4b2f1f" strokeWidth="1.6" strokeLinejoin="round" />
    </Jersey>
  )
}

/** Norilsk gets a polar bear. */
export function NorilskJersey() {
  return (
    <Jersey main="#7cc3e0" second="#1f4e79">
      <circle cx="-15" cy="-14" r="6.5" fill="#fff" {...line} strokeWidth={2.4} /><circle cx="15" cy="-14" r="6.5" fill="#fff" {...line} strokeWidth={2.4} />
      <path d="M0-20Q20-20 21-2Q22 20 0 21Q-22 20-21-2Q-20-20 0-20Z" fill="#fff" {...line} strokeWidth={2.6} />
      <ellipse cy="9" rx="10.5" ry="8.5" fill="#dcecf4" /><path d="M-5 4Q0 1 5 4Q4 9 0 9Q-4 9-5 4Z" fill="#231c1b" /><path d="M0 9V13M-5 14Q-1 16 0 13Q1 16 5 14" fill="none" stroke="#4b2f1f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="-9" cy="-4" r="2.4" fill="#231c1b" /><circle cx="9" cy="-4" r="2.4" fill="#231c1b" />
    </Jersey>
  )
}

/** A hockey player without a face to speak of: the goalkeeper from the front, the shooter from behind. Feet at y = 0. */
export const KhimikGoalie = () => <Goalie jersey={<KhimikJersey />} helmet={NAVY} />
export const SokolGoalie = () => <Goalie jersey={<SokolJersey />} helmet={RED} />

function Goalie({ jersey, helmet }: { jersey: ReactNode; helmet: string }) {
  return (
    <g>
      <path d="M-30-46H-6V0H-34ZM30-46H6V0H34Z" fill="#fff" {...line} />
      <path d="M-32-30H-6M-33-15H-6M32-30H6M33-15H6" {...line} strokeWidth={2} />
      <g transform="translate(0 -76) scale(.9)">{jersey}</g>
      <rect x="-64" y="-86" width="24" height="32" rx="5" fill="#fff" {...line} />
      <path d="M44-84Q66-90 66-68Q64-54 46-58Z" fill="#8a5530" {...line} />
      <path d="M-52-54V0H-30" fill="none" stroke="#4b2f1f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><path d="M-52-54V0H-30" fill="none" stroke="#e6cf9f" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cy="-126" r="21" fill="#f6d3b5" {...line} />
      <path d="M-22-124Q-24-150 0-150Q24-150 22-124Q0-134-22-124Z" fill={helmet} {...line} />
      <path d="M-19-118H19M-16-110H16M-8-128V-106M8-128V-106" {...line} strokeWidth={2.2} />
      <circle cx="-7" cy="-121" r="2.6" /><circle cx="7" cy="-121" r="2.6" />
    </g>
  )
}

export function KhimikShooter({ number }: { number: number }) {
  return (
    <g>
      <path d="M-18-34L-22-2H-34M18-34L22-2H34" fill="none" stroke="#4b2f1f" strokeWidth="15" strokeLinecap="round" /><path d="M-18-34L-22-6M18-34L22-6" stroke={NAVY} strokeWidth="9" strokeLinecap="round" />
      <path d="M-36 2H-12M12 2H36" stroke="#8d97a6" strokeWidth="4" strokeLinecap="round" />
      <path d="M34-62L64-4H84" fill="none" stroke="#4b2f1f" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M34-62L64-4H84" fill="none" stroke="#e6cf9f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path transform="translate(0 -70) scale(.9)" d={SHIRT} fill={YELLOW} {...line} />
      <text y="-54" textAnchor="middle" fontSize="26" fontWeight="900" fill={NAVY}>{number}</text>
      <path d="M-20-110Q-22-138 0-138Q22-138 20-110Q0-102-20-110Z" fill={NAVY} {...line} />
    </g>
  )
}

/** The falcon himself, a peregrine in half profile, enjoying it. He fits under the same hand as the sitting Archie. */
export function Falcon() {
  return (
    <g transform="translate(24 14) scale(.88)">
      <path d="M-44 40L-96 128L-60 132L-10 80Z" fill="#46566b" {...line} /><path d="M-86 112L-54 118M-74 92L-42 99" stroke="#c5d0dc" strokeWidth="5" />
      <path d="M-20-92C46-96 78-44 68 16Q58 82 8 88Q-46 86-58 28C-66-30-60-84-20-92Z" fill="#fbf4e4" {...line} />
      <g fill="none" stroke="#5f6f84" strokeWidth="4.5" strokeLinecap="round"><path d="M6 12Q14 18 22 12M34 12Q42 18 50 12M-4 32Q4 38 12 32M22 32Q30 38 38 32M6 52Q14 58 22 52M34 50Q40 55 46 50M-2 70Q6 76 14 70" /></g>
      <path d="M-34-78Q-84-40-80 24Q-78 70-104 116Q-52 96-22 40Q0-6-14-58Z" fill="#5f6f84" {...line} />
      <path d="M-70 10Q-52 18-36 6M-72 40Q-52 46-34 30M-80 70Q-62 72-46 56" fill="none" stroke="#46566b" strokeWidth="4" strokeLinecap="round" />
      <path d="M-8 82V104M-22 108Q-8 96 8 108M32 80V104M20 108Q34 96 50 108" fill="none" stroke="#4b2f1f" strokeWidth="11" strokeLinecap="round" /><path d="M-8 82V104M-22 108Q-8 96 8 108M32 80V104M20 108Q34 96 50 108" fill="none" stroke="#f0a92e" strokeWidth="6" strokeLinecap="round" />
      <g className="head">
        <path d="M-56-128C-62-176-28-198 10-196C46-194 68-170 68-138C68-98 40-70 4-70C-32-70-52-94-56-128Z" fill="#fbf4e4" {...line} />
        <path d="M-56-128C-62-176-28-198 10-196C46-194 66-172 68-146Q52-154 42-140Q44-116 30-100Q18-106 18-130Q-6-120-14-76Q-50-90-56-128Z" fill="#46566b" {...line} />
        <path d="M62-144Q84-144 86-120Q86-108 78-102Q76-114 63-116Z" fill="#5f6f84" {...line} /><path d="M61-145Q72-145 74-132Q70-122 62-117Q56-132 61-145Z" fill="#f6c344" {...line} strokeWidth={2.4} />
        <path d="M14-137Q28-154 42-138" fill="none" stroke="#f6c344" strokeWidth="11" strokeLinecap="round" /><path d="M14-137Q28-154 42-138" fill="none" stroke="#231c1b" strokeWidth="5.5" strokeLinecap="round" />
      </g>
      <g transform="translate(6 -44) scale(.86)"><FanScarf /></g>
    </g>
  )
}

/** Fan scarf for the sitting Archie, in the same colours. */
export function FanScarf() {
  return (
    <g>
      <path d="M26-22L56-26L64 50H34Z" fill={BLUE} {...line} />
      <path d="M29-4L59-7L60 6L31 9ZM32 22L61 20L63 33L33 35Z" fill="#fff" />
      <path d="M36 50V60M44 50V60M52 50V60M60 50V60" {...line} />
      <path d="M-68-42Q0-10 68-42L62-14Q0 16-62-14Z" fill={RED} {...line} />
      <path d="M-40-31L-22-27L-22-1L-38-4ZM22-27L40-31L38-4L22-1Z" fill="#fff" />
    </g>
  )
}
