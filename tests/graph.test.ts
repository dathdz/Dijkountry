import { describe, it, expect } from 'vitest'
import { geoContains } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { readFileSync, existsSync } from 'node:fs'
import { connected, minCrossings, shortestPath, randomPair, isOptimal } from '../src/algorithms/bfs'
import {
  countries,
  world,
  isValidRoute,
  moveError,
  routeCounts,
  shareBorder,
} from '../src/algorithms/graph'

describe('breadth-first search', () => {
  it('restores a shortest path, including both endpoints', () => {
    expect(shortestPath('PRT', 'DEU')).toEqual(['PRT', 'ESP', 'FRA', 'DEU'])
    expect(minCrossings('VNM', 'DEU')).toBe(4)
    expect(shortestPath('VNM', 'MNG')).toEqual(['VNM', 'CHN', 'MNG'])
  })
  it('handles a single vertex and invalid codes', () => {
    expect(shortestPath('JPN', 'JPN')).toEqual(['JPN'])
    expect(minCrossings('JPN', 'JPN')).toBe(0)
    expect(shortestPath('???', '???')).toBeNull()
  })
  it('handles isolated vertices and disconnected components', () => {
    expect(shortestPath('JPN', 'VNM')).toBeNull()
    expect(connected('USA', 'GBR')).toBe(false)
    expect(minCrossings('IRL', 'FRA')).toBeNull()
  })
  it('handles cycles and accepts either shortest route', () => {
    const graph = new Map([
      ['A', new Set(['B', 'C'])],
      ['B', new Set(['A', 'C', 'D'])],
      ['C', new Set(['A', 'B', 'D'])],
      ['D', new Set(['B', 'C'])],
      ['E', new Set<string>()],
    ])
    expect(shortestPath('A', 'D', graph)).toEqual(['A', 'B', 'D'])
    expect(isOptimal(['A', 'C', 'D'], graph)).toBe(true)
    expect(isOptimal(['A', 'B', 'C', 'D'], graph)).toBe(false)
    expect(shortestPath('A', 'E', graph)).toBeNull()
  })
  it('generates distinct connected endpoints with 2–6 crossings', () => {
    for (let i = 0; i < 400; i++) {
      const pair = randomPair(undefined, () => i / 400)
      const distance = minCrossings(pair.start, pair.destination)
      expect(distance).toBeGreaterThanOrEqual(2)
      expect(distance).toBeLessThanOrEqual(6)
      expect(randomPair(pair, () => i / 400)).not.toEqual(pair)
    }
  })
})
describe('land borders and player paths', () => {
  it('checks borders independently of map shape', () => {
    expect(shareBorder('VNM', 'CHN')).toBe(true)
    expect(shareBorder('POL', 'RUS')).toBe(true)
    expect(shareBorder('VNM', 'JPN')).toBe(false)
    expect(shareBorder('LKA', 'IND')).toBe(false)
    expect(shareBorder('GBR', 'FRA')).toBe(false)
  })
  it('validates each crossing and rejects repeated vertices', () => {
    expect(isValidRoute(['VNM', 'CHN', 'RUS', 'POL', 'DEU'])).toBe(true)
    expect(isValidRoute(['VNM', 'DEU'])).toBe(false)
    expect(isValidRoute(['VNM', 'CHN', 'VNM'])).toBe(false)
    expect(isValidRoute([])).toBe(false)
    expect(moveError(['VNM'], 'JPN')).toBe('Vietnam and Japan do not share a land border.')
    expect(moveError(['VNM', 'CHN'], 'VNM')).toContain('already')
    expect(moveError(['VNM'], 'LAO')).toBeNull()
  })
  it('counts countries, crossings and intermediate countries separately', () => {
    expect(routeCounts(['VNM', 'CHN', 'MNG'])).toEqual({ countries: 3, moves: 2, intermediate: 1 })
    expect(routeCounts(['USA']).moves).toBe(0)
    expect(routeCounts([]).intermediate).toBe(0)
  })
  it('has symmetric, unique edges without self-loops', () => {
    for (const c of countries) {
      expect(new Set(c.neighbors).size).toBe(c.neighbors.length)
      expect(c.neighbors).not.toContain(c.code)
      for (const adjacent of c.neighbors) expect(shareBorder(adjacent, c.code)).toBe(true)
    }
  })
  it('maps each country to a geometry and local flag', () => {
    const geo: FeatureCollection = JSON.parse(readFileSync('public/data/world.geojson', 'utf8'))
    const codes = geo.features.map((f) => f.id).filter(Boolean)
    expect(codes.sort()).toEqual([...world.keys()].sort())
    expect(codes).toHaveLength(197)
    for (const code of codes) expect(existsSync('public/flags/' + code + '.svg')).toBe(true)
    for (const c of countries) {
      const area = geo.features.find((f) => f.id === c.code)!
      expect(geoContains(area, c.center), c.name).toBe(true)
    }
  })
})
