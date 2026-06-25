import { useEffect, useCallback } from 'react'
import { linkService } from '@/services/linkService'
import { useLinkVaultStore } from '@/storage/store'

export function useLinks() {
  const {
    user,
    links,
    isLinksLoading,
    linksError,
    statusFilter,
    setLinks,
    setLinksLoading,
    setLinksError,
    addLink,
    updateLink,
    removeLink,
  } = useLinkVaultStore()

  useEffect(() => {
    if (!user) return
    setLinksLoading(true)
    const unsub = linkService.subscribeToLinks(user.uid, statusFilter, updatedLinks => {
      setLinks(updatedLinks)
      setLinksLoading(false)
    })
    return unsub
  }, [user, statusFilter, setLinks, setLinksLoading])

  const saveLink = useCallback(
    async (data: Parameters<typeof linkService.createLink>[1]) => {
      if (!user) return
      const link = await linkService.createLink(user.uid, data)
      addLink(link)
      return link
    },
    [user, addLink]
  )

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
      await linkService.deleteLink(user.uid, id)
      removeLink(id)
    },
    [user, removeLink]
  )

  return { links, isLinksLoading, linksError, saveLink, editLink, deleteLink }
}
