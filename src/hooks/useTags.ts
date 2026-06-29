import { useEffect } from 'react'
import { tagService } from '@/services/tagService'
import { useLinkVaultStore } from '@/storage/store'

export function useTags() {
  const { user, tags, setTags, updateTagInStore, removeTag } = useLinkVaultStore()

  useEffect(() => {
    if (!user) return
    const unsub = tagService.subscribeTags(user.uid, updatedTags => {
      setTags(updatedTags)
      // Sync to storage so background can build tag submenus
      const menuTags = updatedTags.map(t => ({ id: t.id, name: t.name }))
      chrome.storage.local.set({ linkvault_tags: menuTags })
      chrome.runtime.sendMessage({ type: 'TAGS_UPDATED', tags: menuTags }).catch(() => {})
    })
    return unsub
  }, [user, setTags])

  const createTag = async (name: string, color: string) => {
    if (!user) return
    const tag = await tagService.createTag(user.uid, name, color)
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

  const deleteTag = async (id: string) => {
    if (!user) return
    await tagService.deleteTag(user.uid, id)
    removeTag(id)
  }

  return { tags, createTag, renameTag, recolorTag, deleteTag }
}
