export type LinkStatus = 'active' | 'archived' | 'expired'

export type ExpirationType = 'never' | '1day' | '3days' | '1week' | '1month' | 'custom'

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'expiring-soon'
  | 'favorites-first'
  | 'pinned-first'
  | 'alphabetical'

export type Theme = 'light' | 'dark' | 'system'

export type LinkLayout = 'default' | 'compact'

export type ArchiveRetention = '7days' | '30days' | '90days' | 'forever'

export type ExportFormat = 'json' | 'csv'

export type ImportMode = 'merge' | 'replace'

export interface SavedLink {
  id: string
  userId: string
  title: string
  url: string
  favicon?: string
  tags: string[]
  isFavorite: boolean
  isPinned: boolean
  status: LinkStatus
  createdAt: number
  updatedAt: number
  expirationType: ExpirationType
  expiresAt?: number
  description?: string
}

export interface Tag {
  id: string
  userId: string
  name: string
  color: string
  order: number
  createdAt: number
  updatedAt: number
}

export interface UserProfile {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

export interface UserSettings {
  theme: Theme
  linkLayout: LinkLayout
  defaultExpiration: ExpirationType
  customExpirationDays: number
  accentColor: string
  archiveRetention: ArchiveRetention
  autoSync: boolean
  notifyOnSave: boolean
  notifyOnSync: boolean
  notifyExpiringSoon: boolean
  customShortcuts: Record<string, string>
}

export interface LinkStats {
  saved: number
  archived: number
  expired: number
  favorites: number
  pinned: number
}

export interface ExportData {
  version: string
  exportedAt: string
  links: SavedLink[]
  tags: Tag[]
}

export interface DuplicateCheckResult {
  isDuplicate: boolean
  existingLink?: SavedLink
}

export interface BulkActionPayload {
  linkIds: string[]
}

export interface AddTagBulkPayload extends BulkActionPayload {
  tagIds: string[]
}

export interface ChangeExpirationBulkPayload extends BulkActionPayload {
  expirationType: ExpirationType
  expiresAt?: number
}

export interface MessagePayload<T = unknown> {
  type: string
  data?: T
}

export interface SaveLinkMessage {
  type: 'SAVE_LINK'
  data: {
    url: string
    title: string
    favicon?: string
  }
}

export interface SyncStatusMessage {
  type: 'SYNC_STATUS'
  data: {
    isSyncing: boolean
    lastSync?: number
  }
}

export type ExtensionMessage = SaveLinkMessage | SyncStatusMessage
