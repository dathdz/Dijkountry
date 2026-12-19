import { expect, it } from 'vitest'
import { advance, begin, surrender } from '../src/services/game'
import { createPlayerStore, summarize } from '../src/services/player'

function localStorageFixture() {
  const storage = new Map<string, string>()
  return {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value)
    },
  }
}
const game = begin({ start: 'VNM', destination: 'MNG' }, 0)
const step = advance(game, 'CHN').game
const perfect = advance(step, 'MNG', 43000).game
const longer = advance(advance(step, 'RUS').game, 'MNG', 81000).game

it('persists progress and separates statistics by difficulty in localStorage', () => {
  const localStorage = localStorageFixture()
  const store = createPlayerStore(() => localStorage)
  store.commit('easy', perfect, perfect)
  store.commit('easy', longer, longer)
  store.commit('hard', step)
  const restored = createPlayerStore(() => localStorage).read()
  expect(restored.mode).toBe('hard')
  expect(restored.games.hard).toEqual(step)
  expect(summarize(restored.stats.easy)).toMatchObject({
    total: 2,
    completed: 2,
    perfect: 1,
    fastest: 43,
    average: 2.5,
  })
  expect(restored.stats.hard.total).toBe(0)
})
it('excludes incomplete attempts from completion times and averages, retains ten results', () => {
  const store = createPlayerStore(localStorageFixtureOnce())
  const stopped = surrender(step, 2000)
  for (let i = 0; i < 12; i++) store.commit('hard', stopped, stopped)
  const totals = summarize(store.read().stats.hard)
  expect(totals).toMatchObject({ total: 12, completed: 0, fastest: null, average: null })
  expect(totals.recent.length).toBe(10)
  store.clearStats()
  expect(store.read().stats.hard.total).toBe(0)
  expect(store.read().games.hard).toEqual(stopped)
})
function localStorageFixtureOnce() {
  const storage = localStorageFixture()
  return () => storage
}
it('recovers gracefully from corrupt, unavailable or full storage', () => {
  const store = createPlayerStore(() => ({
    getItem: () => '{broken',
    setItem: () => {
      throw Error('quota')
    },
  }))
  expect(store.read().stats.easy.total).toBe(0)
  store.commit('easy', step)
  expect(store.read().games.easy).toEqual(step)
  expect(store.isTemporary()).toBe(true)
  const blocked = createPlayerStore(() => {
    throw Error('blocked')
  })
  blocked.commit('hard', game)
  expect(blocked.read().games.hard).toEqual(game)
})
