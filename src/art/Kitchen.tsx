/** The tiled kitchen wall behind Archie, for a scene 400 wide and up to 210 high. */
export function Tiles() {
  return (
    <>
      <rect width="400" height="210" fill="#cfe5d6" />
      <g stroke="#bcd8c5" strokeWidth="3">{[40, 80, 120].map((y) => <path key={y} d={`M0 ${y}H400`} />)}{[50, 110, 170, 230, 290, 350].map((x) => <path key={x} d={`M${x} 0V150`} />)}</g>
      <path d="M20 0Q40 26 60 0M90 0Q104 16 118 0" fill="#fff" />
    </>
  )
}
