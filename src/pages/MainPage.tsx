import { useState, useMemo, useCallback } from 'react'
import { Virtuoso } from 'react-virtuoso'
import { useLinks } from '@/hooks/useLinks'
import { useFilteredLinks } from '@/hooks/useFilteredLinks'
import { useLinkVaultStore } from '@/storage/store'
import { UserProfile } from '@/components/auth/UserProfile'
import { SearchBar } from '@/components/links/SearchBar'
import { TagFilter } from '@/components/links/TagFilter'
import { SortFilterBar } from '@/components/links/SortFilterBar'
import { BulkActionBar } from '@/components/links/BulkActionBar'
import { StatsBar } from '@/components/links/StatsBar'
import { LinkCard } from '@/components/links/LinkCard'
import { EditLinkModal } from '@/components/links/EditLinkModal'
import { DuplicateModal } from '@/components/links/DuplicateModal'
import { EmptyState } from '@/components/ui/EmptyState'
import { LinkSkeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { linkService } from '@/services/linkService'
import { getFaviconUrl, calculateExpiresAt } from '@/utils'
import type { SavedLink } from '@/types'

export function MainPage() {
  const { links, isLinksLoading, saveLink, editLink, deleteLink } = useLinks()
  const { user, settings, statusFilter } = useLinkVaultStore()
  const filteredLinks = useFilteredLinks()

  const [editTarget, setEditTarget] = useState<SavedLink | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [duplicate, setDuplicate] = useState<SavedLink | null>(null)
  const [pendingSave, setPendingSave] = useState<{ url: string; title: string; favicon?: string } | null>(null)

  const stats = useMemo(() => ({
    saved: links.filter(l => l.status === 'active').length,
    archived: links.filter(l => l.status === 'archived').length,
    expired: links.filter(l => l.status === 'expired').length,
    favorites: links.filter(l => l.isFavorite).length,
    pinned: links.filter(l => l.isPinned).length,
  }), [links])

  const handleSaveCurrent = async () => {
    if (!user) return
    setIsSaving(true)
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.url) return
      const dup = await linkService.checkDuplicate(user.uid, tab.url)
      if (dup) {
        setPendingSave({ url: tab.url, title: tab.title || tab.url, favicon: tab.favIconUrl })
        setDuplicate(dup)
        return
      }
      await doSave({ url: tab.url, title: tab.title || tab.url, favicon: tab.favIconUrl })
    } finally {
      setIsSaving(false)
    }
  }

  const doSave = async (data: { url: string; title: string; favicon?: string }) => {
    const expiresAt = calculateExpiresAt(settings.defaultExpiration)
    await saveLink({
      title: data.title,
      url: data.url,
      favicon: data.favicon || getFaviconUrl(data.url),
      tags: [],
      isFavorite: false,
      isPinned: false,
      status: 'active',
      expirationType: settings.defaultExpiration,
      expiresAt,
    })
  }

  const handleToggleFavorite = useCallback((id: string, current: boolean) => {
    editLink(id, { isFavorite: !current })
  }, [editLink])

  const handleTogglePin = useCallback((id: string, current: boolean) => {
    editLink(id, { isPinned: !current })
  }, [editLink])

  const handleArchive = useCallback((id: string) => {
    editLink(id, { status: 'archived' })
  }, [editLink])

  const handleRestore = useCallback((id: string) => {
    editLink(id, { status: 'active' })
  }, [editLink])

  return (
    <div className="flex w-popup max-h-popup flex-col">
      <div className="flex-shrink-0 space-y-2 p-3 pb-0">
        <UserProfile />
        <Button
          variant="primary"
          size="md"
          className="w-full"
          isLoading={isSaving}
          onClick={handleSaveCurrent}
        >
          📖 Read Later
        </Button>
        <SearchBar />
        <SortFilterBar />
        <TagFilter />
        <StatsBar stats={stats} />
        <BulkActionBar />
      </div>

      <div className="flex-1 overflow-hidden p-3 pt-2">
        {isLinksLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => <LinkSkeleton key={i} />)}
          </div>
        ) : filteredLinks.length === 0 ? (
          <EmptyState />
        ) : (
          <Virtuoso
            style={{ height: '100%' }}
            data={filteredLinks}
            itemContent={(index, link) => (
              <div className="mb-1.5">
                <LinkCard
                  key={link.id}
                  link={link}
                  index={index}
                  onEdit={setEditTarget}
                  onDelete={deleteLink}
                  onToggleFavorite={handleToggleFavorite}
                  onTogglePin={handleTogglePin}
                  onArchive={handleArchive}
                  onRestore={handleRestore}
                />
              </div>
            )}
          />
        )}
      </div>

      <EditLinkModal
        link={editTarget}
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSave={editLink}
      />

      <DuplicateModal
        isOpen={!!duplicate}
        existingLink={duplicate}
        onOpenExisting={() => { if (duplicate) window.open(duplicate.url, '_blank'); setDuplicate(null) }}
        onSaveAgain={async () => { if (pendingSave) await doSave(pendingSave); setDuplicate(null); setPendingSave(null) }}
        onCancel={() => { setDuplicate(null); setPendingSave(null) }}
      />
    </div>
  )
}
