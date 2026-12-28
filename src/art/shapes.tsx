const point = (radius: number, degrees: number) => {
  const a = ((degrees - 90) * Math.PI) / 180
  return `${(Math.cos(a) * radius).toFixed(1)} ${(Math.sin(a) * radius).toFixed(1)}`
}

/** Five-pointed star around 0,0 with a radius of 100. */
export const STAR_PATH = `M${Array.from({ length: 10 }, (_, i) => point(i % 2 ? 45 : 100, i * 36)).join('L')}Z`

/** One fifth of that star, with its tip pointing up. */
export const STAR_PIECE = `M0 0L${point(45, -36)}L${point(100, 0)}L${point(45, 36)}Z`

/** Paw print in a 20 by 20 box. */
export function PawShape() {
  return <><ellipse cx="10" cy="13.5" rx="4.8" ry="4" /><circle cx="3.8" cy="9" r="2" /><circle cx="7.6" cy="5" r="2.1" /><circle cx="12.4" cy="5" r="2.1" /><circle cx="16.2" cy="9" r="2" /></>
}

/** The hearts that are left, from right to left, for a dark background. */
export function Hearts({ left, of, x, y }: { left: number; of: number; x: number; y: number }) {
  return Array.from({ length: of }, (_, i) => <path key={i} transform={`translate(${x - i * 34} ${y}) scale(.8)`} d="M0 14C-30-6-16-26 0-12C16-26 30-6 0 14Z" fill={i < left ? '#e2574f' : 'none'} stroke="#fff8e8" strokeWidth="3" />)
}
