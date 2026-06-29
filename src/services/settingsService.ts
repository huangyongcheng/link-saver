import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore'
import { getFirebaseDb } from '@/firebase/config'
import { FIRESTORE_COLLECTIONS, DEFAULT_SETTINGS } from '@/constants'
import type { UserSettings } from '@/types'

export const settingsService = {
  async getSettings(userId: string): Promise<UserSettings> {
    const db = getFirebaseDb()
    const ref = doc(
      db,
      FIRESTORE_COLLECTIONS.USERS,
      userId,
      FIRESTORE_COLLECTIONS.SETTINGS,
      'preferences'
    )
    const snap = await getDoc(ref)
    return { ...DEFAULT_SETTINGS, ...(snap.exists() ? (snap.data() as Partial<UserSettings>) : {}) }
  },

  subscribeSettings(userId: string, onUpdate: (settings: UserSettings) => void): () => void {
    const db = getFirebaseDb()
    const ref = doc(
      db,
      FIRESTORE_COLLECTIONS.USERS,
      userId,
      FIRESTORE_COLLECTIONS.SETTINGS,
      'preferences'
    )
    const unsub = onSnapshot(ref, snap => {
      const data = snap.exists() ? (snap.data() as Partial<UserSettings>) : {}
      onUpdate({ ...DEFAULT_SETTINGS, ...data })
    })
    return unsub
  },

  async saveSettings(userId: string, settings: Partial<UserSettings>): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(
      db,
      FIRESTORE_COLLECTIONS.USERS,
      userId,
      FIRESTORE_COLLECTIONS.SETTINGS,
      'preferences'
    )
    await setDoc(ref, settings, { merge: true })
  },
}
