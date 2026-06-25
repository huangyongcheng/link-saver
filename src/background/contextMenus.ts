import browser from 'webextension-polyfill'
import { CONTEXT_MENU_IDS } from '@/constants'

export function setupContextMenus(): void {
  browser.contextMenus.removeAll().then(() => {
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.SAVE_PAGE,
      title: 'Save This Page to LinkVault',
      contexts: ['page'],
    })
    browser.contextMenus.create({
      id: CONTEXT_MENU_IDS.SAVE_LINK,
      title: 'Save Link to LinkVault',
      contexts: ['link'],
    })
  })
}
