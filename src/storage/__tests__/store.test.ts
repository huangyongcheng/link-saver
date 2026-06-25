import { describe, it, expect, beforeEach } from 'vitest'
import { useLinkVaultStore } from '@/storage/store'
import type { SavedLink } from '@/types'

const makeLink = (id: string, overrides: Partial<SavedLink> = {}): SavedLink => ({
  id,
  userId: 'user-1',
  title: 'Link ' + id,
  url: 'https://example.com/' + id,
  tags: [],
  isFavorite: false,
  isPinned: false,
  status: 'active',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  expirationType: 'never',
  ...overrides,
})

describe('useLinkVaultStore', () => {
  beforeEach(() => {
    useLinkVaultStore.setState({ links: [], tags: [], selectedLinkIds: new Set(), searchQuery: '' })
  })

  it('adds a link', () => {
    useLinkVaultStore.getState().addLink(makeLink('1'))
    expect(useLinkVaultStore.getState().links).toHaveLength(1)
  })
  it('updates a link', () => {
    useLinkVaultStore.setState({ links: [makeLink('1')] })
    useLinkVaultStore.getState().updateLink('1', { title: 'Updated' })
    expect(useLinkVaultStore.getState().links[0].title).toBe('Updated')
  })
  it('removes a link', () => {
    useLinkVaultStore.setState({ links: [makeLink('1'), makeLink('2')] })
    useLinkVaultStore.getState().removeLink('1')
    expect(useLinkVaultStore.getState().links).toHaveLength(1)
  })
  it('toggles selection', () => {
    useLinkVaultStore.getState().toggleSelectLink('1')
    expect(useLinkVaultStore.getState().selectedLinkIds.has('1')).toBe(true)
    useLinkVaultStore.getState().toggleSelectLink('1')
    expect(useLinkVaultStore.getState().selectedLinkIds.has('1')).toBe(false)
  })
  it('selects all and clears', () => {
    useLinkVaultStore.getState().selectAllLinks(['1', '2', '3'])
    expect(useLinkVaultStore.getState().selectedLinkIds.size).toBe(3)
    useLinkVaultStore.getState().clearSelection()
    expect(useLinkVaultStore.getState().selectedLinkIds.size).toBe(0)
  })
  it('merges settings', () => {
    useLinkVaultStore.getState().setSettings({ theme: 'dark' })
    expect(useLinkVaultStore.getState().settings.theme).toBe('dark')
    useLinkVaultStore.getState().setSettings({ autoSync: false })
    expect(useLinkVaultStore.getState().settings.theme).toBe('dark')
  })
})
