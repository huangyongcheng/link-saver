# Installation Guide

## Chrome / Edge

### From Store
Install from the Chrome Web Store or Microsoft Edge Add-ons (search "LinkVault").

### Developer Mode (local build)
1. `npm install && npm run build`
2. Open `chrome://extensions` (or `edge://extensions`)
3. Enable **Developer mode**
4. Click **Load unpacked** → select `dist/`

## Firefox

### From Store
Install from Firefox Add-ons (addons.mozilla.org, search "LinkVault").

### Developer Mode (local build)
1. `npm run build:firefox`
2. Open `about:debugging` → This Firefox
3. Click **Load Temporary Add-on...**
4. Select any file inside `dist-firefox/`

> Temporary add-ons are removed on browser restart. For persistent installs use the AMO store.

## First-Time Setup

1. Click the LinkVault toolbar icon
2. Click **Sign in with Google**
3. Authorize the requested permissions
4. Click **Read Later** to save your first link

## Keyboard Shortcuts

Customize at `chrome://extensions/shortcuts`:

| Action | Default |
|--------|---------|
| Save current page | Alt+Shift+S |
| Open popup | Alt+Shift+O |
| Focus search | Alt+Shift+F |
