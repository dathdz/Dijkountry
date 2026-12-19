import { useEffect, useState } from 'react'
import { randomPair } from '../algorithms/bfs'
import { advance, begin, elapsedTime, surrender, undo } from '../services/game'
import { playerStore } from '../services/player'
import type { Challenge, Code, Difficulty } from '../types'

export function useChallenge() {
  const [state, setState] = useState(() => {
    const { games, mode } = playerStore.read()
    return { mode, game: games[mode] ?? begin() }
  })
  const { mode, game } = state
  const [error, setError] = useState<string | null>(null)
  const [temporary, setTemporary] = useState(playerStore.isTemporary)
  useEffect(() => {
    const initial = playerStore.read()
    if (!initial.games[mode]) playerStore.commit(mode, game)
  }, [mode, game])

  function update(next: Challenge, ended?: Challenge, level = mode) {
    playerStore.commit(level, next, ended)
    setState({ mode: level, game: next })
    setTemporary(playerStore.isTemporary())
    setError(null)
  }
  function setMode(level: Difficulty) {
    if (level !== mode) update(playerStore.read().games[level] ?? begin(), undefined, level)
  }
  function move(code: Code) {
    const result = advance(game, code)
    if (result.error) setError(result.error)
    else update(result.game, result.game.status === 'completed' ? result.game : undefined)
  }
  function giveUp() {
    const finished = surrender(game)
    update(finished, finished)
  }
  function newGame() {
    const abandoned = game.status === 'playing' && game.route.length > 1
    update(begin(randomPair(game)), abandoned ? { ...game, elapsed: elapsedTime(game) } : undefined)
  }
  return {
    mode,
    game,
    error,
    temporary,
    move,
    newGame,
    setMode,
    giveUp,
    restart: () => update(begin(game)),
    goBack: () => update(undo(game)),
  }
}
