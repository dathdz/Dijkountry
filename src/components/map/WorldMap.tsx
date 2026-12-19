import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { zoom, zoomIdentity, type D3ZoomEvent, type ZoomBehavior } from 'd3-zoom'
import { select } from 'd3-selection'
import { Crosshair, Maximize, Minus, Plus } from 'lucide-react'
import { byCode } from '../../algorithms/graph'
import { useAtlas } from '../../hooks/useAtlas'
import { separateMarkers } from '../../utils/markers'
import type { MapProps } from '../../types/map'

const width = 1000,
  height = 508
const projection = geoNaturalEarth1().fitExtent(
  [
    [12, 0],
    [988, height],
  ],
  { type: 'Sphere' },
)
const path = geoPath(projection)
const grid = path(geoGraticule10())!
const point = (code: string) => projection(byCode[code].center)!
const origin = zoomIdentity.translate(width / 2, height / 2)
const noRoute: string[] = []
type Atlas = NonNullable<ReturnType<typeof useAtlas>['atlas']>

function focus(codes: string[]) {
  const points = codes.map(point)
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...ys),
    b = Math.max(...ys)
  const scale = Math.max(1, Math.min(8, 665 / (r - l), 315 / (b - t)))
  return origin.scale(scale).translate(-(l + r) / 2, -(t + b) / 2)
}

const Shapes = memo(function Shapes({
  classes,
  onSelect,
  atlas,
}: {
  classes: Map<string, string>
  onSelect?: MapProps['onSelect']
  atlas: Atlas
}) {
  const shapes = useMemo(
    () => atlas.features.map((f) => ({ ...f.properties, d: path(f) ?? '' })),
    [atlas],
  )
  return (
    <>
      {shapes.map(({ code, d, name }) => (
        <path
          key={name}
          data-code={code}
          d={d}
          className={'land ' + (code ? (classes.get(code) ?? '') : 'territory')}
          onClick={() => code && onSelect?.(code)}
        />
      ))}
    </>
  )
})

