import { useRef, useState } from 'react'
import { ArrowRight, ChartNoAxesColumn, EyeOff, Map, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatTime } from '../services/game'
import { optimalMoves, playerStore, summarize } from '../services/player'
import { CountryName } from '../components/common/Country'
import { Route } from '../components/game/Route'

const labels = {
  perfect: 'Perfect',
  completed: 'Completed',
  surrendered: 'Gave up',
  abandoned: 'Replaced',
}

export function Statistics() {
  const [player, setPlayer] = useState(playerStore.read)
  const [mode, setMode] = useState(player.mode)
  const confirm = useRef<HTMLDialogElement>(null)
  const stats = summarize(player.stats[mode])
  const values = [
    ['Total games played', stats.total],
    ['Games completed', stats.completed],
    ['Perfect routes', stats.perfect],
    ['Average moves', stats.average?.toFixed(1) ?? '—'],
    ['Fastest completion', stats.fastest === null ? '—' : formatTime(stats.fastest)],
  ]
  function clear() {
    playerStore.clearStats()
    setPlayer(playerStore.read())
    confirm.current?.close()
  }
  return (
    <main className="shell page stats-page">
      <div className="page-head">
        <h1>Statistics</h1>
        <div className="segments">
          <button aria-pressed={mode === 'easy'} onClick={() => setMode('easy')}>
            <Map size={16} />
            Easy
          </button>
          <button aria-pressed={mode === 'hard'} onClick={() => setMode('hard')}>
            <EyeOff size={16} />
            Hard
          </button>
        </div>
        <button
          className="text-btn danger ml-auto"
          onClick={() => confirm.current?.showModal()}
          disabled={!player.stats.easy.total && !player.stats.hard.total}
        >
          <Trash2 size={16} />
          Clear statistics
        </button>
      </div>
      <dl className="panel metrics">
        {values.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="stats-note">Average moves and fastest time include completed games only.</p>
      <section className="panel history">
        <h2>Recent games</h2>
        {!stats.recent.length ? (
          <div className="empty">
            <ChartNoAxesColumn size={34} />
            <p>No {mode === 'easy' ? 'Easy' : 'Hard'} games recorded yet.</p>
            <Link className="btn primary" to="/play" onClick={() => playerStore.selectMode(mode)}>
              Play Now
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          stats.recent.map((item, i) => (
            <details key={mode + '-' + item.endedAt + '-' + i}>
              <summary>
                <span className="history-pair">
                  <CountryName code={item.start} />
                  <ArrowRight size={17} />
                  <CountryName code={item.destination} />
                </span>
                <span className={'outcome ' + item.outcome}>{labels[item.outcome]}</span>
                <span>{item.route.length - 1} moves</span>
                <span>{formatTime(item.elapsed)}</span>
                <span>
                  {new Date(item.endedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                </span>
              </summary>
              <div>
                <Route route={item.route} />
                <p>Optimal route · {optimalMoves(item)} crossings</p>
              </div>
            </details>
          ))
        )}
      </section>
      {playerStore.isTemporary() && (
        <p className="error">Storage unavailable. Your games will last until you reload this page.</p>
      )}
      <dialog ref={confirm} aria-labelledby="delete-title">
        <div className="instructions">
          <h2 id="delete-title">Clear all statistics?</h2>
          <p>
            This deletes your Easy and Hard records and recent games on this device. Your current
            challenges will stay available.
          </p>
          <div className="flex justify-end gap-3">
            <button className="btn outline" onClick={() => confirm.current?.close()}>
              Cancel
            </button>
            <button className="btn erase" onClick={clear}>
              Clear all
            </button>
          </div>
        </div>
      </dialog>
    </main>
  )
}
