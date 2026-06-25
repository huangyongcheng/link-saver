# Firebase Setup Guide

## 1. Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click "Add project" → name it `linkvault`
3. Click "Create project"

## 2. Enable Authentication

1. Firebase Console → Authentication → Sign-in method
2. Enable **Google** provider
3. Set a support email → Save

## 3. Enable Firestore

1. Firestore Database → Create database
2. Select **Production mode**
3. Choose a region → Enable

## 4. Deploy Security Rules

```bash
npm install -g firebase-tools
firebase login
firebase init firestore
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## 5. Configure OAuth for Extensions

In Firebase Console → Authentication → Settings → Authorized domains, add:

- Chrome: `chrome-extension://YOUR_EXTENSION_ID`
- Firefox: `moz-extension://YOUR_ADDON_ID`

Get the extension ID from `chrome://extensions` after loading unpacked.

## 6. Get Firebase Config

1. Project settings → Your apps → Add Web app (`</>`)
2. Copy the config values into your `.env` file

## Firestore Schema

```
users/{userId}/
  links/{linkId}
    id: string
    userId: string
    title: string
    url: string
    favicon?: string
    tags: string[]         // array of tag IDs
    isFavorite: boolean
    isPinned: boolean
    status: 'active' | 'archived' | 'expired'
    createdAt: number      // Unix ms
    updatedAt: number      // Unix ms
    expirationType: string
    expiresAt?: number     // Unix ms

  tags/{tagId}
    id: string
    userId: string
    name: string
    color: string          // hex color
    createdAt: number
    updatedAt: number

  settings/preferences
    theme: 'light' | 'dark' | 'system'
    defaultExpiration: string
    archiveRetention: string
    autoSync: boolean
    notifyOnSave: boolean
    notifyOnSync: boolean
    notifyExpiringSoon: boolean
    customShortcuts: object
```

## Conflict Resolution

LinkVault uses **Last Write Wins** via `updatedAt`. The document with the highest `updatedAt` timestamp always wins during sync.
