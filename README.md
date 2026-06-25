# LinkVault

> Save now. Read later. Stay organized.

A production-ready cross-browser extension to save, organize, and manage links across Chrome, Edge, and Firefox.

## Features

- **Save Current Page** — one-click Read Later button
- **Context Menu** — right-click any page or link to save
- **Tag System** — built-in and custom color-coded tags
- **Favorites & Pins** — mark important links; pinned links always appear on top
- **Expiration System** — auto-archive after 1 day / 3 days / 1 week / 1 month / custom date
- **Archive** — soft-delete with configurable retention (7/30/90 days or forever)
- **Duplicate Detection** — prevents accidental duplicate saves
- **Real-time Fuzzy Search** — search by title, URL, or tag
- **Six Sort Modes** — newest, oldest, expiring soon, favorites first, pinned first, alphabetical
- **Bulk Actions** — select multiple links to delete/archive/add tags
- **Keyboard Shortcuts** — fully configurable via browser API
- **Google Sign-In** — Firebase Authentication
- **Cloud Sync** — Firestore sync across all devices (Last Write Wins)
- **Export / Import** — JSON and CSV with merge or replace modes
- **Dark / Light / System Theme**
- **Reading Dashboard** — stats overview
- **10,000+ links** — virtualized list and debounced search

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI | React 18 + TypeScript + TailwindCSS |
| State | Zustand |
| Build | Vite 5 + Manifest V3 |
| Auth | Firebase Authentication (Google) |
| Database | Cloud Firestore |
| Testing | Vitest + React Testing Library |
| Linting | ESLint + Prettier + Husky + lint-staged |

## Quick Start

**Prerequisites:** Node.js 20+ and a Firebase project.

```bash
git clone https://github.com/your-org/linkvault
cd linkvault
npm install
cp .env.example .env
# Fill in your Firebase credentials in .env
```

**Development:**

```bash
npm run dev              # Watch mode
npm run build            # Chrome/Edge → dist/
npm run build:firefox    # Firefox → dist-firefox/
```

**Load in browser:**

Chrome / Edge:
1. Open `chrome://extensions`
2. Enable Developer Mode
3. Click "Load unpacked" → select `dist/`

Firefox:
1. Open `about:debugging` → This Firefox
2. Click "Load Temporary Add-on"
3. Select any file inside `dist-firefox/`

**Tests:**

```bash
npm test                 # Run tests
npm run test:coverage    # Coverage report (target: 80%)
```

## Project Structure

```
src/
├── background/      Service worker, context menus, alarms
├── content/         Content script
├── popup/           Popup app entry
├── options/         Options page entry
├── pages/           SignIn, Main, Settings
├── components/
│   ├── auth/        UserProfile
│   ├── links/       LinkCard, SearchBar, TagFilter, BulkActionBar, etc.
│   └── ui/          Button, Input, Modal, Badge, Skeleton, EmptyState
├── hooks/           useAuth, useLinks, useTags, useSettings, useFilteredLinks
├── services/        authService, linkService, tagService, settingsService
├── firebase/        Firebase initialization
├── storage/         Zustand store
├── types/           TypeScript interfaces
├── constants/       App-wide constants
├── utils/           Pure utility functions
└── shared/          Global CSS
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Alt+Shift+S | Save current page |
| Alt+Shift+O | Open popup |
| Alt+Shift+F | Focus search |
| Ctrl+A | Select all |
| Delete | Delete selected |

Configure at `chrome://extensions/shortcuts`.

## Environment Variables

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

See [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) for full setup instructions.
See [docs/PUBLISHING.md](docs/PUBLISHING.md) for store publishing guides.
See [docs/INSTALLATION.md](docs/INSTALLATION.md) for end-user install instructions.

## CI/CD

GitHub Actions workflows:
- **CI** (`.github/workflows/ci.yml`): type-check, lint, format, test, build both targets on every push
- **Release** (`.github/workflows/release.yml`): builds, zips, and attaches artifacts to GitHub Releases on version tags

## License

MIT
