import { useState } from 'react'
import { clsx } from 'clsx'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatRelativeTime, formatDate } from '@/utils'
import { useLinkVaultStore } from '@/storage/store'
import type { SavedLink } from '@/types'

interface LinkCardProps {
  link: SavedLink
  index: number
  onEdit: (link: SavedLink) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string, current: boolean) => void
  onTogglePin: (id: string, current: boolean) => void
  onArchive: (id: string) => void
  onRestore?: (id: string) => void
}

export function LinkCard({
  link,
  index,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePin,
  onArchive,
  onRestore,
}: LinkCardProps) {
  const [showActions, setShowActions] = useState(false)
  const { tags, selectedLinkIds, toggleSelectLink } = useLinkVaultStore()
  const isSelected = selectedLinkIds.has(link.id)

  const linkTags = tags.filter(t => link.tags.includes(t.id))

  return (
    <div
      className={clsx(
        'group relative flex items-start gap-2 rounded-lg border p-3 transition-colors',
        'border-gray-100 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800',
        isSelected && 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-950'
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => toggleSelectLink(link.id)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300"
        aria-label={'Select ' + link.title}
      />

      <span className="mt-0.5 w-6 shrink-0 text-center text-xs text-gray-400">{index + 1}</span>

      {link.favicon ? (
        <img src={link.favicon} alt="" className="mt-0.5 h-4 w-4 shrink-0 object-contain" />
      ) : (
        <div className="mt-0.5 h-4 w-4 shrink-0 rounded bg-gray-200 dark:bg-gray-700" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="line-clamp-1 text-sm font-medium text-gray-900 hover:text-primary-600 dark:text-gray-100 dark:hover:text-primary-400"
          >
            {link.title || link.url}
          </a>
          <div className="flex shrink-0 items-center gap-1">
            {link.isPinned && <span className="text-xs">📌</span>}
            {link.isFavorite && <span className="text-xs">⭐</span>}
          </div>
        </div>

        <p className="line-clamp-1 text-xs text-gray-400">{link.url}</p>

        {linkTags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {linkTags.map(t => (
              <Badge key={t.id} label={t.name} color={t.color} size="sm" />
            ))}
          </div>
        )}

        <div className="mt-1.5 flex items-center gap-3 text-xs text-gray-400">
          <span>{formatRelativeTime(link.createdAt)}</span>
          {link.expiresAt && (
            <span className={clsx(link.expiresAt < Date.now() + 86400000 ? 'text-red-500' : '')}>
              Expires {formatDate(link.expiresAt)}
            </span>
          )}
        </div>
      </div>

      {showActions && (
        <div className="absolute right-2 top-2 flex items-center gap-0.5 rounded-lg border border-gray-100 bg-white p-1 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <button
            onClick={() => window.open(link.url, '_blank')}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Open"
          >🔗</button>
          <button
            onClick={() => onEdit(link)}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Edit"
          >✏️</button>
          <button
            onClick={() => onToggleFavorite(link.id, link.isFavorite)}
            className="rounded p-1 text-gray-400 hover:text-yellow-500"
            title={link.isFavorite ? 'Unfavorite' : 'Favorite'}
          >{link.isFavorite ? '★' : '☆'}</button>
          <button
            onClick={() => onTogglePin(link.id, link.isPinned)}
            className="rounded p-1 text-gray-400 hover:text-blue-500"
            title={link.isPinned ? 'Unpin' : 'Pin'}
          >📌</button>
          {link.status === 'active' ? (
            <button
              onClick={() => onArchive(link.id)}
              className="rounded p-1 text-gray-400 hover:text-orange-500"
              title="Archive"
            >📦</button>
          ) : (
            <button
              onClick={() => onRestore?.(link.id)}
              className="rounded p-1 text-gray-400 hover:text-green-500"
              title="Restore"
            >♻️</button>
          )}
          <button
            onClick={() => onDelete(link.id)}
            className="rounded p-1 text-gray-400 hover:text-red-500"
            title="Delete"
          >🗑️</button>
        </div>
      )}
    </div>
  )
}
