import { getFirebaseAuth } from '@/firebase/config'
import { linkService } from '@/services/linkService'
import { settingsService } from '@/services/settingsService'
import { ARCHIVE_RETENTION_OPTIONS } from '@/constants'

export async function archiveCleanupTask(): Promise<void> {
  const user = getFirebaseAuth().currentUser
  if (!user) return
  try {
    const settings = await settingsService.getSettings(user.uid)
    const retentionOption = ARCHIVE_RETENTION_OPTIONS.find(o => o.value === settings.archiveRetention)
    if (!retentionOption || retentionOption.ms === null) return
    const cutoff = Date.now() - retentionOption.ms
    const oldLinks = await linkService.getArchivedOlderThan(user.uid, cutoff)
    if (oldLinks.length === 0) return
    await linkService.bulkDelete(user.uid, oldLinks.map(l => l.id))
  } catch (err) {
    console.error('archiveCleanupTask failed:', err)
  }
}
