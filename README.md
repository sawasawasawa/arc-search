# Arc Search

A Chrome/Brave extension that replaces the new tab page with a smart, keyboard-first command bar. Search across open tabs, browsing history, and bookmarks — all from one place.

**Built because Brave's omnibox can't find my pull requests.**

<!-- TODO: Add a GIF demo here -->
<!-- ![Arc Search Demo](demo.gif) -->

## Why?

I switched from Arc to Brave and missed the `Cmd+T` command bar. Arc's search overlay found anything — open tabs, history, bookmarks — with fuzzy matching. Brave's omnibox doesn't. Typing "pools" used to surface my GitHub pull request pages. Now it doesn't.

So I built this.

## How it works

**Type anything** and get instant results from:

1. **Open Tabs** — fuzzy-matched. Selecting a tab *switches* to it instead of opening a duplicate.
2. **Browsing History** — last 90 days, ranked by relevance.
3. **Bookmarks** — searched in parallel with history.

**If nothing matches**, press Enter to search with your preferred provider.

## Search Providers

Type a prefix and press Tab to lock into a provider:

| Prefix | Provider | Example |
|--------|----------|---------|
| `yt` | YouTube | `yt react hooks` |
| `gh` | GitHub | `gh rust axum` |
| `gpt` | ChatGPT | `gpt explain monads` |
| `cl` | Claude | `cl review this code` |
| `g` / `go` | Google | `go best restaurants nearby` |
| `r` | Reddit | `r mechanical keyboards` |
| `x` | X / Twitter | `x javascript drama` |
| `so` | Stack Overflow | `so async await error` |
| `w` | Wikipedia | `w turing machine` |
| `npm` | npm | `npm date formatting` |
| `exa` | Exa (AI search) | `exa latest AI papers` |

When no prefix is used, fallback providers (Exa, Claude, ChatGPT) appear as pills below results. Press **Tab** to cycle between them.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Arrow keys | Navigate results |
| Enter | Open selected result / search |
| Tab | Activate prefix provider / cycle fallback providers |
| Escape | Clear input / exit provider mode |
| Backspace (empty) | Exit provider mode |
| `Cmd+Shift+Z` | Reopen last closed tab |

### Extension Shortcuts

Chrome/Brave forces focus to the omnibox on new tabs — extensions can't override this ([known limitation since 2013](https://bugs.chromium.org/p/chromium/issues/detail?id=243102)).

**Workaround:** The extension registers keyboard shortcuts. Configure them at:

```
chrome://extensions/shortcuts
```

| Command | Default | What it does |
|---------|---------|--------------|
| Open Arc Search | `Alt+Space` | Opens search with proper input focus |
| Reopen last closed tab | `Cmd+Shift+Z` | Restores the most recently closed tab |

## Features

- **Fuzzy search** — handles typos and partial matches (powered by Fuse.js)
- **Tab switching** — doesn't open duplicates, switches to the existing tab
- **Prefix routing** — `yt`, `gh`, `gpt`, etc. for direct platform search
- **Click/type anywhere** — click empty space or start typing to focus the input
- **Top sites grid** — shown when the input is empty
- **Bookmarks bar** — shown when cycling through search providers
- **Dark, minimal aesthetic** — Arc-inspired design

## Install

1. Clone this repo:
   ```
   git clone https://github.com/sawasawasawa/arc-search.git
   ```
2. Open `chrome://extensions/` (or `brave://extensions/`)
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `arc-search` folder
6. (Optional) Set keyboard shortcuts at `chrome://extensions/shortcuts`

## Permissions

| Permission | Why |
|------------|-----|
| `tabs` | Search and switch between open tabs |
| `history` | Search browsing history |
| `bookmarks` | Search bookmarks |
| `topSites` | Show most visited sites |
| `favicon` | Display site icons |
| `sessions` | Reopen recently closed tabs |

## Built with

- Vanilla JS — no build step, no framework, no dependencies (except Fuse.js)
- [Fuse.js](https://www.fusejs.io/) for fuzzy search
- Chrome Extension Manifest V3

## License

MIT
