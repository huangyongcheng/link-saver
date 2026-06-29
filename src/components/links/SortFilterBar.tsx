import { useLinkVaultStore } from '@/storage/store'
import { SORT_OPTIONS } from '@/constants'
import type { SortOption } from '@/types'

interface SortFilterBarProps {
  saved: number
  pinned: number
  count: number
}

export function SortFilterBar({ saved, pinned, count }: SortFilterBarProps) {
  const { sortOption, setSortOption } = useLinkVaultStore()

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
        <span>
          <strong className="text-gray-800 dark:text-gray-100">{count}</strong>
          {count !== saved && <span className="text-gray-400"> / {saved}</span>} links
        </span>
        {pinned > 0 && (
          <span>
            <strong className="text-gray-800 dark:text-gray-100">{pinned}</strong> pinned
          </span>
        )}
      </div>
      <select
        value={sortOption}
        onChange={e => setSortOption(e.target.value as SortOption)}
        className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
      >
        {SORT_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
