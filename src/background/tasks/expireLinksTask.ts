import { getFirebaseAuth } from '@/firebase/config'
import { linkService } from '@/services/linkService'

export async function expireLinksTask(): Promise<void> {
  const user = getFirebaseAuth().currentUser
  if (!user) return
  try {
    const expiredLinks = await linkService.getExpiredLinks(user.uid)
    if (expiredLinks.length === 0) return
    await Promise.all(
      expiredLinks.map(link =>
        linkService.updateLink(user.uid, link.id, { status: 'archived', updatedAt: Date.now() })
      )
    )
  } catch (err) {
    console.error('expireLinksTask failed:', err)
  }
}
