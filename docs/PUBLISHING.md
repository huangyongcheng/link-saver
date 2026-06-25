# Publishing Guide

## Chrome Web Store

**Requirements:** Google Developer account ($5 one-time fee)

```bash
npm run build:chrome
cd dist && zip -r ../linkvault-chrome.zip .
```

1. Go to https://chrome.google.com/webstore/devconsole
2. New Item → upload `linkvault-chrome.zip`
3. Fill in: name, description, category (Productivity)
4. Upload screenshots (1280×800 or 640×400)
5. Copy extension ID → add to Firebase authorized domains: `chrome-extension://EXTENSION_ID`
6. Submit for review (1–3 business days)

---

## Microsoft Edge Add-ons

**Requirements:** Microsoft Partner Center account (free)

The Chrome build is MV3-compatible with Edge:

```bash
npm run build:chrome
cd dist && zip -r ../linkvault-edge.zip .
```

1. Go to https://partner.microsoft.com/dashboard/microsoftedge/overview
2. New extension → upload zip, fill metadata
3. Submit for review (1–7 business days)

---

## Firefox Add-ons (AMO)

**Requirements:** Mozilla account (free)

```bash
npm run build:firefox
cd dist-firefox && zip -r ../linkvault-firefox.zip .
```

1. Go to https://addons.mozilla.org/developers/
2. Submit New Add-on → upload zip
3. Get addon ID → add to Firebase: `moz-extension://ADDON_ID`
4. Submit for review (days to weeks)

---

## Release Checklist

- [ ] Version bumped in `package.json`
- [ ] `manifest.json` and `manifest.firefox.json` versions updated
- [ ] Tests pass: `npm test`
- [ ] Both builds succeed: `npm run build && npm run build:firefox`
- [ ] Firebase rules deployed
- [ ] Screenshots updated if UI changed
- [ ] `git tag v1.x.x && git push --tags`
- [ ] GitHub Release created (CI attaches zips automatically)
