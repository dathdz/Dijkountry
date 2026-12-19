import { expect, it } from 'vitest'
import { advance, begin, formatTime, surrender, undo } from '../src/services/game'
import { searchCountries } from '../src/utils/search'
const game = begin({ start: 'VNM', destination: 'MNG' }, 1000)
it('keeps invalid attempts free and supports undo and restart', () => {
  expect(advance(game, 'JPN').game).toBe(game)
  const step = advance(game, 'CHN').game
  expect(advance(step, 'VNM').game).toBe(step)
  expect(undo(step)).toEqual(game)
  expect(begin(step, 1000)).toEqual(game)
})
it('stops on arrival and freezes time', () => {
  const result = advance(advance(game, 'CHN').game, 'MNG', 64000).game
  expect(result.status).toBe('completed')
  expect(formatTime(result.elapsed)).toBe('01:03')
  expect(undo(result)).toBe(result)
  expect(advance(result, 'RUS').game).toBe(result)
})
it('can end early without counting a win', () => {
  expect(surrender(game, 11000)).toMatchObject({ status: 'surrendered', elapsed: 10 })
})
it('matches aliases, accents and ISO codes', () => {
  expect(searchCountries('viet nam')[0].code).toBe('VNM')
  expect(searchCountries('UK')[0].code).toBe('GBR')
  expect(searchCountries('DEU')[0].name).toBe('Germany')
})
