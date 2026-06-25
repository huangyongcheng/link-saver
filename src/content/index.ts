import browser from 'webextension-polyfill'

browser.runtime.onMessage.addListener((message: { type: string; data?: { url?: string; title?: string; favicon?: string } }) => {
  if (message.type === 'TRIGGER_SAVE' || message.type === 'SAVE_LINK') {
    const url = message.data?.url || window.location.href
    const title = message.data?.title || document.title
    const favicon = message.data?.favicon || getFaviconFromPage()

    browser.runtime.sendMessage({
      type: 'SAVE_LINK',
      data: { url, title, favicon },
    })
  }
  return true
})

function getFaviconFromPage(): string {
  const link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
  return link?.href || ''
}
