import { useLinkVaultStore } from '@/storage/store'
import { SORT_OPTIONS } from '@/constants'
import type { SortOption, LinkStatus } from '@/types'

export function SortFilterBar() {
  const { sortOption, setSortOption, statusFilter, setStatusFilter } = useLinkVaultStore()

  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
        {(['active', 'archived'] as LinkStatus[]).map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={
              statusFilter === s
                ? 'px-2 py-1 bg-primary-600 text-white'
                : 'px-2 py-1 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
            }
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <select
        value={sortOption}
        onChange={e => setSortOption(e.target.value as SortOption)}
        className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
      >
        {SORT_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}
