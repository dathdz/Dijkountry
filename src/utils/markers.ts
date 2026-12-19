interface Anchor {
  code: string
  x: number
  y: number
  radius: number
}

// Use screen coordinates so two countries can keep separate labels even when zoomed out.
export function separateMarkers(anchors: Anchor[]) {
  const placed: Anchor[] = []
  return anchors.map((anchor) => {
    let { x, y } = anchor
    let ring = 1
    while (
      placed.some((other) => Math.hypot(other.x - x, other.y - y) < anchor.radius + other.radius + 3)
    ) {
      const angle = ring * 2.39996
      const distance = 16 + Math.sqrt(ring) * 6
      x = anchor.x + Math.cos(angle) * distance
      y = anchor.y + Math.sin(angle) * distance
      ring++
    }
    placed.push({ ...anchor, x, y })
    return { ...anchor, dx: x - anchor.x, dy: y - anchor.y }
  })
}
