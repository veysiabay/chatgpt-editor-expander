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
Regenerate the 1280×800 store screenshots (English and Turkish) with `.\tools\make_screenshots.ps1` (needs Chrome).

## Release

```powershell
.\tools\pack.ps1
```

Upload the resulting `dist/chatgpt-editor-expander-<version>.zip` in the Chrome Web Store Developer Dashboard.
Store texts are in `store/LISTING.md`.
