import { useEffect, useCallback, useState, useRef } from 'react'
import { linkService } from '@/services/linkService'
import { settingsService } from '@/services/settingsService'
import { useLinkVaultStore } from '@/storage/store'
import { getFaviconUrl, calculateExpiresAt, partitionExpired, linksSignature } from '@/utils'
import type { SavedLink, LinkStatus } from '@/types'

const PENDING_KEY = 'linkvault_pending'
const CACHE_KEY_PREFIX = 'linkvault_links_cache_'

function cacheKey(uid: string, status: LinkStatus) {
  return `${CACHE_KEY_PREFIX}${uid}_${status}`
}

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
  const lastSigRef = useRef('')

  // Local-first: render the last known snapshot instantly, then reconcile with
  // Firestore in the background and only touch the UI if something actually changed.
  useEffect(() => {
    if (!user) return
    let cancelled = false
    const key = cacheKey(user.uid, statusFilter)
    lastSigRef.current = ''

    async function loadCached() {
      const res = await chrome.storage.local.get(key)
      if (cancelled) return
      const cached: SavedLink[] | undefined = res[key]
      if (cached !== undefined) {
        lastSigRef.current = linksSignature(cached)
        setLinks(cached)
        setLinksLoading(false)
      } else {
        setLinksLoading(true)
      }
    }
    loadCached()

    const unsub = linkService.subscribeToLinks(user.uid, statusFilter, updatedLinks => {
      // Expired links are deleted immediately rather than left to the periodic background alarm
      const { visible, expired } = partitionExpired(updatedLinks)
      if (expired.length > 0) {
        linkService
          .bulkDelete(
            user.uid,
            expired.map(l => l.id)
          )
          .catch(err => console.error('Failed to auto-delete expired links:', err))
      }

      setLinksLoading(false)
      // Write count to storage so background can reliably update badge (storage.onChanged wakes SW)
      chrome.storage.local.set({ linkvault_badge_count: visible.length })

      const sig = linksSignature(visible)
      if (sig === lastSigRef.current) return
      lastSigRef.current = sig
      setLinks(visible)
      chrome.storage.local.set({ [key]: visible })
    })
    return () => {
      cancelled = true
      unsub()
    }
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
