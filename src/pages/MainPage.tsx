import { useState, useMemo, useCallback, useEffect } from 'react'
import { Virtuoso } from 'react-virtuoso'
import { useLinks } from '@/hooks/useLinks'
import { useFilteredLinks } from '@/hooks/useFilteredLinks'
import { useLinkVaultStore } from '@/storage/store'
import { UserProfile } from '@/components/auth/UserProfile'
import { SearchBar } from '@/components/links/SearchBar'
import { TagFilter } from '@/components/links/TagFilter'
import { SortFilterBar } from '@/components/links/SortFilterBar'
import { BulkActionBar } from '@/components/links/BulkActionBar'
import { LinkCard } from '@/components/links/LinkCard'
import { EditLinkModal } from '@/components/links/EditLinkModal'
import { DuplicateModal } from '@/components/links/DuplicateModal'
import { EmptyState } from '@/components/ui/EmptyState'
import { PopupSkeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { linkService } from '@/services/linkService'
import { getFaviconUrl, calculateExpiresAt } from '@/utils'
import type { SavedLink } from '@/types'

export function MainPage({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const { links, isLinksLoading, saveLink, animateSave, editLink, deleteLink } = useLinks()
  const { user, settings, selectedTagFilter } = useLinkVaultStore()
  const filteredLinks = useFilteredLinks()

  const [editTarget, setEditTarget] = useState<SavedLink | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [duplicate, setDuplicate] = useState<SavedLink | null>(null)
  const [pendingSave, setPendingSave] = useState<{
    url: string
    title: string
    favicon?: string
  } | null>(null)
  const [currentTabTitle, setCurrentTabTitle] = useState<string | null>(null)

  useEffect(() => {
    chrome.tabs
      .query({ active: true, currentWindow: true })
      .then(([tab]) => {
        if (
          tab?.title &&
          tab.url &&
          !tab.url.startsWith('chrome://') &&
          !tab.url.startsWith('about:')
        ) {
          setCurrentTabTitle(tab.title)
        }
      })
      .catch(() => {})
  }, [])

  const stats = useMemo(
    () => ({
      saved: links.length,
      pinned: links.filter(l => l.isPinned).length,
    }),
    [links]
  )

  const handleSaveCurrent = async () => {
    if (!user) return
    setIsSaving(true)
    setSaveError('')
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.url) {
        setSaveError('Cannot get current tab URL.')
        return
      }
      if (
        tab.url.startsWith('chrome://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('about:')
      ) {
        setSaveError('Cannot save browser system pages.')
        return
      }
      const dup = await linkService.checkDuplicate(user.uid, tab.url)
      if (dup) {
        setPendingSave({ url: tab.url, title: tab.title || tab.url, favicon: tab.favIconUrl })
        setDuplicate(dup)
        return
      }
      await doSave({ url: tab.url, title: tab.title || tab.url, favicon: tab.favIconUrl })
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save link.')
    } finally {
      setIsSaving(false)
    }
  }

  const doSave = async (data: { url: string; title: string; favicon?: string }) => {
    const expiresAt = calculateExpiresAt(settings.defaultExpiration, settings.customExpirationDays)
    await saveLink({
      title: data.title,
      url: data.url,
      favicon: data.favicon || getFaviconUrl(data.url),
      tags: selectedTagFilter ? [selectedTagFilter] : [],
      isFavorite: false,
      isPinned: false,
      status: 'active',
      expirationType: settings.defaultExpiration,
      expiresAt,
    })
    animateSave(links.length + 1)
  }

  const handleTogglePin = useCallback(
    (id: string, current: boolean) => {
      editLink(id, { isPinned: !current })
    },
    [editLink]
  )

  if (isLinksLoading) return <PopupSkeleton layout={settings.linkLayout ?? 'default'} />

  return (
    <div className="relative flex w-popup h-popup flex-col overflow-hidden">
      <div className="flex-shrink-0 space-y-2 p-3 pb-0">
        <UserProfile onOpenSettings={onOpenSettings} />
        <Button
          variant="primary"
          size="md"
          className="w-full btn-save"
          isLoading={isSaving}
          onClick={handleSaveCurrent}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <span className="shrink-0">📖</span>
            {currentTabTitle ? (
              <span className="truncate">Save "{currentTabTitle}"</span>
            ) : (
              <span>Save Page for Later</span>
            )}
          </span>
        </Button>
        {saveError && <p className="text-xs text-red-500 text-center">{saveError}</p>}
        <SearchBar />
        <SortFilterBar saved={stats.saved} pinned={stats.pinned} count={filteredLinks.length} />
        <TagFilter />
      </div>

      <div className="flex-1 overflow-hidden p-3 pt-2">
        {filteredLinks.length === 0 ? (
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
                  layout={settings.linkLayout ?? 'default'}
                  onEdit={setEditTarget}
                  onDelete={deleteLink}
                  onTogglePin={handleTogglePin}
                />
              </div>
            )}
          />
        )}
      </div>

      <BulkActionBar />

      <EditLinkModal
        link={editTarget}
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSave={editLink}
      />

      <DuplicateModal
        isOpen={!!duplicate}
        existingLink={duplicate}
        onOpenExisting={() => {
          if (duplicate) window.open(duplicate.url, '_blank')
          setDuplicate(null)
        }}
        onSaveAgain={async () => {
          if (pendingSave) await doSave(pendingSave)
          setDuplicate(null)
          setPendingSave(null)
        }}
        onCancel={() => {
          setDuplicate(null)
          setPendingSave(null)
        }}
      />
    </div>
  )
}
