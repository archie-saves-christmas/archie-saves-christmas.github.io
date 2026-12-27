/** Reads the decoration of the gingerbread back from what chapter 4 stored ("dot:colour"). */
export function readIcing(stored: string[] = []): number[] {
  const icing: number[] = []
  for (const entry of stored) {
    const match = entry.match(/^(\d):(\d)$/)
    if (match) icing[Number(match[1])] = Number(match[2])
  }
  return icing
}
