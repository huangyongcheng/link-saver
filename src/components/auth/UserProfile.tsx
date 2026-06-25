import { authService } from '@/services/authService'
import { useLinkVaultStore } from '@/storage/store'
import { Button } from '@/components/ui/Button'

export function UserProfile() {
  const { user, isSyncing, lastSync } = useLinkVaultStore()

  if (!user) return null

  return (
    <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
      {user.photoURL && (
        <img src={user.photoURL} alt={user.displayName || ''} className="h-7 w-7 rounded-full" referrerPolicy="no-referrer" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-900 truncate dark:text-gray-100">{user.displayName}</p>
        <p className="text-[10px] text-gray-400 truncate">
          {isSyncing ? '⟳ Syncing...' : lastSync ? 'Synced ' + new Date(lastSync).toLocaleTimeString() : 'Not synced'}
        </p>
      </div>
      <Button size="sm" variant="ghost" onClick={authService.signOut}>Sign out</Button>
    </div>
  )
}