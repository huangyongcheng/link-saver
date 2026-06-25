import { useRef, useEffect } from 'react'
import { useLinkVaultStore } from '@/storage/store'
import { DEBOUNCE_DELAY_MS } from '@/constants'
import { debounce } from '@/utils'

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useLinkVaultStore()
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedSearch = useRef(
    debounce((val: unknown) => setSearchQuery(val as string), DEBOUNCE_DELAY_MS)
  ).current

  useEffect(() => {
    const handleFocusSearch = () => inputRef.current?.focus()
    window.addEventListener('linkvault:focus-search', handleFocusSearch)
    return () => window.removeEventListener('linkvault:focus-search', handleFocusSearch)
  }, [])

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
      <input
        ref={inputRef}
        defaultValue={searchQuery}
        onChange={e => debouncedSearch(e.target.value)}
        placeholder="Search links..."
        className="w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
      />
    </div>
  )
}
