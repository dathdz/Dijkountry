import { expect, it } from 'vitest'
import { empty, explore } from '../src/services/explore'

const pair = { ...empty, start: 'PRT', destination: 'DEU' }
it('finds, reverses and resets an itinerary', () => {
  const result = explore(pair, { type: 'shortest' })
  expect(result.route).toEqual(['PRT', 'ESP', 'FRA', 'DEU'])
  const swapped = explore(result, { type: 'swap' })
  expect(swapped.route).toEqual([])
  expect(explore(swapped, { type: 'shortest' }).route).toEqual([...result.route].reverse())
  expect(explore(result, { type: 'reset' })).toBe(empty)
})
it('builds and corrects a custom route', () => {
  const start = explore(pair, { type: 'build' })
  const step = explore(start, { type: 'step', code: 'ESP' })
  expect(explore(step, { type: 'step', code: 'DEU' }).error).toContain('do not share')
  expect(explore(step, { type: 'undo' })).toEqual(start)
  const france = explore(step, { type: 'step', code: 'FRA' })
  expect(explore(france, { type: 'step', code: 'DEU' }).mode).toBe('done')
})
it('explains unreachable and identical endpoints', () => {
  expect(explore({ ...pair, destination: 'JPN' }, { type: 'build' }).error).toBe(
    'No land route exists between these two countries.',
  )
  expect(explore({ ...pair, destination: 'PRT' }, { type: 'shortest' }).route).toEqual(['PRT'])
})
