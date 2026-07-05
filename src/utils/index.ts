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

export function calculateExpiresAt(type: ExpirationType, customDays?: number): number | null {
  if (type === 'never') return null
  if (type === 'custom') {
    const days = customDays && customDays > 0 ? customDays : 7
    return Date.now() + days * 86_400_000
  }
  const ms = getExpirationMs(type)
  if (!ms) return null
  return Date.now() + ms
}

export function smartDaysLabel(days: number): string {
  if (days <= 0) return ''

  const years = Math.floor(days / 365)
  const months = Math.floor((days % 365) / 30)
  const weeks = Math.floor(((days % 365) % 30) / 7)
  const d = ((days % 365) % 30) % 7

  const p = (n: number, unit: string) => (n > 0 ? `${n}${unit}` : '')

  const parts = [p(years, 'y'), p(months, 'mo'), p(weeks, 'w'), p(d, 'd')].filter(Boolean)
  return parts.length ? '= ' + parts.join(' ') : ''
}

export function isLinkExpired(link: SavedLink): boolean {
  if (!link.expiresAt) return false
  return Date.now() > link.expiresAt
}

export function partitionExpired(links: SavedLink[]): {
  visible: SavedLink[]
  expired: SavedLink[]
} {
  const visible: SavedLink[] = []
  const expired: SavedLink[] = []
  for (const link of links) {
    if (link.status === 'active' && isLinkExpired(link)) expired.push(link)
    else visible.push(link)
  }
  return { visible, expired }
}

export function linksSignature(links: SavedLink[]): string {
  return links
    .map(l => `${l.id}:${l.updatedAt}`)
    .sort()
    .join(',')
}

export function formatRelativeTime(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy')
}

export function formatExpiresAt(timestamp: number): string {
  const expiry = new Date(timestamp)
  const now = new Date()
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (isSameDay(expiry, now)) return 'today'
  if (isSameDay(expiry, tomorrow)) return 'tomorrow'
  return format(expiry, 'MMM d, yyyy')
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
      case 'newest':
        return b.createdAt - a.createdAt
      case 'oldest':
        return a.createdAt - b.createdAt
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
      case 'alphabetical':
        return a.title.localeCompare(b.title)
      default:
        return b.createdAt - a.createdAt
    }
  }

  return [...pinned.sort(sortFn), ...normal.sort(sortFn)]
}

export function exportToCSV(links: SavedLink[]): string {
  const headers = [
    'id',
    'title',
    'url',
    'tags',
    'isFavorite',
    'isPinned',
    'status',
    'createdAt',
    'expiresAt',
  ]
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
