import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { SavedLink, Tag, UserProfile, UserSettings, LinkStatus, SortOption } from '@/types'
import { DEFAULT_SETTINGS } from '@/constants'

interface LinkVaultState {
  // Auth
  user: UserProfile | null
  isAuthLoading: boolean

  // Links
  links: SavedLink[]
  isLinksLoading: boolean
  linksError: string | null

  // Tags
  tags: Tag[]

  // Settings
  settings: UserSettings

  // UI State
  searchQuery: string
  selectedTagFilter: string | null
  sortOption: SortOption
  statusFilter: LinkStatus
  selectedLinkIds: Set<string>
  isSyncing: boolean
  lastSync: number | null

  // Actions — Auth
  setUser: (user: UserProfile | null) => void
  setAuthLoading: (loading: boolean) => void

  // Actions — Links
  setLinks: (links: SavedLink[]) => void
  addLink: (link: SavedLink) => void
  updateLink: (id: string, updates: Partial<SavedLink>) => void
  removeLink: (id: string) => void
  setLinksLoading: (loading: boolean) => void
  setLinksError: (error: string | null) => void

  // Actions — Tags
  setTags: (tags: Tag[]) => void
  addTag: (tag: Tag) => void
  updateTagInStore: (id: string, updates: Partial<Tag>) => void
  removeTag: (id: string) => void

  // Actions — Settings
  setSettings: (settings: Partial<UserSettings>) => void

  // Actions — UI
  setSearchQuery: (query: string) => void
  setSelectedTagFilter: (tagId: string | null) => void
  setSortOption: (sort: SortOption) => void
  setStatusFilter: (status: LinkStatus) => void
  toggleSelectLink: (id: string) => void
  selectAllLinks: (ids: string[]) => void
  clearSelection: () => void
  setSyncing: (syncing: boolean) => void
  setLastSync: (ts: number) => void
}

export const useLinkVaultStore = create<LinkVaultState>()(
  subscribeWithSelector((set, _get) => ({
    user: null,
    isAuthLoading: true,
    links: [],
    isLinksLoading: false,
    linksError: null,
    tags: [],
    settings: {
      ...DEFAULT_SETTINGS,
      linkLayout:
        (localStorage.getItem('ll_link_layout') as 'default' | 'compact') ??
        DEFAULT_SETTINGS.linkLayout,
    },
    searchQuery: '',
    selectedTagFilter: null,
    sortOption: 'newest',
    statusFilter: 'active',
    selectedLinkIds: new Set(),
    isSyncing: false,
    lastSync: null,

    setUser: user => set({ user }),
    setAuthLoading: isAuthLoading => set({ isAuthLoading }),

    setLinks: links => set({ links }),
    addLink: link => set(s => ({ links: [link, ...s.links] })),
    updateLink: (id, updates) =>
      set(s => ({ links: s.links.map(l => (l.id === id ? { ...l, ...updates } : l)) })),
    removeLink: id => set(s => ({ links: s.links.filter(l => l.id !== id) })),
    setLinksLoading: isLinksLoading => set({ isLinksLoading }),
    setLinksError: linksError => set({ linksError }),

    setTags: tags => set({ tags }),
    addTag: tag => set(s => ({ tags: [...s.tags, tag] })),
    updateTagInStore: (id, updates) =>
      set(s => ({ tags: s.tags.map(t => (t.id === id ? { ...t, ...updates } : t)) })),
    removeTag: id => set(s => ({ tags: s.tags.filter(t => t.id !== id) })),

    setSettings: settings => {
      if (settings.linkLayout) localStorage.setItem('ll_link_layout', settings.linkLayout)
      set(s => ({ settings: { ...s.settings, ...settings } }))
    },

    setSearchQuery: searchQuery => set({ searchQuery }),
    setSelectedTagFilter: selectedTagFilter => set({ selectedTagFilter }),
    setSortOption: sortOption => set({ sortOption }),
    setStatusFilter: statusFilter => set({ statusFilter, selectedLinkIds: new Set() }),
    toggleSelectLink: id =>
      set(s => {
        const next = new Set(s.selectedLinkIds)
        next.has(id) ? next.delete(id) : next.add(id)
        return { selectedLinkIds: next }
      }),
    selectAllLinks: ids => set({ selectedLinkIds: new Set(ids) }),
    clearSelection: () => set({ selectedLinkIds: new Set() }),
    setSyncing: isSyncing => set({ isSyncing }),
    setLastSync: lastSync => set({ lastSync }),
  }))
)
