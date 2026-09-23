import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User,
} from 'firebase/auth/web-extension'
import { getFirebaseAuth } from '@/firebase/config'
import type { UserProfile } from '@/types'

export const authService = {
  async signIn(email: string, password: string): Promise<UserProfile> {
    const auth = getFirebaseAuth()
    const result = await signInWithEmailAndPassword(auth, email, password)
    return mapUserToProfile(result.user)
  },

  async signUp(email: string, password: string): Promise<UserProfile> {
    const auth = getFirebaseAuth()
    const result = await createUserWithEmailAndPassword(auth, email, password)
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

  async resetPassword(email: string): Promise<void> {
    const auth = getFirebaseAuth()
    await sendPasswordResetEmail(auth, email)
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
