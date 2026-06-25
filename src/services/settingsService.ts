import { doc, getDoc, setDoc } from 'firebase/firestore'
import { getFirebaseDb } from '@/firebase/config'
import { FIRESTORE_COLLECTIONS, DEFAULT_SETTINGS } from '@/constants'
import type { UserSettings } from '@/types'

export const settingsService = {
  async getSettings(userId: string): Promise<UserSettings> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.SETTINGS, 'preferences')
    const snap = await getDoc(ref)
    if (!snap.exists()) return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<UserSettings>) }
  },

  async saveSettings(userId: string, settings: Partial<UserSettings>): Promise<void> {
    const db = getFirebaseDb()
    const ref = doc(db, FIRESTORE_COLLECTIONS.USERS, userId, FIRESTORE_COLLECTIONS.SETTINGS, 'preferences')
    await setDoc(ref, settings, { merge: true })
  },
}
