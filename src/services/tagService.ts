import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { getFirebaseDb } from '@/firebase/config'
import { FIRESTORE_COLLECTIONS, DEFAULT_TAGS } from '@/constants'
import { generateId } from '@/utils'
import type { Tag } from '@/types'

function tagsCollection(userId: string) {
  return collection(
    getFirebaseDb(),
    FIRESTORE_COLLECTIONS.USERS,
    userId,
    FIRESTORE_COLLECTIONS.TAGS
  )
}

export const tagService = {
  async initializeDefaultTags(userId: string): Promise<void> {
    const snap = await getDocs(tagsCollection(userId))
    if (!snap.empty) return
    const db = getFirebaseDb()
    const now = Date.now()
    await Promise.all(
      DEFAULT_TAGS.map(t =>
        setDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.TAGS, t.id), {
          ...t,
          userId,
          createdAt: now,
          updatedAt: now,
        })
      )
    )
  },

  async createTag(userId: string, name: string, color: string, order = 0): Promise<Tag> {
    const now = Date.now()
    const tag: Tag = {
      id: generateId(),
      userId,
      name,
      color,
      order,
      createdAt: now,
      updatedAt: now,
    }
    const db = getFirebaseDb()
    await setDoc(
      doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.TAGS, tag.id),
      tag
    )
    return tag
  },

  async updateTag(
    userId: string,
    tagId: string,
    updates: Partial<Pick<Tag, 'name' | 'color'>>
  ): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.TAGS, tagId)
    await updateDoc(ref, { ...updates, updatedAt: Date.now() })
  },

  async updateTagsOrder(
    userId: string,
    tagOrders: Array<{ id: string; order: number }>
  ): Promise<void> {
    const db = getFirebaseDb()
    const batch = writeBatch(db)
    const now = Date.now()
    tagOrders.forEach(({ id, order }) => {
      const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.TAGS, id)
      batch.update(ref, { order, updatedAt: now })
    })
    await batch.commit()
  },

  async deleteTag(userId: string, tagId: string): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.TAGS, tagId)
    await deleteDoc(ref)
  },

  subscribeTags(userId: string, onUpdate: (tags: Tag[]) => void): Unsubscribe {
    return onSnapshot(tagsCollection(userId), snap => {
      onUpdate(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Tag))
    })
  },

  async getAllTags(userId: string): Promise<Tag[]> {
    const snap = await getDocs(tagsCollection(userId))
    return snap.docs.map(d => ({ ...d.data(), id: d.id }) as Tag)
  },
}
