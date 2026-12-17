import browser from 'webextension-polyfill'
import { onAuthStateChanged } from 'firebase/auth/web-extension'
import {
  ALARM_NAMES,
  CONTEXT_MENU_IDS,
  EXPIRE_CHECK_INTERVAL_MINUTES,
  ARCHIVE_CLEANUP_INTERVAL_MINUTES,
} from '@/constants'
import { expireLinksTask } from './tasks/expireLinksTask'
import { archiveCleanupTask } from './tasks/archiveCleanupTask'
import { setupContextMenus, type MenuTag } from './contextMenus'
import { getFirebaseAuth } from '@/firebase/config'
import { getFaviconUrl } from '@/utils'

const PENDING_KEY = 'linkvault_pending'
const TAGS_KEY = 'linkvault_tags'

type PendingSave = {
  url: string
  title: string
  favicon?: string
  tagId?: string | null
  savedAt: number
}

async function addToPending(url: string, title: string, favicon?: string, tagId?: string | null) {
  const res = await chrome.storage.local.get(PENDING_KEY)
  const list: PendingSave[] = res[PENDING_KEY] ?? []
  if (list.some(p => p.url === url)) return // dedup
  list.push({ url, title, favicon, tagId, savedAt: Date.now() })
  await chrome.storage.local.set({ [PENDING_KEY]: list })
}

async function loadTags(): Promise<MenuTag[]> {
  const res = await chrome.storage.local.get(TAGS_KEY)
  return res[TAGS_KEY] ?? []
}

// MV3: wait for async auth restore
function waitForAuth(): Promise<{ uid: string } | null> {
  const auth = getFirebaseAuth()
  if (auth.currentUser) return Promise.resolve(auth.currentUser)
  return new Promise(resolve => {
    const unsub = onAuthStateChanged(auth, user => {
      unsub()
      resolve(user)
    })
  })
}

// The UI lives in a side panel (Chrome/Edge sidePanel, Firefox sidebar_action), not a popup.
type FirefoxSidebar = { toggle?: () => Promise<void>; open?: () => Promise<void> }
const firefoxSidebar = (): FirefoxSidebar | undefined =>
  (globalThis as unknown as { browser?: { sidebarAction?: FirefoxSidebar } }).browser?.sidebarAction

if (chrome.sidePanel?.setPanelBehavior) {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {})
} else {
  // Firefox: no popup any more, so the toolbar button toggles the sidebar.
  // toggle() must run synchronously inside the click handler (user gesture).
  chrome.action.onClicked.addListener(() => {
    firefoxSidebar()
      ?.toggle?.()
      .catch(() => {})
  })
}

// Best effort: browsers only allow this during a user gesture, which an awaited auth check may have used up.
function openPanel(windowId?: number) {
  try {
    if (chrome.sidePanel?.open && windowId !== undefined) {
      chrome.sidePanel.open({ windowId }).catch(() => {})
    } else {
      firefoxSidebar()
        ?.open?.()
        .catch(() => {})
    }
  } catch (_e) {
    /* not allowed here */
  }
}

browser.runtime.onInstalled.addListener(async () => {
  const tags = await loadTags()
  setupContextMenus(tags)
  await browser.alarms.create(ALARM_NAMES.EXPIRE_CHECK, {
    periodInMinutes: EXPIRE_CHECK_INTERVAL_MINUTES,
  })
  await browser.alarms.create(ALARM_NAMES.ARCHIVE_CLEANUP, {
    periodInMinutes: ARCHIVE_CLEANUP_INTERVAL_MINUTES,
  })
})

browser.runtime.onStartup.addListener(async () => {
  const tags = await loadTags()
  setupContextMenus(tags)
  // Restore badge count from storage (survives SW sleep/reload)
  const res = await chrome.storage.local.get('linkvault_badge_count')
  const count: number = res.linkvault_badge_count ?? 0
  if (count > 0) setBadge(count > 50 ? '50+' : String(count), '#2563eb')
  await expireLinksTask()
  await archiveCleanupTask()
})

browser.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name === ALARM_NAMES.EXPIRE_CHECK) await expireLinksTask()
  else if (alarm.name === ALARM_NAMES.ARCHIVE_CLEANUP) await archiveCleanupTask()
})

