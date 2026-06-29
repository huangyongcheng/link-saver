import { useEffect } from 'react'
import { authService } from '@/services/authService'
import { useLinkVaultStore } from '@/storage/store'

export function useAuth() {
  const { user, isAuthLoading, setUser, setAuthLoading } = useLinkVaultStore()

  useEffect(() => {
    const unsub = authService.onAuthStateChanged(profile => {
      setUser(profile)
      setAuthLoading(false)
      if (!profile) {
        chrome.storage.local.set({ linkvault_badge_count: 0 })
      }
    })
    return unsub
  }, [setUser, setAuthLoading])

  return {
    user,
    isAuthLoading,
    signOut: authService.signOut,
  }
}
