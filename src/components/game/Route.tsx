import { ArrowRight, Check, CircleHelp } from 'lucide-react'
import { routeCounts } from '../../algorithms/graph'
import type { Code } from '../../types'
import { CountryName } from '../common/Country'

export function Route({
  route,
  pending = false,
  vertical = false,
}: {
  route: Code[]
  pending?: boolean
  vertical?: boolean
}) {
  return (
    <ol className={vertical ? 'timeline' : 'path-row'}>
      {route.map((code, i) => (
        <li key={code}>
          {vertical ? <span className="step">{i + 1}</span> : i > 0 && <ArrowRight size={15} />}
          <CountryName code={code} />
          {vertical && i === route.length - 1 && <Check size={16} />}
        </li>
      ))}
      {pending && (
        <li>
          <ArrowRight size={15} />
          <CircleHelp size={20} aria-label="Next country" />
        </li>
      )}
    </ol>
  )
}

export function Counts({ route }: { route: Code[] }) {
  const counts = routeCounts(route)
  return (
    <dl className="counts">
      <div>
        <dt>Countries</dt>
        <dd>{counts.countries}</dd>
      </div>
      <div>
        <dt>Intermediate</dt>
        <dd>{counts.intermediate}</dd>
      </div>
      <div>
        <dt>Crossings</dt>
        <dd>{counts.moves}</dd>
      </div>
    </dl>
  )
}

export function Comparison({
  route,
  optimal,
  complete,
}: {
  route: Code[]
  optimal: Code[]
  complete: boolean
}) {
  const extra = route.length - optimal.length
  return (
    <div className="comparison">
      <h3>
        Your route{' '}
        <span>
          {route.length - 1} {route.length === 2 ? 'crossing' : 'crossings'}
        </span>
      </h3>
      <Route route={route} />
      <Counts route={route} />
      <h3>
        Optimal route{' '}
        <span>
          {optimal.length - 1} {optimal.length === 2 ? 'crossing' : 'crossings'}
        </span>
      </h3>
      <Route route={optimal} />
      {complete && (
        <p>
          Extra moves <strong>{extra}</strong>
        </p>
      )}
    </div>
  )
}
