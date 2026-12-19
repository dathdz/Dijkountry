import { countries } from '../algorithms/graph'

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[.'’ -]/g, '')
const index = countries.map((country) => ({
  country,
  terms: [country.name, country.code, country.iso2, ...country.aliases].map(normalize),
}))
export function searchCountries(value: string) {
  const query = normalize(value.trim())
  if (!query) return countries
  return index
    .map(({ country, terms }) => ({
      country,
      score: terms.includes(query)
        ? 0
        : terms[0].startsWith(query)
          ? 1
          : terms.some((t) => t.startsWith(query))
            ? 2
            : terms.some((t) => t.includes(query))
              ? 3
              : 4,
    }))
    .filter((r) => r.score < 4)
    .sort((a, b) => a.score - b.score)
    .map((r) => r.country)
}
