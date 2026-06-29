import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { useTags } from '@/hooks/useTags'
import { SettingsPage } from '@/pages/SettingsPage'

export function OptionsApp() {
  const { user, isAuthLoading } = useAuth()
  useSettings()
  useTags()

  if (isAuthLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-center px-6">
        <div>
          <div className="text-4xl mb-3">⭐</div>
          <h1 className="text-lg font-semibold text-gray-100 mb-1">LinkLater</h1>
          <p className="text-sm text-gray-400 mb-4">
            You've been signed out. Please sign in from the extension popup.
          </p>
          <button
            onClick={() => window.close()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Close this page
          </button>
        </div>
      </div>
    )
  }

  return <SettingsPage />
}
