import browser from 'webextension-polyfill'
import { ALARM_NAMES, CONTEXT_MENU_IDS, EXPIRE_CHECK_INTERVAL_MINUTES, ARCHIVE_CLEANUP_INTERVAL_MINUTES } from '@/constants'
import { expireLinksTask } from './tasks/expireLinksTask'
import { archiveCleanupTask } from './tasks/archiveCleanupTask'
import { setupContextMenus } from './contextMenus'

browser.runtime.onInstalled.addListener(async () => {
  setupContextMenus()
  await browser.alarms.create(ALARM_NAMES.EXPIRE_CHECK, {
    periodInMinutes: EXPIRE_CHECK_INTERVAL_MINUTES,
  })
  await browser.alarms.create(ALARM_NAMES.ARCHIVE_CLEANUP, {
    periodInMinutes: ARCHIVE_CLEANUP_INTERVAL_MINUTES,
  })
})

browser.runtime.onStartup.addListener(async () => {
  await expireLinksTask()
  await archiveCleanupTask()
})

browser.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name === ALARM_NAMES.EXPIRE_CHECK) {
    await expireLinksTask()
  } else if (alarm.name === ALARM_NAMES.ARCHIVE_CLEANUP) {
    await archiveCleanupTask()
  }
})

browser.commands.onCommand.addListener(async command => {
  if (command === 'save-current-page') {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    if (tab?.id) {
      browser.tabs.sendMessage(tab.id, { type: 'TRIGGER_SAVE' })
    }
  }
})

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === CONTEXT_MENU_IDS.SAVE_PAGE && tab) {
    browser.tabs.sendMessage(tab.id!, {
      type: 'SAVE_LINK',
      data: { url: tab.url, title: tab.title, favicon: tab.favIconUrl },
    })
  } else if (info.menuItemId === CONTEXT_MENU_IDS.SAVE_LINK && info.linkUrl) {
    browser.tabs.sendMessage(tab!.id!, {
      type: 'SAVE_LINK',
      data: { url: info.linkUrl, title: info.linkUrl },
    })
  }
})

browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_SYNC_STATUS') {
    sendResponse({ isSyncing: false })
  }
  return true
})
