/** The wires of chapter 6. Every tile has wires to some of its sides: 1 is up, 2 right, 4 down and 8 left. */
export interface CircuitLevel {
  cols: number
  rows: number
  /** At least so many lamps. */
  lamps: number
}
export const SMALL: CircuitLevel = { cols: 4, rows: 4, lamps: 4 }
export const LARGE: CircuitLevel = { cols: 6, rows: 6, lamps: 9 }

export interface Circuit extends CircuitLevel { source: number; wires: number[] }

export const SIDES = [1, 2, 4, 8] as const
const opposite = (side: number) => (side < 4 ? side * 4 : side / 4)
export const turn = (wires: number) => ((wires << 1) | (wires >> 3)) & 15
export const isLamp = (circuit: Circuit, tile: number) => tile !== circuit.source && SIDES.includes(circuit.wires[tile] as 1)
export const countLamps = (circuit: Circuit) => circuit.wires.filter((_, tile) => isLamp(circuit, tile)).length

function neighbour({ cols, rows }: Pick<CircuitLevel, 'cols' | 'rows'>, tile: number, side: number): number | null {
  const [x, y] = [(tile % cols) + (side === 2 ? 1 : side === 8 ? -1 : 0), Math.floor(tile / cols) + (side === 4 ? 1 : side === 1 ? -1 : 0)]
  return x < 0 || y < 0 || x >= cols || y >= rows ? null : y * cols + x
}

/** All tiles that the power reaches from the socket. */
export function powered(circuit: Circuit): Set<number> {
  const reached = new Set([circuit.source])
  for (const tile of reached) {
    for (const side of SIDES) {
      const next = circuit.wires[tile] & side ? neighbour(circuit, tile, side) : null
      if (next !== null && circuit.wires[next] & opposite(side)) reached.add(next)
    }
  }
  return reached
}

/** Whether every lamp shines. */
export function isLit(circuit: Circuit): boolean {
  const reached = powered(circuit)
  return circuit.wires.every((_, tile) => !isLamp(circuit, tile) || reached.has(tile))
}

export const turnTile = (circuit: Circuit, tile: number): Circuit =>
  tile === circuit.source ? circuit : { ...circuit, wires: circuit.wires.map((wires, i) => (i === tile ? turn(wires) : wires)) }

/** A circuit that is complete: the wires grow from the socket until every tile has some, with at most three on one tile. */
export function growCircuit(level: CircuitLevel, random: () => number = Math.random): Circuit {
  const size = level.cols * level.rows
  for (;;) {
    const source = Math.floor(random() * size)
    const wires = Array<number>(size).fill(0)
    const open = [source]
    while (open.length) {
      // Mostly from the newest tile, which makes long wires, sometimes from an older one, which makes branches.
      const at = random() < 0.6 ? open.length - 1 : Math.floor(random() * open.length)
      const tile = open[at]
      const used = SIDES.filter((side) => wires[tile] & side).length
      const free = SIDES.filter((side) => {
        const next = neighbour(level, tile, side)
        return next !== null && !wires[next] && next !== source
      })
      if (!free.length || used === 3) {
        open.splice(at, 1)
        continue
      }
      const side = free[Math.floor(random() * free.length)]
      const next = neighbour(level, tile, side)!
      wires[tile] |= side
      wires[next] |= opposite(side)
      open.push(next)
    }
    const circuit = { ...level, source, wires }
    if (wires.every(Boolean) && countLamps(circuit) >= level.lamps) return circuit
  }
}

/** A complete circuit with every tile turned by lot, so that no lamp shines yet. */
export function makeCircuit(level: CircuitLevel, random: () => number = Math.random): Circuit {
  for (;;) {
    let circuit = growCircuit(level, random)
    circuit.wires.forEach((_, tile) => {
      for (let i = Math.floor(random() * 4); i > 0; i--) circuit = turnTile(circuit, tile)
    })
    const reached = powered(circuit)
    if (!circuit.wires.some((_, tile) => isLamp(circuit, tile) && reached.has(tile))) return circuit
  }
}
