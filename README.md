# Arc Search

A Chrome/Brave extension that replaces the new tab page with a smart, Arc-like search bar. Search across your open tabs, browsing history, and bookmarks — all from one place.

## Why?

I switched from Arc to Brave and missed the Cmd+T command bar. Brave's omnibox doesn't surface history well — typing "pools" used to find my GitHub pull request pages, now it doesn't. So I built this.

## What it does

**Type anything and get instant results from:**

1. **Open Tabs** — fuzzy-matched, and selecting one *switches* to it instead of opening a duplicate
2. **Browsing History** — last 90 days, ranked by relevance
3. **Bookmarks** — searched in parallel with history

**If nothing matches**, press Enter to search with one of three providers:
- **Exa** (AI-powered search) — default
- **Claude** — send your query to Claude
- **ChatGPT** — send your query to ChatGPT

Press **Tab** to cycle between providers.

## Features

- Fuzzy search (handles typos and partial matches)
- Keyboard-first navigation (Arrow keys, Enter, Tab, Escape)
- Click anywhere on the page to focus the search input
- Start typing from anywhere — keystrokes redirect to the input
- Top sites grid when the input is empty
- Bookmarks bar shown when cycling through search providers
- Reopen last closed tab shortcut (`Cmd+Shift+Z` by default)
- Dark, minimal aesthetic

## Install

1. Clone this repo:
   ```
   git clone https://github.com/mesawka/arc-search.git
   ```
2. Open `chrome://extensions/` (or `brave://extensions/`)
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `arc-search` folder

## Keyboard shortcut

Chrome/Brave forces focus to the omnibox on new tabs — extensions can't override this (it's a [known limitation since 2013](https://bugs.chromium.org/p/chromium/issues/detail?id=243102)).

**Workaround:** The extension registers a keyboard shortcut that opens the search page with proper focus.

1. Go to `chrome://extensions/shortcuts` (or `brave://extensions/shortcuts`)
2. Find **Arc Search — Open Arc Search**
3. Set your preferred shortcut (e.g., `Alt+Space`)

The extension also registers a **Reopen last closed tab** shortcut (default: `Cmd+Shift+Z` on Mac, `Ctrl+Shift+Z` elsewhere). Remap it in the same shortcuts page.

## Permissions

- `tabs` — search and switch between open tabs
- `history` — search browsing history
- `bookmarks` — search bookmarks
- `topSites` — show most visited sites
- `favicon` — display site icons
- `sessions` — reopen recently closed tabs

## Built with

- Vanilla JS (no build step, no framework)
- [Fuse.js](https://www.fusejs.io/) for fuzzy search
- Chrome Extension Manifest V3

## License

MIT
