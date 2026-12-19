import { connected, isOptimal, minCrossings } from '../algorithms/bfs'
import { isValidRoute, world } from '../algorithms/graph'
import type { Challenge, Difficulty } from '../types'

type HistoryEntry = Pick<Challenge, 'start' | 'destination' | 'elapsed' | 'route'> & {
  endedAt: number
  outcome: 'perfect' | 'completed' | 'surrendered' | 'abandoned'
}
export interface Statistics {
  total: number
  completed: number
  perfect: number
  totalMoves: number
  fastest: number | null
  recent: HistoryEntry[]
}
interface Player {
  mode: Difficulty
  games: Partial<Record<Difficulty, Challenge>>
  stats: Record<Difficulty, Statistics>
}

const key = 'dijkountry.player.v1'
function blank(): Statistics {
  return { total: 0, completed: 0, perfect: 0, totalMoves: 0, fastest: null, recent: [] }
}
const validNumber = (value: number) => Number.isSafeInteger(value) && value >= 0

function validRoute(game: Pick<Challenge, 'start' | 'destination' | 'elapsed' | 'route'>) {
  return (
    Array.isArray(game.route) &&
    game.route[0] === game.start &&
    isValidRoute(game.route) &&
    world.has(game.destination) &&
    game.start !== game.destination &&
    connected(game.start, game.destination) &&
    validNumber(game.elapsed)
  )
}
function validGame(game: Challenge) {
  if (
    !validRoute(game) ||
    !validNumber(game.startedAt) ||
    !['playing', 'completed', 'surrendered'].includes(game.status)
  )
    return false
  return game.status === 'completed'
    ? game.route.at(-1) === game.destination
    : !game.route.includes(game.destination)
}
function validStats(stats: Statistics) {
  return (
    [stats.total, stats.completed, stats.perfect, stats.totalMoves].every(validNumber) &&
    stats.total >= stats.completed &&
    stats.completed >= stats.perfect &&
    (stats.fastest === null || validNumber(stats.fastest)) &&
    Array.isArray(stats.recent) &&
    stats.recent.every(
      (row) =>
        validRoute(row) &&
        validNumber(row.endedAt) &&
        ['perfect', 'completed', 'surrendered', 'abandoned'].includes(row.outcome),
    )
  )
}
function restore(raw: string | null): Player {
  const player: Player = { mode: 'easy', games: {}, stats: { easy: blank(), hard: blank() } }
  if (!raw) return player
  try {
    const data: Player = JSON.parse(raw)
    if (data.mode === 'hard') player.mode = 'hard'
    for (const mode of ['easy', 'hard'] as const) {
      const game = data.games?.[mode]
      if (game && validGame(game)) player.games[mode] = game
      if (data.stats?.[mode] && validStats(data.stats[mode])) player.stats[mode] = data.stats[mode]
    }
  } catch {
    /* Ignore damaged records and retain any validated sections. */
  }
  return player
}

export function summarize(stats: Statistics) {
  return { ...stats, average: stats.completed ? stats.totalMoves / stats.completed : null }
}

function record(stats: Statistics, game: Challenge): Statistics {
  const completed = game.status === 'completed'
  const perfect = completed && isOptimal(game.route)
  const row: HistoryEntry = {
    start: game.start,
    destination: game.destination,
    route: game.route,
    elapsed: game.elapsed,
    outcome: perfect
      ? 'perfect'
      : completed
        ? 'completed'
        : game.status === 'surrendered'
          ? 'surrendered'
          : 'abandoned',
    endedAt: Date.now(),
  }
  return {
    total: stats.total + 1,
    completed: stats.completed + Number(completed),
    perfect: stats.perfect + Number(perfect),
    totalMoves: stats.totalMoves + (completed ? game.route.length - 1 : 0),
    fastest: completed ? Math.min(stats.fastest ?? Infinity, game.elapsed) : stats.fastest,
    recent: [row, ...stats.recent].slice(0, 10),
  }
}

export function optimalMoves(entry: HistoryEntry) {
  return minCrossings(entry.start, entry.destination)
}

type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>
export function createPlayerStore(getStorage: () => StorageAdapter) {
  let fallback: Player | undefined
  function read() {
    if (fallback) return fallback
    try {
      return restore(getStorage().getItem(key))
    } catch {
      fallback = restore(null)
      return fallback
    }
  }
  function save(data: Player) {
    try {
      getStorage().setItem(key, JSON.stringify(data))
      fallback = undefined
    } catch {
      fallback = data
    }
  }
  return {
    read,
    isTemporary: () => !!fallback,
    selectMode(mode: Difficulty) {
      save({ ...read(), mode })
    },
    commit(mode: Difficulty, game: Challenge, ended?: Challenge) {
      const data = read()
      data.mode = mode
      data.games[mode] = game
      if (ended) data.stats[mode] = record(data.stats[mode], ended)
      save(data)
    },
    clearStats() {
      const data = read()
      data.stats = { easy: blank(), hard: blank() }
      save(data)
    },
  }
}
export const playerStore = createPlayerStore(() => window.localStorage)
