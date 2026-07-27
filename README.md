# Bookmark Columns

**English** | [简体中文](README.zh-CN.md)

A Chrome extension: click the toolbar icon to open a full-page view that lays out a bookmark folder in **multiple columns that wrap automatically by screen height** — no more a single long list running off the bottom of the screen.

> Why not restyle the native bookmark-bar dropdown? Chrome exposes no API for extensions to modify the browser's native UI, so no extension can change that dropdown. This extension replaces it with its own full-page view instead.

## Features

- 📚 Pick any bookmark folder; its contents auto-flow into multiple columns filling the whole page
- 🔍 Instant filter box at the top
- 📁 Click a subfolder to drill in, "↑ Up" to go back
- 🖱️ Click a bookmark to open it in a new tab; `Ctrl`/middle-click to open in the background
- 💾 Remembers the last folder you selected
- 🔒 Runs entirely locally — collects and uploads nothing

## Installation (load unpacked)

This extension is not on the Chrome Web Store. Install it via "Load unpacked":

1. Download this project (green **Code → Download ZIP**, or `git clone`) and unzip it to a **folder you won't delete**
2. Open Chrome and go to `chrome://extensions/`
3. Turn on **Developer mode** (top-right toggle)
4. Click **Load unpacked** (top-left)
5. Select the `bookmark-columns` folder (it must contain `manifest.json`)
6. Click the puzzle icon 🧩 next to the address bar and **pin** 📌 "Bookmark Columns" to the toolbar

> Edge works the same way: `edge://extensions/` → Developer mode → Load unpacked.

## Usage

Click the toolbar icon → a full-page tab opens → pick a folder from the dropdown at the top.

## Permissions

| Permission | Purpose |
|---|---|
| `bookmarks` | Read your bookmarks to display them (read-only) |
| `tabs` | Open a new tab when you click a bookmark |
| `favicon` | Show each bookmark's website icon |
| `storage` | Remember the last folder you selected |

All data stays in your local browser. The extension makes no network uploads.

## FAQ

**Q: Chrome warns "Disable developer mode extensions"?**
A: That's Chrome's routine notice for non-store extensions. Click "Cancel" — it doesn't affect functionality.

**Q: It still opens as a tiny popup?**
A: Go to `chrome://extensions/`, find this extension and click **Reload ⟳** to make sure the latest version is loaded.

## License

MIT License — use and modify freely.
