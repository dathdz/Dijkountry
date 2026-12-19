import records from '../data/countries.json'
import type { Code, Country } from '../types'

export const countries: Country[] = records.map((c) => ({ ...c, center: [c.center[0], c.center[1]] }))
export const byCode = Object.fromEntries(countries.map((c) => [c.code, c]))
export type Graph = ReadonlyMap<Code, ReadonlySet<Code>>
export const world: Graph = new Map(countries.map((c) => [c.code, new Set(c.neighbors)]))

export function shareBorder(a: Code, b: Code, graph = world) {
  return graph.get(a)?.has(b) ?? false
}

export function routeCounts(route: readonly Code[]) {
  return {
    countries: route.length,
    moves: Math.max(0, route.length - 1),
    intermediate: Math.max(0, route.length - 2),
  }
}

export function isValidRoute(route: readonly Code[], graph = world) {
  return (
    route.length > 0 &&
    new Set(route).size === route.length &&
    route.every((code, i) => (i === 0 ? graph.has(code) : shareBorder(route[i - 1], code, graph)))
  )
}

export function moveError(route: readonly Code[], next: Code) {
  const current = route.at(-1)
  if (!current || !world.has(current) || !world.has(next))
    return 'Please select a country from the list.'
  if (route.includes(next)) return byCode[next].name + ' is already on your route. Try Undo to go back.'
  if (!shareBorder(current, next))
    return byCode[current].name + ' and ' + byCode[next].name + ' do not share a land border.'
  return null
}
