/** The ice, the crowd and the goal, for a picture of 400 by 360. */
export function Ice() {
  return (
    <>
      <rect width="400" height="360" fill="#d6ebf5" />
      <g fill="#8d97b8">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={14 + i * 29} cy={i % 2 ? 22 : 30} r="13" fill={['#7d6ba0', '#c9605a', '#4f7fb5', '#d9a24a'][i % 4]} />)}</g>
      <rect y="38" width="400" height="26" fill="#fff" stroke="#4b2f1f" strokeWidth="3" />
      <rect y="56" width="400" height="8" fill="#f6c344" />
      <path d="M0 196H400" stroke="#d2322d" strokeWidth="4" />
      <path d="M96 198Q110 250 200 250T304 198Z" fill="#a9d6ee" stroke="#d2322d" strokeWidth="3" />
      <path d="M96 76H304V196H96Z" fill="#f6fbfe" />
      <path d={`M${Array.from({ length: 12 }, (_, i) => `${112 + i * 16} 76V196`).join('M')}M96 92H304M96 108H304M96 124H304M96 140H304M96 156H304M96 172H304`} stroke="#b9cfdc" strokeWidth="1.5" />
      <path d="M94 198V74H306V198" fill="none" stroke="#d2322d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** The end of her own stick, seen from behind. */
export function Stick() {
  return (
    <g pointerEvents="none">
      <path d="M306 356L238 332H214" fill="none" stroke="#4b2f1f" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M306 356L238 332H214" fill="none" stroke="#e6cf9f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

export function Puck() {
  return (
    <>
      <path d="M-15-3V4Q-15 11 0 11T15 4V-3Z" fill="#17151b" />
      <ellipse cy="-3" rx="15" ry="7" fill="#3b3743" stroke="#17151b" strokeWidth="2" />
    </>
  )
}
