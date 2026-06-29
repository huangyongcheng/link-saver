import { useEffect } from 'react'
import { settingsService } from '@/services/settingsService'
import { useLinkVaultStore } from '@/storage/store'
import type { UserSettings } from '@/types'

function applyTheme(theme: string) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', isDark)
}

export function useSettings() {
  const { user, settings, setSettings } = useLinkVaultStore()

  useEffect(() => {
    if (!user) return
    const unsub = settingsService.subscribeSettings(user.uid, s => {
      setSettings(s)
      applyTheme(s.theme ?? 'system')
      if (s.accentColor) chrome.storage.local.set({ linkvault_accent: s.accentColor })
      if (s.linkLayout) localStorage.setItem('ll_link_layout', s.linkLayout)
    })
    return unsub
  }, [user, setSettings])

  // Re-apply whenever theme changes (e.g. via Settings page toggle)
  useEffect(() => {
    applyTheme(settings.theme)
  }, [settings.theme])

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user) return
    setSettings(updates)
    await settingsService.saveSettings(user.uid, updates)
    if (updates.accentColor) chrome.storage.local.set({ linkvault_accent: updates.accentColor })
    if (updates.linkLayout) localStorage.setItem('ll_link_layout', updates.linkLayout)
  }

  return { settings, updateSettings }
}
