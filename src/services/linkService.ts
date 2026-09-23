import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getCountFromServer,
  query,
  where,
  limit,
  onSnapshot,
  writeBatch,
  arrayRemove,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import { getFirebaseDb } from '@/firebase/config'
import { FIRESTORE_COLLECTIONS } from '@/constants'
import { generateId, sanitizeText, sanitizeUrl } from '@/utils'
import type { SavedLink, LinkStatus, AddTagBulkPayload, ChangeExpirationBulkPayload } from '@/types'

function linksCollection(userId: string) {
  return collection(
    getFirebaseDb(),
    FIRESTORE_COLLECTIONS.USERS,
    userId,
    FIRESTORE_COLLECTIONS.LINKS
  )
}

function mapDoc(snap: QueryDocumentSnapshot): SavedLink {
  const data = snap.data()
  return { ...data, id: snap.id } as SavedLink
}

export const linkService = {
  async createLink(
    userId: string,
    data: Omit<SavedLink, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<SavedLink> {
    const now = Date.now()
    const link: SavedLink = {
      ...data,
      id: generateId(),
      userId,
      title: sanitizeText(data.title),
      url: sanitizeUrl(data.url),
      createdAt: now,
      updatedAt: now,
    }
    const docRef = doc(linksCollection(userId), link.id)
    await setDoc(docRef, link)
    return link
  },

  async updateLink(userId: string, linkId: string, updates: Partial<SavedLink>): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, linkId)
    await updateDoc(ref, { ...updates, updatedAt: Date.now() })
  },

  async deleteLink(userId: string, linkId: string): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, linkId)
    await deleteDoc(ref)
  },

  async bulkDelete(userId: string, linkIds: string[]): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    linkIds.forEach(id => {
      const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, id)
      batch.delete(ref)
    })
    await batch.commit()
  },

  async bulkArchive(userId: string, linkIds: string[]): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    const now = Date.now()
    linkIds.forEach(id => {
      const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, id)
      batch.update(ref, { status: 'archived', updatedAt: now })
    })
    await batch.commit()
  },

  async bulkAddTags(userId: string, payload: AddTagBulkPayload): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    const now = Date.now()
    payload.linkIds.forEach(id => {
      const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, id)
      batch.update(ref, {
        tags: payload.tagIds,
        updatedAt: now,
      })
    })
    await batch.commit()
  },

  async bulkChangeExpiration(userId: string, payload: ChangeExpirationBulkPayload): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    const now = Date.now()
    payload.linkIds.forEach(id => {
      const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.LINKS, id)
      batch.update(ref, {
        expirationType: payload.expirationType,
        expiresAt: payload.expiresAt ?? null,
        updatedAt: now,
      })
    })
    await batch.commit()
  },

  async removeTagFromAllLinks(userId: string, tagId: string): Promise<number> {
    const db = getFirebaseDb()
    const q = query(linksCollection(userId), where('tags', 'array-contains', tagId))
    const snap = await getDocs(q)
    if (snap.empty) return 0
    const batch = writeBatch(db)
    const now = Date.now()
    snap.docs.forEach(d => {
      batch.update(d.ref, { tags: arrayRemove(tagId), updatedAt: now })
    })
    await batch.commit()
    return snap.docs.length
  },

  async checkDuplicate(userId: string, url: string): Promise<SavedLink | null> {
    const q = query(
      linksCollection(userId),
      where('url', '==', url),
      where('status', '==', 'active'),
      limit(1)
    )
    const snap = await getDocs(q)
    if (snap.empty) return null
    return mapDoc(snap.docs[0])
  },

  async getExpiredLinks(userId: string): Promise<SavedLink[]> {
    const now = Date.now()
    const q = query(
      linksCollection(userId),
      where('status', '==', 'active'),
      where('expiresAt', '<=', now)
    )
    const snap = await getDocs(q)
    return snap.docs.map(mapDoc)
  },

  async getArchivedOlderThan(userId: string, cutoff: number): Promise<SavedLink[]> {
    const q = query(
      linksCollection(userId),
      where('status', '==', 'archived'),
      where('updatedAt', '<=', cutoff)
    )
    const snap = await getDocs(q)
    return snap.docs.map(mapDoc)
  },

  subscribeToLinks(
    userId: string,
    status: LinkStatus,
    onUpdate: (links: SavedLink[]) => void
  ): Unsubscribe {
    let unsubscribe: Unsubscribe
    let retryTimeout: ReturnType<typeof setTimeout>

    const subscribe = () => {
      const q = query(linksCollection(userId), where('status', '==', status))
      unsubscribe = onSnapshot(
        q,
        snap => {
          onUpdate(snap.docs.map(mapDoc))
        },
        error => {
          const isBloomFilter =
            error.message?.includes('BloomFilter') || error.name === 'BloomFilterError'
          if (isBloomFilter) {
            unsubscribe?.()
            retryTimeout = setTimeout(subscribe, 1000)
          }
        }
      )
    }

    subscribe()
    return () => {
      clearTimeout(retryTimeout)
      unsubscribe?.()
    }
  },

  async getAllLinks(userId: string): Promise<SavedLink[]> {
    const snap = await getDocs(linksCollection(userId))
    return snap.docs.map(mapDoc)
  },

  async countActiveLinks(userId: string): Promise<number> {
    const q = query(linksCollection(userId), where('status', '==', 'active'))
    const snap = await getCountFromServer(q)
    return snap.data().count
  },
}
