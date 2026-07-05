import { describe, it, expect, vi } from 'vitest'
import {
  sanitizeUrl,
  isValidUrl,
  generateId,
  calculateExpiresAt,
  isLinkExpired,
  partitionExpired,
  linksSignature,
  sortLinks,
  getFaviconUrl,
  debounce,
} from '@/utils'
import type { SavedLink } from '@/types'

const makeLink = (overrides: Partial<SavedLink> = {}): SavedLink => ({
  id: 'test-id',
  userId: 'user-1',
  title: 'Test Link',
  url: 'https://example.com',
  tags: [],
  isFavorite: false,
  isPinned: false,
  status: 'active',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  expirationType: 'never',
  ...overrides,
})

describe('sanitizeUrl', () => {
  it('returns empty string for javascript: URLs', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('')
  })
  it('returns the URL for valid https', () => {
    expect(sanitizeUrl('https://example.com')).toBe('https://example.com/')
  })
  it('returns empty string for invalid URL', () => {
    expect(sanitizeUrl('not-a-url')).toBe('')
  })
})

describe('isValidUrl', () => {
  it('returns true for https URLs', () => expect(isValidUrl('https://example.com')).toBe(true))
  it('returns true for http URLs', () => expect(isValidUrl('http://example.com')).toBe(true))
  it('returns false for ftp URLs', () => expect(isValidUrl('ftp://example.com')).toBe(false))
  it('returns false for invalid strings', () => expect(isValidUrl('not-a-url')).toBe(false))
})

describe('generateId', () => {
  it('returns a non-empty string', () => {
    expect(typeof generateId()).toBe('string')
    expect(generateId().length).toBeGreaterThan(0)
  })
})

describe('calculateExpiresAt', () => {
  it('returns undefined for never', () => expect(calculateExpiresAt('never')).toBeUndefined())
  it('returns a future timestamp for 1day', () => {
    const result = calculateExpiresAt('1day')
    expect(result).toBeGreaterThan(Date.now())
  })
  it('returns custom date timestamp', () => {
    const date = new Date('2099-01-01')
    expect(calculateExpiresAt('custom', date)).toBe(date.getTime())
  })
})

describe('isLinkExpired', () => {
  it('returns false when no expiresAt', () => expect(isLinkExpired(makeLink())).toBe(false))
  it('returns true for past expiresAt', () =>
    expect(isLinkExpired(makeLink({ expiresAt: Date.now() - 1000 }))).toBe(true))
  it('returns false for future expiresAt', () =>
    expect(isLinkExpired(makeLink({ expiresAt: Date.now() + 100000 }))).toBe(false))
})

describe('partitionExpired', () => {
  it('moves expired active links out of visible', () => {
    const links = [
      makeLink({ id: 'a', status: 'active', expiresAt: Date.now() - 1000 }),
      makeLink({ id: 'b', status: 'active', expiresAt: Date.now() + 100000 }),
      makeLink({ id: 'c', status: 'active' }),
    ]
    const { visible, expired } = partitionExpired(links)
    expect(expired.map(l => l.id)).toEqual(['a'])
    expect(visible.map(l => l.id).sort()).toEqual(['b', 'c'])
  })

  it('leaves archived links alone even if expiresAt is in the past', () => {
    const links = [makeLink({ id: 'a', status: 'archived', expiresAt: Date.now() - 1000 })]
    const { visible, expired } = partitionExpired(links)
    expect(expired).toHaveLength(0)
    expect(visible.map(l => l.id)).toEqual(['a'])
  })
})

describe('linksSignature', () => {
  it('is stable regardless of order', () => {
    const a = makeLink({ id: 'a', updatedAt: 1 })
    const b = makeLink({ id: 'b', updatedAt: 2 })
    expect(linksSignature([a, b])).toBe(linksSignature([b, a]))
  })

  it('changes when a link is updated', () => {
    const a = makeLink({ id: 'a', updatedAt: 1 })
    const aUpdated = makeLink({ id: 'a', updatedAt: 2 })
    expect(linksSignature([a])).not.toBe(linksSignature([aUpdated]))
  })
})

describe('sortLinks', () => {
  const links: SavedLink[] = [
    makeLink({ id: 'a', createdAt: 1000, isPinned: false }),
    makeLink({ id: 'b', createdAt: 3000, isPinned: true }),
    makeLink({ id: 'c', createdAt: 2000, isPinned: false }),
  ]

  it('pinned links appear first', () => {
    const sorted = sortLinks(links, 'newest')
    expect(sorted[0].id).toBe('b')
  })
  it('sorts by newest among non-pinned', () => {
    const sorted = sortLinks(links, 'newest')
    expect(sorted[1].id).toBe('c')
  })
  it('sorts alphabetically', () => {
    const items = [makeLink({ id: 'z', title: 'Zebra' }), makeLink({ id: 'a', title: 'Apple' })]
    const sorted = sortLinks(items, 'alphabetical')
    expect(sorted[0].id).toBe('a')
  })
})

describe('debounce', () => {
  it('delays function execution', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const debounced = debounce(fn, 100)
    debounced('a')
    debounced('b')
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
})

describe('getFaviconUrl', () => {
  it('returns a Google favicon URL', () => {
    const url = getFaviconUrl('https://github.com/foo')
    expect(url).toContain('google.com/s2/favicons')
  })
  it('returns empty for invalid URL', () => expect(getFaviconUrl('not-a-url')).toBe(''))
})
