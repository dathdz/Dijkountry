import { moveError } from '../algorithms/graph'
import { randomPair } from '../algorithms/bfs'
import type { Challenge, Code, Pair } from '../types'

export function begin(pair: Pair = randomPair(), now = Date.now()): Challenge {
  return {
    start: pair.start,
    destination: pair.destination,
    route: [pair.start],
    status: 'playing',
    elapsed: 0,
    startedAt: now,
  }
}
export function elapsedTime(game: Challenge, now = Date.now()) {
  return game.status === 'playing'
    ? Math.max(0, Math.floor((now - game.startedAt) / 1000))
    : game.elapsed
}
export function advance(game: Challenge, next: Code, now = Date.now()) {
  const error = moveError(game.route, next)
  if (error || game.status !== 'playing') return { game, error }
  const updated: Challenge = { ...game, route: [...game.route, next] }
  if (next === game.destination) {
    updated.elapsed = elapsedTime(game, now)
    updated.status = 'completed'
  }
  return { game: updated, error: null }
}
export function undo(game: Challenge): Challenge {
  if (game.route.length < 2 || game.status !== 'playing') return game
  return { ...game, route: game.route.slice(0, -1) }
}
export function surrender(game: Challenge, now = Date.now()): Challenge {
  if (game.status !== 'playing') return game
  return { ...game, status: 'surrendered', elapsed: elapsedTime(game, now) }
}
export function formatTime(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(seconds / 60)
  return (
    (minutes > 59 ? pad(Math.floor(minutes / 60)) + ':' : '') +
    pad(minutes % 60) +
    ':' +
    pad(seconds % 60)
  )
}
