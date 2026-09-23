import browser from 'webextension-polyfill'
import { CONTEXT_MENU_IDS } from '@/constants'

export type MenuTag = { id: string; name: string }

export async function setupContextMenus(tags: MenuTag[] = []): Promise<void> {
  await browser.contextMenus.removeAll()
  try {
    // --- Save Page ---
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.SAVE_PAGE,
      title: '⭐ Save This Page to LinkLater',
      contexts: ['page'],
    })
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.PAGE_NO_TAG,
      parentId: CONTEXT_MENU_IDS.SAVE_PAGE,
      title: 'No tag',
      contexts: ['page'],
    })
    tags.forEach(tag => {
      browser.contextMenus.create({
        id: CONTEXT_MENU_IDS.PAGE_TAG_PREFIX + tag.id,
        parentId: CONTEXT_MENU_IDS.SAVE_PAGE,
        title: tag.name,
        contexts: ['page'],
      })
    })

    // --- Save Link ---
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.SAVE_LINK,
      title: '⭐ Save Link to LinkLater',
      contexts: ['link'],
    })
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.LINK_NO_TAG,
      parentId: CONTEXT_MENU_IDS.SAVE_LINK,
      title: 'No tag',
      contexts: ['link'],
    })
    tags.forEach(tag => {
      browser.contextMenus.create({
        id: CONTEXT_MENU_IDS.LINK_TAG_PREFIX + tag.id,
        parentId: CONTEXT_MENU_IDS.SAVE_LINK,
        title: tag.name,
        contexts: ['link'],
      })
    })
  } catch (_e) {
    /* ignore duplicate id errors during rapid reloads */
  }
}
