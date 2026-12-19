import { useReducer, useRef, type ComponentType } from 'react'
import { ArrowDownUp, Footprints, PencilLine, RotateCcw, Route as RouteIcon, Undo2 } from 'lucide-react'
import { shortestPath } from '../algorithms/bfs'
import { byCode } from '../algorithms/graph'
import { CountrySearch } from '../components/common/CountrySearch'
import { CountryName } from '../components/common/Country'
import { Comparison, Counts, Route } from '../components/game/Route'
import { empty, explore } from '../services/explore'
import type { MapProps } from '../types/map'

export function Explore({ MapView }: { MapView: ComponentType<MapProps> }) {
  const [state, dispatch] = useReducer(explore, empty)
  const destinationInput = useRef<HTMLInputElement>(null)
  const { start, destination, mode, route, error, target } = state
  const building = mode === 'build'
  const complete = mode === 'done'
  const optimal = complete ? shortestPath(start!, destination!)! : undefined
  const hint = building
    ? 'Select a neighboring country'
    : mode === 'select'
      ? 'Select the ' + (target === 'start' ? 'start country' : 'destination')
      : undefined
  return (
    <main className="shell page">
      <div className="page-head">
        <h1>Explore</h1>
        <button className="btn small outline ml-auto" onClick={() => dispatch({ type: 'reset' })}>
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div className="board">
        <MapView
          key={complete ? 'comparison' : 'edit'}
          start={start}
          destination={destination}
          route={route}
          current={building ? route.at(-1) : undefined}
          alternative={optimal}
          hint={hint}
          onSelect={(code) =>
            dispatch(building ? { type: 'step', code } : { type: 'select', endpoint: target, code })
          }
        />
        <section className="panel panel-stack">
          {building || complete ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2>{building ? 'Build your route' : 'Route complete'}</h2>
                <button className="text-btn" onClick={() => dispatch({ type: 'edit' })}>
                  <PencilLine size={15} />
                  Edit pair
                </button>
              </div>
              {building ? (
                <>
                  <div className="game-info">
                    <div className="label">Current country</div>
                    <CountryName code={route.at(-1)!} />
                    <div className="label mt-3">Destination</div>
                    <CountryName code={destination!} />
                  </div>
                  <div>
                    <CountrySearch
                      label="Next country"
                      turn={route.length}
                      onSelect={(code) => dispatch({ type: 'step', code })}
                    />
                    {error && (
                      <p className="error" role="alert">
                        {error}
                      </p>
                    )}
                  </div>
                  <div>
                    <h3>
                      Your route{' '}
                      <span>
                        {route.length - 1} {route.length === 2 ? 'move' : 'moves'}
                      </span>
                    </h3>
                    <Route route={route} pending />
                  </div>
                  <button
                    className="btn outline"
                    disabled={route.length === 1}
                    onClick={() => dispatch({ type: 'undo' })}
                  >
                    <Undo2 size={16} />
                    Undo
                  </button>
                </>
              ) : (
                <>
                  <p role="status">
                    {optimal!.length === route.length
                      ? "Perfect Route! You've found the shortest path."
                      : 'Destination reached! Can you find a shorter route?'}
                  </p>
                  <Comparison route={route} optimal={optimal!} complete />
                  <button className="btn primary" onClick={() => dispatch({ type: 'build' })}>
                    Try Again
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <h2>Plan a route</h2>
              <div className="endpoints">
                {(['start', 'destination'] as const).map((endpoint) => (
                  <div key={endpoint} className={'field-' + endpoint}>
                    <CountrySearch
                      label={endpoint === 'start' ? 'Start country' : 'Destination country'}
                      inputRef={endpoint === 'destination' ? destinationInput : undefined}
                      value={state[endpoint]}
                      onFocus={() => dispatch({ type: 'focus', endpoint })}
                      onClear={() => dispatch({ type: 'select', endpoint })}
                      onSelect={(code) => {
                        dispatch({ type: 'select', endpoint, code })
                        if (endpoint === 'start') destinationInput.current?.focus()
                      }}
                    />
                  </div>
                ))}
                <button
                  className="swap"
                  title="Swap countries"
                  aria-label="Swap countries"
                  onClick={() => dispatch({ type: 'swap' })}
                >
                  <ArrowDownUp size={16} />
                </button>
              </div>
              <div className="grid gap-2.5">
                <button className="btn primary" onClick={() => dispatch({ type: 'shortest' })}>
                  <RouteIcon size={18} />
                  Find Shortest Path
                </button>
                <button className="btn outline" onClick={() => dispatch({ type: 'build' })}>
                  <Footprints size={18} />
                  Build Your Own Route
                </button>
              </div>
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              {mode === 'shortest' ? (
                <div className="route-summary" aria-live="polite">
                  <h3>Shortest path</h3>
                  {route.length === 1 && <p>You’re already in {byCode[route[0]].name}.</p>}
                  <Counts route={route} />
                  <Route route={route} vertical />
                </div>
              ) : (
                !error && (
                  <p className="note">
                    Pick two countries on the map or search by name. Only shared land borders count.
                  </p>
                )
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}
