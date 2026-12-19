export type Code = string

export interface Country {
  code: Code
  iso2: string
  name: string
  aliases: string[]
  flag: string
  continent: string
  neighbors: Code[]
  center: [number, number]
}

export type Difficulty = 'easy' | 'hard'
export type Pair = { start: Code; destination: Code }
export type Challenge = Pair & {
  route: Code[]
  startedAt: number
  elapsed: number
  status: 'playing' | 'completed' | 'surrendered'
}
