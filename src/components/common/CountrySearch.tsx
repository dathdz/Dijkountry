import { useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { byCode } from '../../algorithms/graph'
import { searchCountries } from '../../utils/search'
import type { Code } from '../../types'
import { CountryName, Flag } from './Country'

interface Props {
  inputRef?: RefObject<HTMLInputElement | null>
  label: string
  value?: Code
  onSelect: (code: Code) => void
  onClear?: () => void
  onFocus?: () => void
  requireQuery?: boolean
  turn?: number
  placeholder?: string
}

export function CountrySearch({
  inputRef,
  label,
  value,
  onSelect,
  onClear,
  onFocus,
  requireQuery,
  turn,
  placeholder,
}: Props) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [index, setIndex] = useState(0)
  const localInput = useRef<HTMLInputElement>(null)
  const input = inputRef ?? localInput
  useLayoutEffect(() => {
    if (turn !== undefined) input.current?.focus({ preventScroll: true })
  }, [input, turn])
  const results = searchCountries(text)
  const visible = open && (!requireQuery || !!text.trim())
  function close() {
    setOpen(false)
    setText('')
    setIndex(0)
  }
  function select(code: Code) {
    close()
    onSelect(code)
    if (turn === undefined) input.current?.blur()
  }
  function navigate(delta: number) {
    setOpen(true)
    const next = Math.max(0, Math.min(results.length - 1, index + delta))
    setIndex(next)
    requestAnimationFrame(() =>
      document.getElementById(id + '-' + next)?.scrollIntoView({ block: 'nearest' }),
    )
  }
  return (
    <div
      className="search-field"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close()
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div className="input-row">
        {value && !open ? <Flag code={value} /> : <Search size={18} />}
        <input
          id={id}
          ref={input}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-expanded={visible}
          aria-controls={visible ? id + '-list' : undefined}
          aria-autocomplete="list"
          aria-activedescendant={visible && results.length ? id + '-' + index : undefined}
          placeholder={placeholder ?? 'Search countries…'}
          value={open ? text : value ? byCode[value].name : ''}
          onFocus={() => {
            if (turn === undefined) setOpen(true)
            onFocus?.()
          }}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setText(e.target.value)
            setIndex(0)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') {
              close()
              input.current?.blur()
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              navigate(e.key === 'ArrowDown' ? 1 : -1)
            }
            if (e.key === 'Enter' && visible && results[index]) {
              e.preventDefault()
              select(results[index].code)
            }
          }}
        />
        {value && onClear ? (
          <button
            aria-label={'Clear ' + label}
            onClick={() => {
              close()
              onClear()
            }}
          >
            <X size={17} />
          </button>
        ) : (
          !requireQuery && <ChevronDown size={17} className="pointer-events-none" />
        )}
      </div>
      {visible && (
        <ul id={id + '-list'} className="options" role="listbox" aria-label={label}>
          {!results.length && (
            <li className="no-match">No countries found. Try a different name or code.</li>
          )}
          {results.map((c, i) => (
            <li
              key={c.code}
              role="option"
              id={id + '-' + i}
              aria-selected={index === i}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => setIndex(i)}
              onClick={() => select(c.code)}
            >
              <CountryName code={c.code} />
              <span>{c.code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
