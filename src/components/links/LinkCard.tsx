import { useState } from 'react'
import { clsx } from 'clsx'
import { Badge } from '@/components/ui/Badge'
import { formatRelativeTime, formatExpiresAt } from '@/utils'
import { useLinkVaultStore } from '@/storage/store'
import type { SavedLink, LinkLayout } from '@/types'

interface LinkCardProps {
  link: SavedLink
  index: number
  layout?: LinkLayout
  onEdit: (link: SavedLink) => void
  onDelete: (id: string) => void
  onTogglePin: (id: string, current: boolean) => void
}

const CopyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)
const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const EditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)
const PinIcon = ({ filled }: { filled: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="17" x2="12" y2="22" />
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
  </svg>
)
const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)

function Actions({
  link,
  copied,
  onCopy,
  onEdit,
  onTogglePin,
  onDelete,
}: {
  link: SavedLink
  copied: boolean
  onCopy: (e: React.MouseEvent) => void
  onEdit: (link: SavedLink) => void
  onTogglePin: (id: string, current: boolean) => void
  onDelete: (id: string) => void
}) {
  return (
    <div className="flex items-center shrink-0 gap-0.5 rounded-lg px-1 py-0.5 bg-white dark:bg-gray-800 shadow-md border border-gray-100 dark:border-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        onClick={onCopy}
        className="rounded p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        title={copied ? 'Copied!' : 'Copy URL'}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <button
        onClick={() => onEdit(link)}
        className="rounded p-0.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        title="Edit"
      >
        <EditIcon />
      </button>
      <button
        onClick={() => onTogglePin(link.id, link.isPinned)}
        className={clsx(
          'rounded p-0.5 transition-colors',
          link.isPinned ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'
        )}
        title={link.isPinned ? 'Unpin' : 'Pin'}
      >
        <PinIcon filled={link.isPinned} />
      </button>
      <button
        onClick={() => onDelete(link.id)}
        className="rounded p-0.5 text-gray-400 hover:text-red-500 transition-colors"
        title="Delete"
      >
        <TrashIcon />
      </button>
    </div>
  )
}

function ExpiryBadge({ expiresAt }: { expiresAt?: number }) {
  if (!expiresAt) return null
  const soon = expiresAt < Date.now() + 86400000
  return (
    <span
      className={clsx(
        'text-[11px] whitespace-nowrap',
        soon ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'
      )}
    >
      · Expires {formatExpiresAt(expiresAt)}
    </span>
  )
}

export function LinkCard({
  link,
  onEdit,
  onDelete,
  onTogglePin,
  layout = 'default',
}: LinkCardProps) {
  const { tags, selectedLinkIds, toggleSelectLink } = useLinkVaultStore()
  const [copied, setCopied] = useState(false)

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(link.url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  const isSelected = selectedLinkIds.has(link.id)
  const linkTags = tags.filter(t => link.tags.includes(t.id))
  const category = linkTags[0]

  const handleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input, a')) return
    window.open(link.url, '_blank')
  }

  const baseClass = clsx(
    'group relative flex items-start gap-2.5 rounded-lg border transition-colors',
    link.isPinned
      ? 'border-l-2 border-l-blue-400 border-t-blue-100 border-r-blue-100 border-b-blue-100 bg-blue-50/60 dark:border-l-blue-500 dark:border-t-blue-900/40 dark:border-r-blue-900/40 dark:border-b-blue-900/40 dark:bg-blue-950/25 hover:bg-blue-50 dark:hover:bg-blue-950/40'
      : 'border-gray-100 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800/70',
    isSelected && 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-950'
  )

  if (layout === 'compact') {
    return (
      <div className={clsx(baseClass, 'px-3 py-1.5 items-center gap-2')}>
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelectLink(link.id)}
          className={clsx(
            'h-3.5 w-3.5 shrink-0 rounded border-gray-300 transition-opacity',
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          )}
          aria-label={'Select ' + link.title}
        />

        {/* Favicon */}
        <div className="h-4 w-4 shrink-0 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          {link.favicon ? (
            <img src={link.favicon} alt="" className="h-3.5 w-3.5 object-contain" />
          ) : (
            <span className="text-[9px] text-gray-400 font-medium">
              {(link.title || link.url)[0]?.toUpperCase()}
            </span>
          )}
        </div>

        {/* Content — 2 lines (click area) */}
        <div className="min-w-0 flex-1 cursor-pointer" onClick={handleClick}>
          {/* Line 1: title */}
          <p className="truncate text-[13px] font-medium text-gray-900 dark:text-gray-100 leading-snug">
            {link.title || link.url}
          </p>
          {/* Line 2: category + hostname + time + expiry */}
          <div className="flex items-center gap-1.5 mt-0.5 overflow-hidden">
            {category && <Badge label={category.name} color={category.color} size="sm" />}
            <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0">
              {formatRelativeTime(link.createdAt)}
            </span>
            <ExpiryBadge expiresAt={link.expiresAt} />
          </div>
        </div>

        {/* Actions overlay */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          <Actions
            link={link}
            copied={copied}
            onCopy={handleCopy}
            onEdit={onEdit}
            onTogglePin={onTogglePin}
            onDelete={onDelete}
          />
        </div>
      </div>
    )
  }

  // Default layout
  return (
    <div className={clsx(baseClass, 'px-3 py-2.5')}>
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={isSelected}
        onChange={() => toggleSelectLink(link.id)}
        className={clsx(
          'mt-1 h-3.5 w-3.5 shrink-0 rounded border-gray-300 transition-opacity',
          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
        aria-label={'Select ' + link.title}
      />

      {/* Favicon */}
      <div className="mt-0.5 h-5 w-5 shrink-0 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        {link.favicon ? (
          <img src={link.favicon} alt="" className="h-4 w-4 object-contain" />
        ) : (
          <span className="text-[10px] text-gray-400 font-medium">
            {(link.title || link.url)[0]?.toUpperCase()}
          </span>
        )}
      </div>

      {/* Content (click area) */}
      <div className="min-w-0 flex-1 cursor-pointer" onClick={handleClick}>
        <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-gray-100 leading-snug">
          {link.title || link.url}
        </p>
        <p className="line-clamp-1 text-xs text-gray-400 dark:text-gray-500 mt-0.5">{link.url}</p>

        <div className="mt-2 flex items-center gap-1 min-w-0">
          <div className="flex items-center gap-1 min-w-0 flex-1 overflow-hidden">
            {category && <Badge label={category.name} color={category.color} size="sm" />}
            <span className="shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
              {formatRelativeTime(link.createdAt)}
            </span>
            <ExpiryBadge expiresAt={link.expiresAt} />
          </div>
          {/* Actions overlay — absolute so expiry never gets squeezed */}
          <div className="absolute right-2 bottom-2">
            <Actions
              link={link}
              copied={copied}
              onCopy={handleCopy}
              onEdit={onEdit}
              onTogglePin={onTogglePin}
              onDelete={onDelete}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
