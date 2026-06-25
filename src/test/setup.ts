import '@testing-library/jest-dom'
import { vi } from 'vitest'

vi.mock('webextension-polyfill', () => ({
  default: {
    runtime: {
      onInstalled: { addListener: vi.fn() },
      onStartup: { addListener: vi.fn() },
      onMessage: { addListener: vi.fn() },
      sendMessage: vi.fn(),
    },
    alarms: { create: vi.fn(), onAlarm: { addListener: vi.fn() } },
    tabs: { query: vi.fn(), sendMessage: vi.fn() },
    contextMenus: {
      create: vi.fn(),
      removeAll: vi.fn().mockResolvedValue(undefined),
      onClicked: { addListener: vi.fn() },
    },
    commands: { onCommand: { addListener: vi.fn() } },
    storage: { local: { get: vi.fn(), set: vi.fn() } },
  },
}))

vi.mock('@/firebase/config', () => ({
  getFirebaseApp: vi.fn(),
  getFirebaseAuth: vi.fn(() => ({ currentUser: null })),
  getFirebaseDb: vi.fn(),
}))

Object.defineProperty(globalThis.crypto, 'randomUUID', {
  value: () => 'test-uuid-' + Math.random().toString(36).slice(2),
})
