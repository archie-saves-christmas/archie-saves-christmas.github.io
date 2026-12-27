type Sound = 'tap' | 'found' | 'success' | 'whistle' | 'silly'

// [frequency in Hz, start in s, length in s]
const NOTES: Record<Sound, [number, number, number][]> = {
  tap: [[520, 0, 0.07]],
  found: [[784, 0, 0.14], [1175, 0.1, 0.25]],
  success: [[523, 0, 0.2], [659, 0.14, 0.2], [784, 0.28, 0.2], [1047, 0.42, 0.55]],
  whistle: [[2350, 0, 0.13], [2350, 0.19, 0.4]],
  silly: [[330, 0, 0.12], [247, 0.11, 0.2]],
}

let context: AudioContext | null = null

/** Small synthesised sounds, so there are no audio files to load. Only ever called after a tap. */
function ring(notes: [number, number, number][], type: OscillatorType, volume: number): void {
  if (typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    void context.resume()
    const start = context.currentTime + 0.01
    for (const [frequency, delay, length] of notes) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = type
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0, start + delay)
      gain.gain.linearRampToValueAtTime(volume, start + delay + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + delay + length)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start + delay)
      oscillator.stop(start + delay + length + 0.02)
    }
  } catch {
    // Sound is a bonus. Never let it break the game.
  }
}

export function playSound(sound: Sound, enabled: boolean): void {
  if (enabled) ring(NOTES[sound], sound === 'whistle' ? 'square' : 'triangle', sound === 'whistle' ? 0.025 : 0.12)
}

/** One stroke of a bell. */
export function playNote(frequency: number, enabled: boolean): void {
  if (enabled) ring([[frequency, 0, 0.9], [frequency * 2.76, 0, 0.25]], 'sine', 0.12)
}
