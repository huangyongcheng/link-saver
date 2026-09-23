import { describe, it, expect, vi } from 'vitest'
import { authService } from '@/services/authService'

vi.mock('firebase/auth/web-extension', () => ({
  GoogleAuthProvider: vi.fn(() => ({})),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
}))

vi.mock('@/firebase/config', () => ({
  getFirebaseAuth: vi.fn(() => ({
    currentUser: {
      uid: 'test-uid',
      email: 'test@example.com',
      displayName: 'Test User',
      photoURL: 'https://photo.url',
    },
  })),
}))

describe('authService', () => {
  it('getCurrentUser returns mapped profile', () => {
    const profile = authService.getCurrentUser()
    expect(profile).toEqual({
      uid: 'test-uid',
      email: 'test@example.com',
      displayName: 'Test User',
      photoURL: 'https://photo.url',
    })
  })
})
