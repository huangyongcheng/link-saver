import { useEffect } from 'react'
import { settingsService } from '@/services/settingsService'
import { useLinkVaultStore } from '@/storage/store'
import type { UserSettings } from '@/types'

export function useSettings() {
  const { user, settings, setSettings } = useLinkVaultStore()

  useEffect(() => {
    if (!user) return
    settingsService.getSettings(user.uid).then(setSettings).catch(console.error)
  }, [user, setSettings])

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user) return
    setSettings(updates)
    await settingsService.saveSettings(user.uid, updates)
  }

  return { settings, updateSettings }
}
