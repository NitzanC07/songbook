const SHARP = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
const FLAT = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
const RE = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/

const shift = (note, k, flat) => {
  const i = SHARP.indexOf(note) >= 0 ? SHARP.indexOf(note) : FLAT.indexOf(note)
  if (i < 0) return note
  return (flat ? FLAT : SHARP)[(((i + k) % 12) + 12) % 12]
}

export function transposeChord(c, k) {
  const m = c.match(RE)
  if (!m || !k) return c
  const flat = m[1].includes('b') || !!m[3]?.includes('b')
  return shift(m[1], k, flat) + m[2] + (m[3] ? '/' + shift(m[3], k, flat) : '')
}

// "Am . G | C"  ->  [["Am","G"],["C"]]   (תיבות מופרדות ב-|, אקורדים באותה תיבה ב-.)
export function parseChordLine(line, k = 0) {
  return line
    .split('|')
    .map(bar => bar.split(/\s\.\s|\s\.|\.\s/).map(c => c.trim()).filter(Boolean).map(c => transposeChord(c, k)))
    .filter(bar => bar.length)
}
