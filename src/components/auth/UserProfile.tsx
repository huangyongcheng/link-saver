import { useLinkVaultStore } from '@/storage/store'
import { Button } from '@/components/ui/Button'

export function UserProfile({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const { user, isSyncing, lastSync } = useLinkVaultStore()

  if (!user) return null

  const initials = user.displayName
    ? user.displayName
        .split(' ')
        .map(w => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : (user.email ?? 'U').slice(0, 2).toUpperCase()

  return (
    <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
      {user.photoURL ? (
        <img
          src={user.photoURL}
          alt={user.displayName || ''}
          className="h-7 w-7 rounded-full"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
          style={{ backgroundColor: 'var(--accent, #3b82f6)' }}
        >
          {initials}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-900 truncate dark:text-gray-100">
          {user.displayName || user.email}
        </p>
        <p className="text-[10px] text-gray-400 truncate">
          {isSyncing
            ? '⟳ Syncing...'
            : lastSync
              ? 'Synced ' + new Date(lastSync).toLocaleTimeString()
              : 'Ready'}
        </p>
      </div>
      <Button size="sm" variant="ghost" onClick={onOpenSettings} title="Settings">
        ⚙️
      </Button>
    </div>
  )
}
