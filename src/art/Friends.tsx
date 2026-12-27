const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/* The friends from the forest and the garden, each drawn around 0,0. */

export function Owl() {
  return (
    <g>
      <path d="M-20-20L-10-14H10L20-20V8Q20 26 0 26Q-20 26-20 8Z" fill="#9b7653" {...line} />
      <circle cx="-8" cy="-3" r="8" fill="#fff8e8" {...line} /><circle cx="8" cy="-3" r="8" fill="#fff8e8" {...line} />
      <path d="M-13-4H-3M3-4H13" {...line} /><path d="M-4 5H4L0 12Z" fill="#f0923c" />
    </g>
  )
}

export function Hedgehog() {
  return (
    <g>
      <path d="M-32 18L-36 4L-26 4L-28-10L-16-6L-12-20L-2-10L8-20L12-6L20 0V18Z" fill="#7d5c49" {...line} />
      <path d="M12-6Q30-4 38 12Q30 20 12 18Z" fill="#e2bf97" {...line} /><circle cx="38" cy="11" r="4" /><circle cx="23" cy="4" r="2.5" />
      <path d="M8-9L16-7V20L8 18Z" fill="#c9342f" {...line} strokeWidth={2} /><path d="M8 16L4 30H12L15 18Z" fill="#c9342f" {...line} strokeWidth={2} />
    </g>
  )
}

export function Squirrel() {
  return (
    <g>
      <path d="M8 22Q36 22 32-10Q28-32 12-24Q24-12 8 6Z" fill="#d9733a" {...line} />
      <path d="M-14 24Q-20-2-4-4Q14 0 12 24Z" fill="#d9733a" {...line} /><path d="M-20-10L-18-28L-10-20Q4-22 4-8Q2 4-12 3Q-22 0-20-10Z" fill="#d9733a" {...line} />
      <circle cx="-10" cy="-10" r="2.5" /><ellipse cx="-12" cy="10" rx="5" ry="6" fill="#8a5a3c" {...line} strokeWidth={2} />
    </g>
  )
}

export function Snowman() {
  return (
    <g>
      <circle cy="26" r="31" fill="#fff" stroke="#9fbfd2" strokeWidth="3" /><circle cy="-18" r="22" fill="#fff" stroke="#9fbfd2" strokeWidth="3" />
      <path d="M-20 0Q0 12 20 0L18 9Q0 20-18 9Z" fill="#c9342f" /><path d="M0-18L-24-12L0-10Z" fill="#f0923c" />
      <circle cx="-8" cy="-24" r="3" /><circle cx="8" cy="-24" r="3" /><circle cy="22" r="3" /><circle cy="36" r="3" />
      <path d="M-16-37H16M-11-38V-56H11V-38Z" fill="#3b3442" {...line} />
    </g>
  )
}
