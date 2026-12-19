import { expect, it } from 'vitest'
import { separateMarkers } from '../src/utils/markers'

it('separates dense map labels and leaves distant markers in place', () => {
  const markers = separateMarkers([
    { code: 'ITA', x: 1, y: 1, radius: 13 },
    { code: 'VAT', x: 2, y: 3, radius: 13 },
    { code: 'SMR', x: 7, y: 1, radius: 10 },
    { code: 'DEU', x: 200, y: 150, radius: 10 },
  ])
  for (const [i, a] of markers.entries()) {
    for (const b of markers.slice(i + 1)) {
      expect(Math.hypot(a.x + a.dx - b.x - b.dx, a.y + a.dy - b.y - b.dy)).toBeGreaterThan(
        a.radius + b.radius,
      )
    }
  }
  expect(markers.at(-1)).toMatchObject({ dx: 0, dy: 0 })
})
