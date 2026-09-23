import { useEffect } from 'react'
import { tagService } from '@/services/tagService'
import { linkService } from '@/services/linkService'
import { useLinkVaultStore } from '@/storage/store'
import type { Tag } from '@/types'

export function useTags() {
  const { user, tags, links, setTags, updateTagInStore, removeTag, updateLink } =
    useLinkVaultStore()

  useEffect(() => {
    if (!user) return
    const unsub = tagService.subscribeTags(user.uid, updatedTags => {
      const sorted = [...updatedTags].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      setTags(sorted)
      const menuTags = sorted.map(t => ({ id: t.id, name: t.name }))
      chrome.storage.local.set({ linkvault_tags: menuTags })
      chrome.runtime.sendMessage({ type: 'TAGS_UPDATED', tags: menuTags }).catch(() => {})
    })
    return unsub
  }, [user, setTags])

  const createTag = async (name: string, color: string) => {
    if (!user) return
    const order = tags.length
    const tag = await tagService.createTag(user.uid, name, color, order)
    return tag
  }

  const renameTag = async (id: string, name: string) => {
    if (!user) return
    await tagService.updateTag(user.uid, id, { name })
    updateTagInStore(id, { name })
  }

  const recolorTag = async (id: string, color: string) => {
    if (!user) return
    await tagService.updateTag(user.uid, id, { color })
    updateTagInStore(id, { color })
  }

  const getLinkCount = (tagId: string) =>
    links.filter(l => l.tags.includes(tagId) && l.status === 'active').length

  const deleteTag = async (id: string) => {
    if (!user) return
    // Remove tag from all links in Firestore, then update store optimistically
    await linkService.removeTagFromAllLinks(user.uid, id)
    links.forEach(l => {
      if (l.tags.includes(id)) {
        updateLink(l.id, { tags: l.tags.filter(t => t !== id) })
      }
    })
    await tagService.deleteTag(user.uid, id)
    removeTag(id)
  }

  const reorderTags = async (newTags: Tag[]) => {
    if (!user) return
    // Optimistic update
    setTags(newTags)
    // Persist new order to Firestore
    const tagOrders = newTags.map((t, i) => ({ id: t.id, order: i }))
    await tagService.updateTagsOrder(user.uid, tagOrders)
  }

  return { tags, createTag, renameTag, recolorTag, deleteTag, reorderTags, getLinkCount }
}
