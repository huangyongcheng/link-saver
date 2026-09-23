import { useRef, useEffect, useState } from 'react'
import { useLinkVaultStore } from '@/storage/store'
import { DEBOUNCE_DELAY_MS } from '@/constants'
import { debounce } from '@/utils'

interface SearchBarProps {
  autoFocus?: boolean
  onEscape?: () => void
}

export function SearchBar({ autoFocus, onEscape }: SearchBarProps) {
  const { searchQuery, setSearchQuery } = useLinkVaultStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const [hasValue, setHasValue] = useState(!!searchQuery)

  const debouncedSearch = useRef(
    debounce((val: unknown) => setSearchQuery(val as string), DEBOUNCE_DELAY_MS)
  ).current

  useEffect(() => {
    const handleFocusSearch = () => inputRef.current?.focus()
    window.addEventListener('linkvault:focus-search', handleFocusSearch)
    return () => window.removeEventListener('linkvault:focus-search', handleFocusSearch)
  }, [])

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [autoFocus])

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = ''
    setHasValue(false)
    setSearchQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>
      <input
        ref={inputRef}
        defaultValue={searchQuery}
        onChange={e => {
          debouncedSearch(e.target.value)
          setHasValue(!!e.target.value)
        }}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            handleClear()
            onEscape?.()
          }
        }}
        placeholder="Search links..."
        className="w-full rounded-lg border border-gray-200 bg-gray-50 pl-8 pr-8 py-1.5 text-sm outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        onFocus={e => {
          e.currentTarget.style.borderColor = 'var(--accent, #3b82f6)'
          e.currentTarget.style.boxShadow =
            '0 0 0 2px color-mix(in srgb, var(--accent, #3b82f6) 25%, transparent)'
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = ''
          e.currentTarget.style.boxShadow = ''
        }}
      />
      {hasValue && (
        <button
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          tabIndex={-1}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  )
}
