import { useState } from 'react'
import { clsx } from 'clsx'
import { useLinkVaultStore } from '@/storage/store'
import { useTags } from '@/hooks/useTags'

export function TagFilter() {
  const { selectedTagFilter, setSelectedTagFilter } = useLinkVaultStore()
  const { tags, createTag } = useTags()
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#3b82f6')

  const handleAdd = async () => {
    if (!newName.trim()) return
    await createTag(newName.trim(), newColor)
    setNewName('')
    setAdding(false)
  }

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {/* All — always visible */}
      <button
        onClick={() => setSelectedTagFilter(null)}
        className={clsx(
          'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
          selectedTagFilter === null
            ? 'text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
        )}
        style={
          selectedTagFilter === null ? { backgroundColor: 'var(--accent, #3b82f6)' } : undefined
        }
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

      {/* Inline add */}
      {adding ? (
        <div className="flex items-center gap-1">
          <input
            autoFocus
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleAdd()
              if (e.key === 'Escape') {
                setAdding(false)
                setNewName('')
              }
            }}
            placeholder="Category name"
            className="rounded-full border border-gray-300 bg-white px-2 py-0.5 text-xs outline-none focus:border-blue-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 w-24"
          />
          <input
            type="color"
            value={newColor}
            onChange={e => setNewColor(e.target.value)}
            className="h-5 w-5 rounded cursor-pointer border-0 p-0"
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="rounded-full bg-blue-500 px-2 py-0.5 text-xs text-white disabled:opacity-40 hover:bg-blue-600"
          >
            Add
          </button>
          <button
            onClick={() => {
              setAdding(false)
              setNewName('')
            }}
            className="rounded-full px-1.5 py-0.5 text-xs text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="rounded-full w-6 h-6 flex items-center justify-center text-gray-400 border border-dashed border-gray-300 hover:border-blue-400 hover:text-blue-500 dark:border-gray-600 transition-colors text-sm leading-none"
          title="Add category"
        >
          +
        </button>
      )}
    </div>
  )
}
