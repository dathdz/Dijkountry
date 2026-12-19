import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs'
import { geoContains, geoArea, geoBounds, geoCentroid, geoDistance } from 'd3-geo'
import { feature } from 'topojson-client'
import countries from 'world-countries'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const write = (path, data, spacing) => writeFileSync(path, JSON.stringify(data, null, spacing) + '\n')
for (const path of ['public/data', 'public/flags', 'src/data']) mkdirSync(path, { recursive: true })

const aliases = {
  USA: ['America', 'US', 'U.S.A.'],
  GBR: ['UK', 'Britain', 'Great Britain', 'U.K.'],
  CHN: ['PRC'],
  KOR: ['ROK'],
  PRK: ['DPRK'],
  COD: ['DRC', 'Congo Kinshasa'],
  COG: ['Congo Brazzaville'],
  CIV: ["Cote d'Ivoire"],
  SWZ: ['Swaziland'],
  ARE: ['UAE'],
  TUR: ['Turkey'],
  CZE: ['Czech Republic'],
  MMR: ['Burma'],
  TLS: ['East Timor'],
  NLD: ['Holland'],
  RUS: ['Russian Federation'],
  VAT: ['Holy See'],
  MKD: ['Macedonia'],
  VNM: ['Việt Nam'],
  DEU: ['Deutschland'],
}
const normalize = (code) => (code === 'UNK' ? 'XKX' : code)
const playable = countries.filter((c) => c.independent || ['TWN', 'PSE', 'UNK'].includes(c.cca3))
const codes = new Set(playable.map((c) => normalize(c.cca3)))
const excluded = new Set(['LKA-IND', 'TZA-COD', 'COD-TZA']) // Palk Strait, Lake Tanganyika
const atlas = read('node_modules/world-atlas/countries-50m.json')
const detail = read('node_modules/world-atlas/countries-10m.json')
const map = feature(atlas, atlas.objects.countries)
map.features.push(
  feature(
    detail,
    detail.objects.countries.geometries.find((g) => g.id === '798'),
  ),
)
const overrides = { Kosovo: 'XKX', Somaliland: 'SOM', 'N. Cyprus': 'CYP' }
const geometryByCode = new Map()
const background = []
for (const f of map.features) {
  const item = countries.find((c) => c.ccn3 === f.id)
  const code = item ? normalize(item.cca3) : overrides[f.properties.name]
  if (code === 'ATA') continue
  const parts = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const coordinates of parts) {
    const polygon = { type: 'Polygon', coordinates }
    // Separate the overseas polygons included in Natural Earth's French geometry.
    const [lon, lat] = geoCentroid(polygon)
    if (!codes.has(code) || (code === 'FRA' && (lon < -10 || lat < 40))) {
      background.push(coordinates)
      continue
    }
    if (!geometryByCode.has(code)) geometryByCode.set(code, { type: 'MultiPolygon', coordinates: [] })
    geometryByCode.get(code).coordinates.push(coordinates)
  }
}

// Place labels on land even where an archipelago's nominal center falls in the ocean.
function labelPoint(geometry, [lat, lon]) {
  const initial = [lon, lat]
  if (geoContains(geometry, initial)) return initial
  const main = geometry.coordinates
    .map((coordinates) => ({ type: 'Polygon', coordinates }))
    .sort((a, b) => geoArea(b) - geoArea(a))[0]
  const mid = geoCentroid(main)
  if (geoContains(main, mid)) return mid
  const [[w, s], [e, n]] = geoBounds(main)
  const candidates = []
  for (let i = 1; i < 12; i++)
    for (let j = 1; j < 12; j++) {
      const point = [w + ((e - w) * i) / 12, s + ((n - s) * j) / 12]
      if (geoContains(main, point)) candidates.push(point)
    }
  return (
    candidates.sort((a, b) => geoDistance(mid, a) - geoDistance(mid, b))[0] ?? main.coordinates[0][0]
  )
}

const data = playable
  .map((c) => {
    const code = normalize(c.cca3)
    const geometry = geometryByCode.get(code)
    if (!geometry) throw new Error('No map geometry for ' + code)
    const neighbors = c.borders
      .map(normalize)
      .filter((b) => codes.has(b) && !excluded.has(code + '-' + b))
      .sort()
    const names = [
      c.name.official,
      ...c.altSpellings,
      ...Object.values(c.name.native).map((n) => n.common),
      ...(aliases[code] ?? []),
    ]
    const continent =
      c.region === 'Americas'
        ? c.subregion === 'South America'
          ? 'South America'
          : 'North America'
        : c.region
    copyFileSync(
      'node_modules/flag-icons/flags/4x3/' + c.cca2.toLowerCase() + '.svg',
      'public/flags/' + code + '.svg',
    )
    return {
      code,
      name: c.name.common,
      iso2: c.cca2,
      flag: c.flag,
      continent,
      aliases: [...new Set(names)].filter((n) => n && n !== c.name.common),
      neighbors,
      center: labelPoint(geometry, c.latlng).map((v) => +v.toFixed(5)),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))

for (const c of data)
  for (const b of c.neighbors) {
    if (b === c.code || !data.find((x) => x.code === b)?.neighbors.includes(c.code))
      throw new Error(c.code + ' → ' + b)
  }
const features = data.map(({ code, name }) => ({
  type: 'Feature',
  id: code,
  properties: { code, name },
  geometry: geometryByCode.get(code),
}))
features.push({
  type: 'Feature',
  properties: { code: null, name: 'Other territories' },
  geometry: { type: 'MultiPolygon', coordinates: background },
})
write('src/data/countries.json', data, 2)
copyFileSync('src/data/countries.json', 'public/data/countries.json')
writeFileSync(
  'public/data/world.geojson',
  JSON.stringify({ type: 'FeatureCollection', features }, (_, value) =>
    typeof value === 'number' ? +value.toFixed(4) : value,
  ),
)
copyFileSync('node_modules/flag-icons/LICENSE', 'public/flags/LICENSE.txt')
copyFileSync('node_modules/world-countries/LICENSE', 'public/data/ODbL.txt')
copyFileSync('node_modules/world-atlas/LICENSE', 'public/data/world-atlas-LICENSE.txt')
for (const family of ['dm-sans', 'manrope']) {
  copyFileSync(
    'node_modules/@fontsource-variable/' + family + '/LICENSE',
    'public/data/' + family + '-LICENSE.txt',
  )
}
console.log(
  data.length,
  'countries,',
  data.reduce((n, c) => n + c.neighbors.length, 0) / 2,
  'land borders,',
  data.filter((c) => !c.neighbors.length).length,
  'isolated countries',
)
