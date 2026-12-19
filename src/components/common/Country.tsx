import { byCode } from '../../algorithms/graph'
import type { Code } from '../../types'

export function Flag({ code }: { code: Code }) {
  return (
    <img
      className="flag"
      src={import.meta.env.BASE_URL + 'flags/' + code + '.svg'}
      alt=""
      loading="lazy"
      width="24"
      height="18"
    />
  )
}
export function CountryName({ code }: { code: Code }) {
  return (
    <span className="country-name">
      <Flag code={code} />
      {byCode[code].name}
    </span>
  )
}
