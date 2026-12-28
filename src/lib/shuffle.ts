/** The numbers 0 to count - 1 in random order, with no number left at its own place. */
export function shuffled(count: number, random: () => number = Math.random): number[] {
  // Sattolo's way of shuffling: like the usual one, but it never swaps an item with itself.
  const list = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * i)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