browser.commands.onCommand.addListener(async command => {
  if (command === 'save-current-page') {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    if (tab?.url)
      await queueOrSave(tab.url, tab.title || tab.url, tab.favIconUrl, null, tab.windowId)
  }
})

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  const menuId = info.menuItemId as string

  // Extract tagId from menu item id (e.g. "linkvault-page-tag-abc123")
  let tagId: string | null = null
  if (menuId.startsWith(CONTEXT_MENU_IDS.PAGE_TAG_PREFIX)) {
    tagId = menuId.slice(CONTEXT_MENU_IDS.PAGE_TAG_PREFIX.length)
  } else if (menuId.startsWith(CONTEXT_MENU_IDS.LINK_TAG_PREFIX)) {
    tagId = menuId.slice(CONTEXT_MENU_IDS.LINK_TAG_PREFIX.length)
  }

  const isPageSave = menuId.startsWith('linkvault-page') || menuId === CONTEXT_MENU_IDS.SAVE_PAGE
  const isLinkSave = menuId.startsWith('linkvault-link') || menuId === CONTEXT_MENU_IDS.SAVE_LINK

  if (isPageSave && tab?.url) {
    await queueOrSave(tab.url, tab.title || tab.url, tab.favIconUrl, tagId, tab.windowId)
  } else if (isLinkSave && info.linkUrl) {
    await queueOrSave(info.linkUrl, info.linkUrl, undefined, tagId, tab?.windowId)
  }
})

async function queueOrSave(
  url: string,
  title: string,
  favicon?: string,
  tagId?: string | null,
  windowId?: number
) {
  // Check auth first (with short timeout to avoid hanging)
  const user = await Promise.race([
    waitForAuth(),
    new Promise<null>(r => setTimeout(() => r(null), 2000)),
  ]).catch(() => null)

  if (!user) {
    // Not logged in — save to pending and open the panel so user can sign in
    await addToPending(url, title, favicon || getFaviconUrl(url), tagId)
    openPanel(windowId)
    // Show a neutral badge indicator
    await setBadge('!', '#f97316')
    setTimeout(() => setBadge('', '#3b82f6'), 3000)
    return
  }

  // Logged in — queue and process
  await addToPending(url, title, favicon || getFaviconUrl(url), tagId)

  const res = await chrome.storage.local.get('linkvault_badge_count')
  const currentCount: number = res.linkvault_badge_count ?? 0
  const optimistic = currentCount + 1
  await setBadge('+1', '#16a34a')
  setTimeout(() => {
    chrome.storage.local.set({ linkvault_badge_count: optimistic })
  }, 2000)

  browser.runtime.sendMessage({ type: 'PROCESS_PENDING', userId: user.uid }).catch(() => {})
}

async function setBadge(text: string, color: string) {
  try {
    await chrome.action.setBadgeTextColor({ color: '#ffffff' })
    await chrome.action.setBadgeBackgroundColor({ color })
    await chrome.action.setBadgeText({ text })
  } catch (_e) {
    /* badge API may not be available */
  }
}

// Badge count via storage — reliable across SW sleep/wake cycles
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return
  if (changes.linkvault_badge_count || changes.linkvault_accent) {
    chrome.storage.local.get(['linkvault_badge_count', 'linkvault_accent'], res => {
      const count: number = res.linkvault_badge_count ?? 0
      const label = count === 0 ? '' : count > 50 ? '50+' : String(count)
      const color: string = res.linkvault_accent ?? '#3b82f6'
      setBadge(label, color)
    })
  }
  if (changes.linkvault_tags) {
    setupContextMenus(changes.linkvault_tags.newValue ?? [])
  }
})

browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_SYNC_STATUS') {
    sendResponse({ isSyncing: false })
  }

  // Animate save confirmation — popup is open so SW is awake
  if (message.type === 'ANIMATE_BADGE') {
    chrome.storage.local.get('linkvault_badge_count', res => {
      const count: number = res.linkvault_badge_count ?? 0
      setBadge('✓', '#16a34a').then(() => {
        setTimeout(() => {
          const label = count === 0 ? '' : count > 50 ? '50+' : String(count)
          setBadge(label, '#2563eb')
        }, 1800)
      })
    })
  }

  return true
})