export function WorldMap(props: MapProps) {
  const { start, destination, current, route = noRoute, alternative, onSelect, hint } = props
  const { atlas, failed, retry } = useAtlas()
  const [symbolScale, setSymbolScale] = useState(1)
  const [showOptimal, setShowOptimal] = useState(!!alternative)
  const [transform, setTransform] = useState(zoomIdentity)
  const [hover, setHover] = useState<{ name: string; x: number; y: number }>()
  const svg = useRef<SVGSVGElement>(null)
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown>>(null)
  const shown = showOptimal && alternative ? alternative : route
  const markers = Array.from(new Set([start, ...shown, destination].filter((c): c is string => !!c)))
  const classes = useMemo(() => {
    const colors = new Map(shown.map((code) => [code, 'visited']))
    if (current) colors.set(current, 'current')
    if (start) colors.set(start, 'start')
    if (destination && destination !== start) colors.set(destination, 'end')
    return colors
  }, [current, start, destination, shown])
  const tiny = useMemo(
    () =>
      atlas?.features.flatMap((f) => {
        const { code } = f.properties
        if (!code) return []
        const area = path.area(f)
        return area < 9 ? [{ code, area }] : []
      }) ?? [],
    [atlas],
  )
  const pair = start && destination ? [start, destination].join(',') : ''
  const fitKey = pair && !current && shown.length ? markers.join(',') : pair
  const scale = transform.k / symbolScale
  const labels = separateMarkers(
    markers.map((code) => {
      const [x, y] = point(code)
      return { code, x: x * scale, y: y * scale, radius: classes.get(code) === 'visited' ? 10 : 13 }
    }),
  )
  useEffect(() => {
    const el = svg.current!
    const observer = new ResizeObserver(([entry]) => {
      setSymbolScale(Math.max(1, Math.min(2.2, 735 / entry.contentRect.width)))
    })
    observer.observe(el)
    const controller = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [width, height],
      ])
      .scaleExtent([1, 48])
      .translateExtent([
        [-140, -120],
        [width + 140, height + 120],
      ])
      .clickDistance(4)
      .on('zoom', (e: D3ZoomEvent<SVGSVGElement, unknown>) => {
        setTransform(e.transform)
        setHover(undefined)
      })
    behavior.current = controller
    const selection = select(el).call(controller)
    return () => {
      observer.disconnect()
      selection.on('.zoom', null)
    }
  }, [])
  useEffect(() => {
    if (!svg.current || !behavior.current) return
    const t = fitKey ? focus(fitKey.split(',')) : zoomIdentity
    select(svg.current).call(behavior.current.transform, t)
  }, [fitKey])

  function control(action: string) {
    const selection = select(svg.current!)
    const controller = behavior.current!
    if (action === '+' || action === '-')
      selection.call(controller.scaleBy, action === '+' ? 1.6 : 1 / 1.6)
    else if (action === 'home' || action === 'fit') {
      selection.call(
        controller.transform,
        action === 'fit' && markers.length ? focus(markers) : zoomIdentity,
      )
    } else {
      const delta = 60 / transform.k
      selection.call(
        controller.translateBy,
        action === 'ArrowLeft' ? delta : action === 'ArrowRight' ? -delta : 0,
        action === 'ArrowUp' ? delta : action === 'ArrowDown' ? -delta : 0,
      )
    }
  }
  return (
    <section className="map-wrap" aria-label="Interactive world map">
      <div className="map-area">
        <svg
          viewBox={'0 0 ' + width + ' ' + height}
          ref={svg}
          tabIndex={0}
          aria-label="World map. Use plus or minus to zoom, arrow keys to pan, and country search to select."
          onKeyDown={(e) => {
            const key = e.key === '=' ? '+' : e.key
            if (['+', '-', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(key)) {
              e.preventDefault()
              control(key === 'Home' ? 'home' : key)
            }
          }}
          onPointerLeave={() => setHover(undefined)}
          onPointerMove={(e) => {
            const code = (e.target as SVGElement).dataset.code
            if (!code || e.buttons || e.pointerType === 'touch') return setHover(undefined)
            const bounds = e.currentTarget.getBoundingClientRect()
            setHover({
              name: byCode[code].name,
              x: Math.max(85, Math.min(bounds.width - 85, e.clientX - bounds.left)),
              y: e.clientY - bounds.top,
            })
          }}
        >
          <g transform={transform.toString()}>
            <path className="grid-lines" d={grid} />
            {atlas && <Shapes classes={classes} onSelect={onSelect} atlas={atlas} />}
            {tiny.map(({ code, area }) => {
              if (classes.has(code) || area * transform.k ** 2 > 18 || transform.k < 2.5) return null
              const [x, y] = point(code)
              return (
                <circle
                  key={code}
                  data-code={code}
                  className="microstate"
                  cx={x}
                  cy={y}
                  r={(4.5 * symbolScale) / transform.k}
                  onClick={() => onSelect?.(code)}
                />
              )
            })}
            {labels.map(({ code, x, y, dx, dy, radius }) => {
              const kind = classes.get(code)
              const symbol =
                code === start
                  ? 'S'
                  : code === destination
                    ? 'D'
                    : code === current
                      ? '•'
                      : shown.indexOf(code) + 1
              return (
                <g
                  key={code}
                  transform={'scale(' + 1 / scale + ') translate(' + x + ' ' + y + ')'}
                  className={'marker ' + kind}
                  onClick={() => onSelect?.(code)}
                >
                  {(dx !== 0 || dy !== 0) && (
                    <>
                      <line x2={dx} y2={dy} stroke="var(--ink)" strokeWidth={1.4} pointerEvents="none" />
                      <circle data-code={code} r={3} />
                    </>
                  )}
                  <circle data-code={code} cx={dx} cy={dy} r={radius} />
                  <text x={dx} y={dy + 5} textAnchor="middle">
                    {symbol}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
        {!atlas && (
          <div className="map-loading">
            {failed ? (
              <button className="btn outline" onClick={retry}>
                Map unavailable. Retry
              </button>
            ) : (
              'Loading map…'
            )}
          </div>
        )}
        {hover && (
          <span className="tooltip" style={{ left: hover.x, top: hover.y }}>
            {hover.name}
          </span>
        )}
        {hint && <span className="map-hint">{hint}</span>}
        {alternative && (
          <div className="segments map-toggle">
            <button aria-pressed={!showOptimal} onClick={() => setShowOptimal(false)}>
              Your route
            </button>
            <button aria-pressed={showOptimal} onClick={() => setShowOptimal(true)}>
              Optimal route
            </button>
          </div>
        )}
        <div className="map-controls">
          <button title="Zoom in" aria-label="Zoom in" onClick={() => control('+')}>
            <Plus />
          </button>
          <button title="Zoom out" aria-label="Zoom out" onClick={() => control('-')}>
            <Minus />
          </button>
          {markers.length > 0 && (
            <button title="Fit selection" aria-label="Fit selection" onClick={() => control('fit')}>
              <Crosshair />
            </button>
          )}
          <button title="Show world" aria-label="Show world" onClick={() => control('home')}>
            <Maximize />
          </button>
        </div>
      </div>
      <div className="legend">
        <span>
          <i className="start">S</i>Start
          {current && current === start
            ? ' / Current'
            : start && start === destination
              ? ' / Destination'
              : ''}
        </span>
        {(!start || start !== destination) && (
          <span>
            <i className="end">D</i>Destination
          </span>
        )}
        {current && current !== start && (
          <span>
            <i className="current">•</i>Current
          </span>
        )}
        <span>
          <i className="visited">2</i>Route
        </span>
      </div>
    </section>
  )
}
