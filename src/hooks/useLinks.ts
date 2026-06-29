import { useEffect, useCallback, useState } from 'react'
import { linkService } from '@/services/linkService'
import { settingsService } from '@/services/settingsService'
import { useLinkVaultStore } from '@/storage/store'
import { getFaviconUrl, calculateExpiresAt } from '@/utils'

const PENDING_KEY = 'linkvault_pending'

type PendingSave = {
  url: string
  title: string
  favicon?: string
  tagId?: string | null
  savedAt: number
}

export function useLinks() {
  const {
    user,
    links,
    isLinksLoading,
    linksError,
    statusFilter,
    setLinks,
    setLinksLoading,
    updateLink,
    removeLink,
  } = useLinkVaultStore()

  const [refreshToken, setRefreshToken] = useState(0)

  // Subscribe to Firestore
  useEffect(() => {
    if (!user) return
    setLinksLoading(true)
    const unsub = linkService.subscribeToLinks(user.uid, statusFilter, updatedLinks => {
      setLinks(updatedLinks)
      setLinksLoading(false)
      // Write count to storage so background can reliably update badge (storage.onChanged wakes SW)
      chrome.storage.local.set({ linkvault_badge_count: updatedLinks.length })
    })
    return unsub
  }, [user, statusFilter, refreshToken, setLinks, setLinksLoading])

  // Process pending saves from context menu / keyboard shortcut
  useEffect(() => {
    if (!user) return
    processPending(user.uid)
  }, [user])

  // Listen for background asking to process pending
  useEffect(() => {
    const handler = (message: { type: string }) => {
      if (message.type === 'LINK_SAVED') setRefreshToken(t => t + 1)
      if (message.type === 'PROCESS_PENDING' && user) processPending(user.uid)
    }
    chrome.runtime.onMessage.addListener(handler)
    return () => chrome.runtime.onMessage.removeListener(handler)
  }, [user])

  async function processPending(userId: string) {
    const res = await chrome.storage.local.get(PENDING_KEY)
    const pending: PendingSave[] = res[PENDING_KEY] ?? []
    if (pending.length === 0) return

    // Fetch real settings from Firestore — avoids using stale store default
    // (store may still have DEFAULT_SETTINGS when this runs right after login)
    const userSettings = await settingsService.getSettings(userId)
    const defaultExpiration = userSettings.defaultExpiration

    const saved: string[] = []
    for (const item of pending) {
      try {
        const dup = await linkService.checkDuplicate(userId, item.url)
        if (!dup) {
          await linkService.createLink(userId, {
            title: item.title,
            url: item.url,
            favicon: item.favicon || getFaviconUrl(item.url),
            tags: item.tagId ? [item.tagId] : [],
            isFavorite: false,
            isPinned: false,
            status: 'active',
            expirationType: defaultExpiration,
            expiresAt: calculateExpiresAt(defaultExpiration),
          })
        }
        saved.push(item.url)
      } catch (_e) {
        /* skip failed saves */
      }
    }

    if (saved.length > 0) {
      const remaining = pending.filter(p => !saved.includes(p.url))
      await chrome.storage.local.set({ [PENDING_KEY]: remaining })
      setRefreshToken(t => t + 1)
    }
  }

  const saveLink = useCallback(
    async (data: Parameters<typeof linkService.createLink>[1]) => {
      if (!user) return
      const link = await linkService.createLink(user.uid, data)
      return link
    },
    [user]
  )

  const animateSave = useCallback((newCount: number) => {
    chrome.runtime.sendMessage({ type: 'ANIMATE_BADGE', count: newCount }).catch(() => {})
  }, [])

  const editLink = useCallback(
    async (id: string, updates: Parameters<typeof linkService.updateLink>[2]) => {
      if (!user) return
      await linkService.updateLink(user.uid, id, updates)
      updateLink(id, updates)
    },
    [user, updateLink]
  )

  const deleteLink = useCallback(
    async (id: string) => {
      if (!user) return
      removeLink(id)
      await linkService.deleteLink(user.uid, id)
    },
    [user, removeLink]
  )

  return { links, isLinksLoading, linksError, saveLink, animateSave, editLink, deleteLink }
}
