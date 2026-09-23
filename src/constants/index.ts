export const DEFAULT_TAGS = [
  { id: 'work', name: 'Work', color: '#3b82f6', order: 0 },
  { id: 'study', name: 'Study', color: '#8b5cf6', order: 1 },
  { id: 'personal', name: 'Personal', color: '#10b981', order: 2 },
  { id: 'news', name: 'News', color: '#f59e0b', order: 3 },
  { id: 'video', name: 'Video', color: '#ef4444', order: 4 },
  { id: 'shopping', name: 'Shopping', color: '#ec4899', order: 5 },
  { id: 'ai', name: 'AI', color: '#6366f1', order: 6 },
  { id: 'finance', name: 'Finance', color: '#14b8a6', order: 7 },
  { id: 'english', name: 'English', color: '#f97316', order: 8 },
  { id: 'android', name: 'Android', color: '#22c55e', order: 9 },
] as const

export const EXPIRATION_OPTIONS = [
  { value: '1day', label: '1 Day', ms: 86_400_000 },
  { value: '3days', label: '3 Days', ms: 259_200_000 },
  { value: '1week', label: '1 Week', ms: 604_800_000 },
  { value: '1month', label: '1 Month', ms: 2_592_000_000 },
  { value: 'never', label: 'Forever', ms: null },
  { value: 'custom', label: 'Custom', ms: null },
] as const

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'expiring-soon', label: 'Expiring Soon' },
  { value: 'pinned-first', label: 'Pinned First' },
  { value: 'alphabetical', label: 'Alphabetical' },
] as const

export const ARCHIVE_RETENTION_OPTIONS = [
  { value: '7days', label: '7 Days', ms: 604_800_000 },
  { value: '30days', label: '30 Days', ms: 2_592_000_000 },
  { value: '90days', label: '90 Days', ms: 7_776_000_000 },
  { value: 'forever', label: 'Forever', ms: null },
] as const

export const DEFAULT_SETTINGS = {
  theme: 'system' as const,
  linkLayout: 'default' as const,
  defaultExpiration: 'never' as const,
  customExpirationDays: 7,
  accentColor: '#3b82f6',
  archiveRetention: '30days' as const,
  autoSync: true,
  notifyOnSave: true,
  notifyOnSync: false,
  notifyExpiringSoon: true,
  customShortcuts: {},
}

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  LINKS: 'links',
  TAGS: 'tags',
  SETTINGS: 'settings',
} as const

export const ALARM_NAMES = {
  EXPIRE_CHECK: 'linkvault-expire-check',
  ARCHIVE_CLEANUP: 'linkvault-archive-cleanup',
} as const

export const CONTEXT_MENU_IDS = {
  SAVE_PAGE: 'linkvault-save-page',
  SAVE_LINK: 'linkvault-save-link',
  PAGE_NO_TAG: 'linkvault-page-notag',
  LINK_NO_TAG: 'linkvault-link-notag',
  PAGE_TAG_PREFIX: 'linkvault-page-tag-',
  LINK_TAG_PREFIX: 'linkvault-link-tag-',
} as const

export const LINKS_PER_PAGE = 50

export const DEBOUNCE_DELAY_MS = 300

export const EXPIRE_CHECK_INTERVAL_MINUTES = 30

export const ARCHIVE_CLEANUP_INTERVAL_MINUTES = 1440
