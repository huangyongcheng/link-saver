import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { useTags } from '@/hooks/useTags'
import { SettingsPage } from '@/pages/SettingsPage'
import { SignInPage } from '@/pages/SignInPage'

export function OptionsApp() {
  const { user, isAuthLoading, signIn } = useAuth()
  useSettings()
  useTags()

  if (isAuthLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>
  }

  if (!user) return <SignInPage onSignIn={signIn} />

  return <SettingsPage />
}