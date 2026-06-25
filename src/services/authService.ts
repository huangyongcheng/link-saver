import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { getFirebaseAuth } from '@/firebase/config'
import type { UserProfile } from '@/types'

const provider = new GoogleAuthProvider()

export const authService = {
  async signInWithGoogle(): Promise<UserProfile> {
    const auth = getFirebaseAuth()
    const result = await signInWithPopup(auth, provider)
    return mapUserToProfile(result.user)
  },

  async signOut(): Promise<void> {
    const auth = getFirebaseAuth()
    await signOut(auth)
  },

  onAuthStateChanged(callback: (profile: UserProfile | null) => void): () => void {
    const auth = getFirebaseAuth()
    return onAuthStateChanged(auth, user => {
      callback(user ? mapUserToProfile(user) : null)
    })
  },

  getCurrentUser(): UserProfile | null {
    const auth = getFirebaseAuth()
    return auth.currentUser ? mapUserToProfile(auth.currentUser) : null
  },
}

function mapUserToProfile(user: User): UserProfile {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  }
}
