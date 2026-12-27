export type Pt = [number, number]

/** Small repeatable random generator, so the fur looks the same on every render. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function smooth(points: Pt[], perSegment = 24): Pt[] {
  const n = points.length
  const out: Pt[] = []
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n])
    for (let j = 0; j < perSegment; j++) {
      const t = j / perSegment
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
      out.push([at(0), at(1)])
    }
  }
  return out
}

const f = (n: number) => n.toFixed(1)

interface FurOptions {
  /** Length of a tuft. */
  size?: number
  /** Width of a tuft along the outline. */
  step?: number
  /** Direction in which the hair falls, added to every tip. */
  lean?: Pt
  seed?: number
}

/** Closed outline through the points (clockwise on screen) with tufts of hair along the edge. */
export function furPath(points: Pt[], { size = 8, step = 16, lean = [0, 4], seed = 7 }: FurOptions = {}): string {
  const line = smooth(points)
  const random = seeded(seed)
  const base: Pt[] = [line[0]]
  let walked = 0
  let next = step
  for (let i = 1; i < line.length; i++) {
    walked += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    if (walked >= next) {
      base.push(line[i])
      next = walked + step * (0.7 + random() * 0.6)
    }
  }
  let path = `M${f(base[0][0])} ${f(base[0][1])}`
  base.forEach((p, i) => {
    const q = base[(i + 1) % base.length]
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
    const length = Math.hypot(dx, dy) || 1
    const out = size * (0.6 + random() * 0.7)
    const [nx, ny] = [dy / length, -dx / length]
    const tip: Pt = [p[0] + dx * 0.62 + nx * out + lean[0], p[1] + dy * 0.62 + ny * out + lean[1]]
    path += `Q${f(p[0] + dx * 0.2 + nx * out * 0.75)} ${f(p[1] + dy * 0.2 + ny * out * 0.75)} ${f(tip[0])} ${f(tip[1])}`
    path += `Q${f(q[0] + nx * out * 0.25)} ${f(q[1] + ny * out * 0.25)} ${f(q[0])} ${f(q[1])}`
  })
  return `${path}Z`
}
