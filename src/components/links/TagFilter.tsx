import { useLinkVaultStore } from '@/storage/store'
import { clsx } from 'clsx'

export function TagFilter() {
  const { tags, selectedTagFilter, setSelectedTagFilter } = useLinkVaultStore()

  if (tags.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        onClick={() => setSelectedTagFilter(null)}
        className={clsx(
          'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
          selectedTagFilter === null
            ? 'bg-primary-600 text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
        )}
      >
        All
      </button>
      {tags.map(tag => (
        <button
          key={tag.id}
          onClick={() => setSelectedTagFilter(selectedTagFilter === tag.id ? null : tag.id)}
          className={clsx(
            'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
            selectedTagFilter === tag.id ? 'text-white' : 'hover:opacity-80'
          )}
          style={
            selectedTagFilter === tag.id
              ? { backgroundColor: tag.color }
              : { backgroundColor: tag.color + '22', color: tag.color }
          }
        >
          {tag.name}
        </button>
      ))}
    </div>
  )
}
