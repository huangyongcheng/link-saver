import { useState, useRef } from 'react'
import { clsx } from 'clsx'
import { useLinkVaultStore } from '@/storage/store'
import { useTags } from '@/hooks/useTags'

export function TagFilter() {
  const { selectedTagFilter, setSelectedTagFilter } = useLinkVaultStore()
  const { tags, createTag, reorderTags, getLinkCount } = useTags()
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#3b82f6')

  // Drag-and-drop state
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const didDragRef = useRef(false)

  const handleAdd = async () => {
    if (!newName.trim()) return
    await createTag(newName.trim(), newColor)
    setNewName('')
    setAdding(false)
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    didDragRef.current = true
    setDragIndex(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverIndex !== index) setDragOverIndex(index)
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null)
      setDragOverIndex(null)
      return
    }
    const newTags = [...tags]
    const [moved] = newTags.splice(dragIndex, 1)
    newTags.splice(dropIndex, 0, moved)
    reorderTags(newTags)
    setDragIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setDragOverIndex(null)
    setTimeout(() => {
      didDragRef.current = false
    }, 50)
  }

  const handleTagClick = (tagId: string) => {
    if (didDragRef.current) return
    setSelectedTagFilter(selectedTagFilter === tagId ? null : tagId)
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

      {tags.map((tag, index) => {
        const isDragging = dragIndex === index
        const isOver = dragOverIndex === index && dragIndex !== index
        const count = getLinkCount(tag.id)

        return (
          <button
            key={tag.id}
            draggable
            onDragStart={e => handleDragStart(e, index)}
            onDragOver={e => handleDragOver(e, index)}
            onDrop={e => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            onClick={() => handleTagClick(tag.id)}
            title="Drag to reorder"
            className={clsx(
              'rounded-full px-2.5 py-1 text-xs font-medium transition-all cursor-grab active:cursor-grabbing select-none',
              selectedTagFilter === tag.id ? 'text-white' : 'hover:opacity-80',
              isDragging && 'opacity-40 scale-95',
              isOver && 'ring-2 ring-offset-1 ring-blue-400'
            )}
            style={
              selectedTagFilter === tag.id
                ? { backgroundColor: tag.color }
                : { backgroundColor: tag.color + '22', color: tag.color }
            }
          >
            {tag.name}
            {count > 0 && <span className="ml-1 opacity-60">({count})</span>}
          </button>
        )
      })}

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
