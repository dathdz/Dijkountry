import { useEffect, useState, type ComponentType } from 'react'
import { Clock3, Dices, EyeOff, Flag, Map, RotateCcw, Undo2 } from 'lucide-react'
import { shortestPath } from '../algorithms/bfs'
import { CountryName } from '../components/common/Country'
import { CountrySearch } from '../components/common/CountrySearch'
import { Route } from '../components/game/Route'
import { Result } from '../components/game/Result'
import { elapsedTime, formatTime } from '../services/game'
import { useChallenge } from '../hooks/useChallenge'
import type { Challenge } from '../types'
import type { MapProps } from '../types/map'

function Timer({ game }: { game: Challenge }) {
  const [time, setTime] = useState(() => elapsedTime(game))
  useEffect(() => {
    const timer = window.setInterval(() => setTime(elapsedTime(game)), 500)
    return () => window.clearInterval(timer)
  }, [game])
  return (
    <span>
      <Clock3 size={17} />
      <span className="sr-only">Elapsed time</span>
      {formatTime(time)}
    </span>
  )
}

export function Play({ MapView }: { MapView: ComponentType<MapProps> }) {
  const { mode, game, error, move, setMode, newGame, temporary, restart, giveUp, goBack } =
    useChallenge()
  const playing = game.status === 'playing'
  const current = game.route.at(-1)!
  const hideMap = mode === 'hard' && playing
  return (
    <main className="shell page">
      <div className="page-head">
        <h1>Play</h1>
        <div className="segments" aria-label="Difficulty">
          {(['easy', 'hard'] as const).map((level) => (
            <button key={level} aria-pressed={mode === level} onClick={() => setMode(level)}>
              {level === 'easy' ? <Map size={16} /> : <EyeOff size={16} />}
              {level === 'easy' ? 'Easy' : 'Hard'}
            </button>
          ))}
        </div>
        <button className="btn outline small ml-auto" onClick={newGame}>
          <Dices size={18} />
          New Game
        </button>
      </div>
      <div className={hideMap ? 'hard-board' : 'board'}>
        {!hideMap && (
          <MapView
            key={game.status}
            start={game.start}
            destination={game.destination}
            route={game.route}
            current={playing ? current : undefined}
            onSelect={playing ? move : undefined}
            alternative={!playing ? shortestPath(game.start, game.destination)! : undefined}
            hint={playing ? 'Select a neighboring country' : undefined}
          />
        )}
        <section key={mode} className="panel">
          {playing ? (
            <div className="panel-stack">
              <div className="pair">
                <div>
                  <div className="label">
                    <i className="dot start" />
                    Start country
                  </div>
                  <CountryName code={game.start} />
                </div>
                <div>
                  <div className="label">
                    <i className="dot end" />
                    Destination
                  </div>
                  <CountryName code={game.destination} />
                </div>
              </div>
              <div className="game-info">
                <div className="label">Current country</div>
                <div className="flex items-center gap-2">
                  <i className="dot current" />
                  <CountryName code={current} />
                </div>
                <div className="progress-line">
                  <span>
                    {game.route.length - 1} {game.route.length === 2 ? 'move' : 'moves'}
                  </span>
                  <Timer key={game.startedAt} game={game} />
                </div>
              </div>
              {hideMap && <p className="note">The map stays hidden until you finish or give up.</p>}
              <div>
                <CountrySearch
                  key={game.startedAt}
                  label="Next country"
                  turn={game.route.length}
                  onSelect={move}
                  requireQuery={hideMap}
                  placeholder="Type a country name…"
                />
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <div>
                <h3>Your route</h3>
                <Route route={game.route} pending />
              </div>
              <div className="action-row">
                <button disabled={game.route.length === 1} onClick={goBack}>
                  <Undo2 size={17} />
                  Undo
                </button>
                <button onClick={restart}>
                  <RotateCcw size={16} />
                  Restart
                </button>
                <button className="danger" onClick={giveUp}>
                  <Flag size={16} />
                  Give Up
                </button>
              </div>
            </div>
          ) : (
            <Result game={game} mode={mode} onAgain={newGame} />
          )}
        </section>
      </div>
      {temporary && (
        <p className="error">Storage unavailable. Progress will last until you reload this page.</p>
      )}
    </main>
  )
}
