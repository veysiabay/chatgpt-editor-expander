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
3. **Credentials → Create credentials → OAuth client ID → Web application**, with authorized redirect URI
   `https://developers.google.com/oauthplayground`.
4. Open the [OAuth Playground](https://developers.google.com/oauthplayground), click the gear icon, tick
   **Use your own OAuth credentials** and enter the client ID and secret. Authorize the scope
   `https://www.googleapis.com/auth/chromewebstore` with the account that owns the extension, then
   **Exchange authorization code for tokens** and copy the refresh token.
5. Copy the **Publisher ID** from the Developer Dashboard (Account / Publisher settings).
6. Copy `.cws.env.example` to `.cws.env` and fill in the four values. `.cws.env` is git-ignored.

The publisher account needs 2-step verification.

### Automatic releases from GitHub

Add the same four values as repository secrets (`CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`,
`CWS_PUBLISHER_ID`). Then bump the version, commit, and push a matching tag:

```powershell
git tag v2.0.1
git push origin v2.0.1
```

The `Publish to Chrome Web Store` workflow uploads the package and submits it for review.
