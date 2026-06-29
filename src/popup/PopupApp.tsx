import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useTags } from '@/hooks/useTags'
import { useSettings } from '@/hooks/useSettings'
import { useLinkVaultStore } from '@/storage/store'
import { SignInPage } from '@/pages/SignInPage'
import { MainPage } from '@/pages/MainPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { PopupSkeleton } from '@/components/ui/Skeleton'

export function PopupApp() {
  const { user, isAuthLoading } = useAuth()
  const { settings } = useLinkVaultStore()
  const [showSettings, setShowSettings] = useState(false)
  useTags()
  useSettings()

  const accent = settings.accentColor ?? '#3b82f6'

  if (isAuthLoading) {
    return <PopupSkeleton layout={settings.linkLayout ?? 'default'} />
  }

  if (!user) return <SignInPage onSuccess={() => {}} />

  return (
    <div
      className="relative w-popup h-popup overflow-hidden"
      style={{ '--accent': accent } as React.CSSProperties}
    >
      {/* Main */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-in-out"
        style={{ transform: showSettings ? 'translateX(-100%)' : 'translateX(0)' }}
      >
        <MainPage onOpenSettings={() => setShowSettings(true)} />
      </div>

      {/* Settings panel — slides in from right */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-in-out bg-white dark:bg-gray-950 overflow-y-auto"
        style={{ transform: showSettings ? 'translateX(0)' : 'translateX(100%)' }}
      >
        {/* Back button */}
        <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-3">
          <button
            onClick={() => setShowSettings(false)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 ml-1">
            Settings
          </span>
        </div>
        {showSettings && <SettingsPage />}
      </div>
    </div>
  )
}
