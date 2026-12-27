import './art.css'

const line = { stroke: '#2d2430', strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const fur = '#1f1c23'

/** Hockey helmet without a visor: shell, ridges, vents, ear guards and chin strap. */
function Helmet() {
  const edge = { stroke: '#6a6472', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  return (
    <g>
      <path d="M-74-84Q-66-24 0-18Q66-24 74-84" fill="none" stroke="#6a6472" strokeWidth="7" />
      <path d="M-74-84Q-66-24 0-18Q66-24 74-84" fill="none" stroke="#111014" strokeWidth="4" />
      <path d="M-88-128Q-92-92-80-78Q-68-74-64-88L-62-120ZM88-128Q92-92 80-78Q68-74 64-88L62-120Z" fill="#111014" {...edge} />
      <circle cx="-76" cy="-94" r="5" fill="#6a6472" />
      <circle cx="76" cy="-94" r="5" fill="#6a6472" />
      <path d="M-90-122Q-94-176-50-196L-38-206H38L50-196Q94-176 90-122Q48-136 0-136Q-48-136-90-122Z" fill="#111014" {...edge} />
      <path d="M-84-146Q-44-162 0-162Q44-162 84-146" fill="none" {...edge} />
      <path d="M-38-204L-30-164M38-204L30-164" fill="none" {...edge} />
      <path d="M-17-196H17L14-184H-14ZM-14-177H14L12-169H-12Z" fill="#3b3743" />
      <path d="M-68-170Q-60-184-48-188M68-170Q60-184 48-188" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      <path d="M-58-148Q-48-151-38-152" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".5" />
    </g>
  )
}

function Arm({ side }: { side: 'left' | 'right' }) {
  return (
    <g transform={side === 'left' ? 'translate(-62 -14)' : 'translate(62 -14) scale(-1 1)'}>
      <g className="ref-arm">
        <path d="M-14-8Q0-24 16-10L88-58L104-32L22 26Q-6 24-14-8Z" fill="#fff" {...line} />
        <path d="M24-15L40 14M50-33L66-5M76-50L91-23" stroke="#26232b" strokeWidth="11" />
        <path d="M60-39L76-12L86-19L70-46Z" fill="#f07b22" />
        <path d="M86-60Q88-86 104-88Q110-88 110-78Q118-92 126-86Q130-80 124-72Q136-78 139-70Q140-62 130-58Q140-56 138-48Q132-34 108-30Z" fill="#f3a9a0" {...line} />
      </g>
    </g>
  )
}

/** Our own mole. He only appears when a chapter is still locked, never in the story. */
export function Referee({ label }: { label: string }) {
  return (
    <svg viewBox="-200 -235 400 385" role="img" aria-label={label} className="referee">
      <ellipse cx="0" cy="130" rx="120" ry="12" fill="#3b2a3f" opacity=".16" />
      <g className="ref-body">
        <path d="M-54 112Q-60 132-30 132H-8V104ZM54 112Q60 132 30 132H8V104Z" fill="#26232b" {...line} />
        <path d="M-66-20Q-84 60-66 112Q0 130 66 112Q84 60 66-20Q0-52-66-20Z" fill="#fff" {...line} />
        <g stroke="#26232b" strokeWidth="13">
          <path d="M0-34V120M-27-32Q-32 50-27 118M27-32Q32 50 27 118M-53-24Q-66 50-54 112M53-24Q66 50 54 112" fill="none" />
        </g>
        <path d="M-66-20Q-84 60-66 112Q0 130 66 112Q84 60 66-20Q0-52-66-20Z" fill="none" {...line} />
        <path d="M-24-34L0 24L24-34" fill="none" stroke="#c9342f" strokeWidth="5" />
        <path d="M-12 22H14A11 11 0 1 1 2 38H-12Z" fill="#f3c33c" {...line} />
        <path d="M-44-42L-50-12L-18 6L0-20L18 6L50-12L44-42Z" fill="#26232b" stroke="#55505e" strokeWidth="2.5" strokeLinejoin="round" />
        <g className="ref-head">
          <path d="M-72-100Q-80-28 0-24Q80-28 72-100Q60-150 0-150Q-60-150-72-100Z" fill={fur} {...line} />
          <path d="M-62-62Q-56-42-36-35M62-62Q56-42 36-35" fill="none" stroke="#55505e" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-27" cy="-90" r="19" fill="#fff" {...line} />
          <circle cx="27" cy="-90" r="19" fill="#fff" {...line} />
          <path d="M-46-90A19 19 0 1 1-8-90A19 19 0 1 1-46-90M8-90A19 19 0 1 1 46-90A19 19 0 1 1 8-90M-8-93Q0-98 8-93" fill="none" stroke="#e0b04a" strokeWidth="4" />
          <circle cx="-23" cy="-88" r="6.5" fill="#17151b" />
          <circle cx="23" cy="-88" r="6.5" fill="#17151b" />
          <path d="M-49-114L-9-101V-113L-46-124ZM49-114L9-101V-113L46-124Z" fill={fur} />
          <path d="M-47-112L-10-101M47-112L10-101" stroke="#6a6472" strokeWidth="4" strokeLinecap="round" />
          <path d="M-38-54L-68-60M-38-47L-66-44M38-54L68-60M38-47L66-44" stroke="#8d8794" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-24-60Q0-84 24-60Q20-42 0-40Q-20-42-24-60Z" fill="#f3a9a0" {...line} />
          <ellipse cx="-7" cy="-64" rx="6" ry="3.5" fill="#fff" opacity=".6" />
          <path d="M-14-29Q0-37 14-29" fill="none" stroke="#f3a9a0" strokeWidth="4" strokeLinecap="round" />
          <Helmet />
        </g>
        <Arm side="right" />
        <Arm side="left" />
      </g>
    </svg>
  )
}
