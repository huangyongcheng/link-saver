import { useAuth } from '@/hooks/useAuth'
import { useTags } from '@/hooks/useTags'
import { useSettings } from '@/hooks/useSettings'
import { SignInPage } from '@/pages/SignInPage'
import { MainPage } from '@/pages/MainPage'
import { Skeleton } from '@/components/ui/Skeleton'

export function PopupApp() {
  const { user, isAuthLoading, signIn } = useAuth()
  useTags()
  useSettings()

  if (isAuthLoading) {
    return (
      <div className="w-popup min-h-popup p-4 space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  }

  if (!user) return <SignInPage onSignIn={signIn} />

  return <MainPage />
}
