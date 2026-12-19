import type { Code } from '../types'
import { moveError } from '../algorithms/graph'
import { shortestPath } from '../algorithms/bfs'

export type Endpoint = 'start' | 'destination'
export interface Exploration {
  start?: Code
  destination?: Code
  target: Endpoint
  mode: 'select' | 'shortest' | 'build' | 'done'
  route: Code[]
  error?: string
}

export const empty: Exploration = { target: 'start', mode: 'select', route: [] }
export type ExploreAction =
  | { type: 'select'; endpoint: Endpoint; code?: Code }
  | { type: 'focus'; endpoint: Endpoint }
  | { type: 'step'; code: Code }
  | { type: 'swap' | 'reset' | 'shortest' | 'build' | 'undo' | 'edit' }

export function explore(state: Exploration, action: ExploreAction): Exploration {
  const { start, destination, mode, route } = state
  switch (action.type) {
    case 'reset':
      return empty
    case 'focus':
      return { ...state, target: action.endpoint }
    case 'swap':
      return {
        ...empty,
        start: destination,
        destination: start,
        target: !destination ? 'start' : 'destination',
      }
    case 'edit':
      return { ...empty, start, destination }
    case 'select':
      return {
        ...empty,
        start,
        destination,
        [action.endpoint]: action.code,
        target: action.code ? (action.endpoint === 'start' ? 'destination' : 'start') : action.endpoint,
      }
    case 'shortest':
    case 'build': {
      if (!start || !destination) return { ...state, error: 'Choose a start country and a destination.' }
      const path = shortestPath(start, destination)
      if (!path) return { ...state, error: 'No land route exists between these two countries.' }
      if (action.type === 'shortest' || start === destination)
        return { ...state, mode: 'shortest', route: path, error: undefined }
      return { ...state, mode: 'build', route: [start], error: undefined }
    }
    case 'step': {
      if (mode !== 'build') return state
      const error = moveError(route, action.code)
      if (error) return { ...state, error }
      return {
        ...state,
        route: [...route, action.code],
        mode: action.code === destination ? 'done' : 'build',
        error: undefined,
      }
    }
    case 'undo':
      return mode === 'build' && route.length > 1
        ? { ...state, route: route.slice(0, -1), error: undefined }
        : state
  }
}
