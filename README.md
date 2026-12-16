# ChatGPT Editor Expander

A Chrome extension that widens ChatGPT's conversation area and lets the message box grow taller.

[Chrome Web Store](https://chromewebstore.google.com/detail/nabnpijabhbfhhjlfifakpoeknphmnlp) · [Privacy Policy](PRIVACY.md)

## Features

- Chat width from 50% to 100% of the available space (never narrower than ChatGPT's own width)
- Message box height up to 80% of the screen
- On/off switch, instant changes, settings synced through Chrome
- 26 languages, light and dark popup
- Manifest V3, only the `storage` permission

## How it works

ChatGPT uses generated class names that change with every release, which is what broke version 1.x.
Version 2 does not depend on class names: `content/content.js` finds the message box, learns the pixel
`max-width` of the columns around it, then marks every container with the same `max-width` and overrides
it with CSS (`content/content.css`).

## Development

1. Open `chrome://extensions`, turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.
3. After a change, press the reload button on the extension card and refresh ChatGPT.

Regenerate the icons and promo images with `python tools/make_icons.py` (needs Pillow).
Regenerate the 1280×800 store screenshots for all 26 languages with `.\tools\make_screenshots.ps1` (needs Chrome).

## Release

```powershell
python tools/cws.py bump          # 2.0.0 -> 2.0.1 (also: minor, major)
python tools/cws.py release       # zip + upload + submit for review
python tools/cws.py status        # review / publish state
```

`python tools/cws.py pack` only builds `dist/chatgpt-editor-expander-<version>.zip`.
Store texts are in `store/LISTING.md`.

### Publishing with the API (one-time setup)

1. In [Google Cloud Console](https://console.cloud.google.com/) create a project and enable **Chrome Web Store API**.
2. **OAuth consent screen:** External, fill in app name and emails, add your own Google account under **Test users**.
3. **Clients → Create client → Desktop app**, then **Download JSON** and save it as `client_secret.json`
   in the repo root (git-ignored).
4. Put the **Publisher ID** (the UUID in the Developer Dashboard URL) into `.cws.env` as `CWS_PUBLISHER_ID`
   (start from `.cws.env.example`).
5. Run `python tools/cws.py auth` and allow access in the browser. Client ID, secret and refresh token are
   written to `.cws.env`. While the OAuth app is in "Testing" mode Google expires the refresh token after
   7 days; run `auth` again when that happens.

The publisher account needs 2-step verification.

### Automatic releases from GitHub

Add the same four values as repository secrets (`CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`,
`CWS_PUBLISHER_ID`). Then bump the version, commit, and push a matching tag:

```powershell
git tag v2.0.1
git push origin v2.0.1
```

The `Publish to Chrome Web Store` workflow uploads the package and submits it for review.
