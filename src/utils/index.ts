import DOMPurify from 'dompurify'
import { formatDistanceToNow, format } from 'date-fns'
import type { SavedLink, ExpirationType } from '@/types'
import { EXPIRATION_OPTIONS } from '@/constants'

export function sanitizeUrl(url: string): string {
  const sanitized = DOMPurify.sanitize(url)
  try {
    const parsed = new URL(sanitized)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return ''
    }
    return parsed.href
  } catch {
    return ''
  }
}

export function sanitizeText(text: string): string {
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function getExpirationMs(type: ExpirationType): number | null {
  const option = EXPIRATION_OPTIONS.find(o => o.value === type)
  return option?.ms ?? null
}

export function calculateExpiresAt(type: ExpirationType, customDate?: Date): number | undefined {
  if (type === 'never') return undefined
  if (type === 'custom' && customDate) return customDate.getTime()
  const ms = getExpirationMs(type)
  if (!ms) return undefined
  return Date.now() + ms
}

export function isLinkExpired(link: SavedLink): boolean {
  if (!link.expiresAt) return false
  return Date.now() > link.expiresAt
}

export function formatRelativeTime(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy')
}

export function formatDateTime(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy HH:mm')
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export function sortLinks(links: SavedLink[], sort: string): SavedLink[] {
  const pinned = links.filter(l => l.isPinned)
  const normal = links.filter(l => !l.isPinned)

  const sortFn = (a: SavedLink, b: SavedLink): number => {
    switch (sort) {
      case 'newest': return b.createdAt - a.createdAt
      case 'oldest': return a.createdAt - b.createdAt
      case 'expiring-soon': {
        if (!a.expiresAt && !b.expiresAt) return 0
        if (!a.expiresAt) return 1
        if (!b.expiresAt) return -1
        return a.expiresAt - b.expiresAt
      }
      case 'favorites-first': {
        if (a.isFavorite === b.isFavorite) return b.createdAt - a.createdAt
        return a.isFavorite ? -1 : 1
      }
      case 'alphabetical': return a.title.localeCompare(b.title)
      default: return b.createdAt - a.createdAt
    }
  }

  return [...pinned.sort(sortFn), ...normal.sort(sortFn)]
}

export function exportToCSV(links: SavedLink[]): string {
  const headers = ['id', 'title', 'url', 'tags', 'isFavorite', 'isPinned', 'status', 'createdAt', 'expiresAt']
  const rows = links.map(l => [
    l.id,
    '"' + l.title.replace(/"/g, '""') + '"',
    l.url,
    '"' + l.tags.join(',') + '"',
    l.isFavorite,
    l.isPinned,
    l.status,
    new Date(l.createdAt).toISOString(),
    l.expiresAt ? new Date(l.expiresAt).toISOString() : '',
  ])
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
}

export function getFaviconUrl(url: string): string {
  try {
    const { origin } = new URL(url)
    return `https://www.google.com/s2/favicons?domain=${origin}&sz=32`
  } catch {
    return ''
  }
}
