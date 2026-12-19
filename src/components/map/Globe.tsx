import { useMemo } from 'react'
import { geoGraticule, geoOrthographic, geoPath } from 'd3-geo'
import { byCode } from '../../algorithms/graph'
import { useAtlas } from '../../hooks/useAtlas'

const project = geoOrthographic().rotate([-51, -23, -9]).scale(223).translate([310, 254]).precision(0.22)
const path = geoPath(project)
const grid = path(geoGraticule().step([20, 20])())!
const greens = ['#9bce94', '#bade9f', '#a6d499', '#95cc91', '#b4d89a', '#aad993', '#87c793']
const [x1, y1] = project(byCode.DEU.center)!
const [x2, y2] = project(byCode.VNM.center)!

function Pin({ x, y, red = false }: { x: number; y: number; red?: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <ellipse rx="15" ry="5.5" fill="#144747" opacity=".28" />
      <ellipse rx="9" ry="3.6" fill="white" />
      <path
        d="M0 1C-4-4-24-28-24-41a24 24 0 1 1 48 0C24-28 4-4 0 1Z"
        fill={red ? 'url(#coral-pin)' : 'url(#green-pin)'}
        filter="url(#pin-shadow)"
      />
      <path
        d="M-18-43Q-16-56-4-59"
        stroke="white"
        strokeOpacity=".35"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cy="-42" r="10" fill={red ? '#cf4535' : '#006545'} />
      <circle cy="-40" r="10" fill="#fff" />
    </g>
  )
}

function Tag({ x, y, code }: { x: number; y: number; code: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} filter="url(#tag-shadow)">
      <rect width={code === 'DEU' ? 146 : 140} height="48" rx="16" fill="#fff" />
      <image
        x="14"
        y="13.5"
        height="21"
        width="28"
        href={import.meta.env.BASE_URL + 'flags/' + code + '.svg'}
      />
      <text x="52" y="30.5" fill="#152f30" fontSize="18" fontWeight="750" letterSpacing="-.5">
        {byCode[code].name}
      </text>
    </g>
  )
}

export function Globe() {
  const { atlas, failed, retry } = useAtlas()
  const shapes = useMemo(
    () =>
      atlas?.features.map((feature, i) => {
        const d = path(feature)
        if (!d) return null
        const code = feature.properties.code
        const colors: Record<string, string> = {
          RUS: '#a8d595',
          CHN: '#96ce8e',
          DEU: '#52ba80',
          VNM: '#f9af75',
          IND: '#bade91',
          MNG: '#c6e39c',
          KAZ: '#b5db94',
        }
        return <path key={i} d={d} fill={colors[code ?? ''] ?? greens[i % greens.length]} />
      }),
    [atlas],
  )
  if (failed)
    return (
      <button className="btn outline" onClick={retry}>
        Reload globe
      </button>
    )
  return (
    <svg
      role="img"
      aria-label="Illustrated globe showing a route from Germany to Vietnam"
      className="globe"
      viewBox="0 0 620 520"
    >
      <defs>
        <radialGradient id="water" cx=".36" cy=".25" r=".8">
          <stop stopColor="#e4faff" />
          <stop offset=".58" stopColor="#a5def0" />
          <stop offset="1" stopColor="#62b6dc" />
        </radialGradient>
        <radialGradient id="earth-shading" cx=".38" cy=".35" r=".66">
          <stop stopColor="#fffacc" stopOpacity=".27" />
          <stop offset=".57" stopColor="#fff" stopOpacity="0" />
          <stop offset=".81" stopColor="#146e76" stopOpacity=".08" />
          <stop offset=".96" stopColor="#124b79" stopOpacity=".27" />
          <stop offset="1" stopColor="#145578" stopOpacity=".36" />
        </radialGradient>
        <linearGradient id="green-pin" x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#3ed382" />
          <stop offset=".58" stopColor="#079a62" />
          <stop offset="1" stopColor="#006043" />
        </linearGradient>
        <linearGradient id="coral-pin" x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="#ff8970" />
          <stop offset=".55" stopColor="#ff5043" />
          <stop offset="1" stopColor="#da312d" />
        </linearGradient>
        <filter id="tag-shadow" x="-.3" y="-.5" width="1.6" height="2.2">
          <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#18413e" floodOpacity=".16" />
        </filter>
        <filter id="pin-shadow" x="-.5" y="-.5" width="2" height="2.3">
          <feDropShadow dx="1" dy="4" stdDeviation="3" floodColor="#164442" floodOpacity=".25" />
        </filter>
        <radialGradient id="ground">
          <stop stopColor="#194f4b" stopOpacity=".24" />
          <stop offset="1" stopColor="#316352" stopOpacity="0" />
        </radialGradient>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <clipPath id="planet">
          <circle cx="310" cy="254" r="223" />
        </clipPath>
      </defs>
      <ellipse cx="315" cy="487" rx="177" ry="18" fill="url(#ground)" />
      <g clipPath="url(#planet)">
        <circle cx="310" cy="254" r="223" fill="url(#water)" />
        <path d={grid} fill="none" stroke="#fff" strokeWidth="1.1" opacity=".47" />
        <g stroke="#f6fff1" strokeWidth="1.15" strokeLinejoin="round">
          {shapes}
        </g>
        <circle cx="310" cy="254" r="223" fill="url(#earth-shading)" />
        <rect
          width="620"
          height="500"
          filter="url(#grain)"
          opacity=".095"
          style={{ mixBlendMode: 'multiply' }}
        />
      </g>
      <path
        d={`M${x1} ${y1} C${x1 + 67} ${y1 + 20} 285 91 354 129 S384 252 ${x2} ${y2}`}
        fill="none"
        stroke="#173e3b"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeDasharray="7 10"
      />
      <Pin x={x1} y={y1} />
      <Pin red x={x2} y={y2} />
      <Tag x={x1 - 158} y={y1 - 29} code="DEU" />
      <Tag x={x2 - 28} y={y2 + 15} code="VNM" />
      <g className="paper-plane">
        <path
          d="M460 87c43 27 123 11 99-24-18-24-48 36 12 66"
          fill="none"
          stroke="#56847d"
          strokeWidth="1.8"
          strokeDasharray="5 7"
          strokeLinecap="round"
        />
        <g transform="translate(546 122) rotate(16)">
          <path
            d="m0 0 65 17-51 28 5-22z"
            fill="#fcfffa"
            stroke="#226258"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M19 23 65 17 9 14l-1 18z"
            fill="#9ddbc2"
            stroke="#226258"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g fill="#f7b939">
        <path id="shine" d="M88 54q1 14 13 16-12 2-13 16-2-14-13-16 11-2 13-16" />
        <use href="#shine" transform="translate(448 300) scale(1.12)" />
        <use href="#shine" transform="translate(45 323) scale(.65)" fill="#58bc96" />
      </g>
      <circle cx="588" cy="351" r="4.2" fill="#61b991" />
      <circle cx="72" cy="326" r="4" fill="#efb132" />
    </svg>
  )
}
