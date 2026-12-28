/**
 * Which pieces of a text stay empty when it is cut into cols by rows? That depends on the language, the font and the
 * screen, so the text is drawn once more on a hidden canvas, letter by letter in the same places, to look for ink.
 */
export function blankPieces(text: HTMLElement, cols: number, rows: number): boolean[] {
  const box = text.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  const width = (canvas.width = Math.round(box.width))
  const height = (canvas.height = Math.round(box.height))
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context || !width || !height) return Array<boolean>(cols * rows).fill(false)

  const range = document.createRange()
  const nodes = document.createTreeWalker(text, NodeFilter.SHOW_TEXT)
  while (nodes.nextNode()) {
    const node = nodes.currentNode as Text
    const style = getComputedStyle(node.parentElement!)
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const ascent = context.measureText('x').fontBoundingBoxAscent
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const place = range.getBoundingClientRect()
      context.fillText(node.data[i], place.left - box.left, place.top - box.top + ascent)
    }
  }

  const ink = Array<number>(cols * rows).fill(0)
  const { data } = context.getImageData(0, 0, width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 60) ink[Math.floor((y * rows) / height) * cols + Math.floor((x * cols) / width)]++
    }
  }
  // A speck that nobody would notice does not count.
  return ink.map((pixels) => pixels < 6)
}
