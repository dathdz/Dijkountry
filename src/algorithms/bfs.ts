import { isValidRoute, world } from './graph'
import type { Code, Pair } from '../types'

function traverse(start: Code, graph: typeof world, stop?: Code) {
  const parents = new Map<Code, Code>()
  const distances = new Map<Code, number>()
  if (!graph.has(start)) return { parents, distances }

  const queue = [start]
  distances.set(start, 0)
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i]
    if (current === stop) break
    for (const next of graph.get(current) ?? []) {
      if (distances.has(next)) continue
      distances.set(next, distances.get(current)! + 1)
      parents.set(next, current)
      queue.push(next)
    }
  }
  return { parents, distances }
}

export function shortestPath(start: Code, end: Code, graph = world): Code[] | null {
  const { parents, distances } = traverse(start, graph, end)
  if (!distances.has(end)) return null
  const route = [end]
  while (route.at(-1) !== start) route.push(parents.get(route.at(-1)!)!)
  return route.reverse()
}

export function minCrossings(start: Code, end: Code, graph = world) {
  return traverse(start, graph, end).distances.get(end) ?? null
}

export function connected(start: Code, end: Code, graph = world) {
  return minCrossings(start, end, graph) !== null
}

export function isOptimal(route: readonly Code[], graph = world) {
  return isValidRoute(route, graph) && minCrossings(route[0], route.at(-1)!, graph) === route.length - 1
}

let pairs: Pair[] | undefined
export function randomPair(previous?: Pair, random = Math.random): Pair {
  // Enumerate once. There is no retry loop for isolated vertices or small components.
  if (!pairs) {
    pairs = []
    for (const start of world.keys()) {
      for (const [destination, distance] of traverse(start, world).distances) {
        if (distance >= 2 && distance <= 6) pairs.push({ start, destination })
      }
    }
  }
  let index = Math.floor(random() * pairs.length)
  if (pairs[index].start === previous?.start && pairs[index].destination === previous.destination) {
    index = (index + 1) % pairs.length
  }
  return { ...pairs[index] }
}
