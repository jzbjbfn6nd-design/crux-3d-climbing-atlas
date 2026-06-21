// Maps a French / Font climbing grade string to a 0..1 difficulty value,
// and that difficulty to a topo-style color ramp (green → red → purple).

export function gradeToDiff(grade) {
  if (!grade) return 0.4
  const m = String(grade).match(/(\d+)\s*([abc])?\s*(\+)?/i)
  if (!m) return 0.4
  const num = parseInt(m[1], 10)
  const letter = m[2] ? { a: 0, b: 1, c: 2 }[m[2].toLowerCase()] : 1
  const plus = m[3] ? 0.5 : 0
  const score = num + (letter + plus) / 3 // ~4.0 .. ~9.5
  return clamp((score - 4) / (9.6 - 4), 0, 1)
}

// Topo color ramp. Green (easy) → yellow → orange → red → purple (hardest).
export function diffColor(d) {
  let h, l
  if (d < 0.8) {
    h = 132 - (d / 0.8) * 132 // 132 (green) → 0 (red)
    l = 47
  } else {
    h = 360 - ((d - 0.8) / 0.2) * 68 // 360 → 292 (purple)
    l = 56
  }
  return `hsl(${Math.round(h)}, 72%, ${l}%)`
}

export function gradeBand(d) {
  if (d < 0.33) return 'Beginner'
  if (d < 0.55) return 'Intermediate'
  if (d < 0.75) return 'Advanced'
  if (d < 0.9) return 'Expert'
  return 'Elite'
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}
