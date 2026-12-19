import { useState } from 'react'
import { Play, Share2, Trophy, Flag } from 'lucide-react'
import { shortestPath } from '../../algorithms/bfs'
import { byCode } from '../../algorithms/graph'
import { formatTime } from '../../services/game'
import type { Challenge, Difficulty } from '../../types'
import { Comparison } from './Route'

export function Result({
  game,
  mode,
  onAgain,
}: {
  game: Challenge
  mode: Difficulty
  onAgain: () => void
}) {
  const [copied, setCopied] = useState<'yes' | 'manual' | null>(null)
  const optimal = shortestPath(game.start, game.destination)!
  const complete = game.status === 'completed'
  const perfect = complete && game.route.length === optimal.length
  const result = perfect ? 'Perfect Route!' : complete ? 'Destination reached!' : 'Challenge ended'
  const time = formatTime(game.elapsed)
  const text = [
    'Dijkountry · ' + mode.toUpperCase() + ' · ' + result,
    game.route.map((c) => byCode[c].name).join(' → '),
    game.route.length - 1 + ' crossings · ' + (optimal.length - 1) + ' optimal · ' + time,
    'Destination: ' + byCode[game.destination].name,
  ].join('\n')
  async function share() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied('yes')
    } catch {
      setCopied('manual')
    }
  }
  return (
    <div className="panel-stack">
      <div className="result-head" role="status">
        {perfect ? <Trophy size={26} /> : <Flag size={24} />}
        <h2>{result}</h2>
        <p>
          {perfect
            ? "You've found the shortest path."
            : complete
              ? 'Can you find a shorter route?'
              : 'Here’s one shortest route to the destination.'}
        </p>
        <strong>Elapsed time · {time}</strong>
      </div>
      <Comparison route={game.route} optimal={optimal} complete={complete} />
      <div className="flex flex-wrap gap-2">
        <button className="btn primary grow" onClick={onAgain}>
          <Play size={17} fill="currentColor" />
          Play Again
        </button>
        <button className="btn outline grow" onClick={share}>
          <Share2 size={17} />
          {copied === 'yes' ? 'Copied!' : 'Share Result'}
        </button>
      </div>
      {copied === 'manual' && (
        <label>
          Copy your result
          <textarea readOnly value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  )
}
