// ABOUTME: Smart new tab search logic — searches open tabs, history, and bookmarks.
// ABOUTME: Uses Fuse.js for fuzzy matching and Chrome APIs for data sources.

(() => {
  const input = document.getElementById('search-input');
  const resultsContainer = document.getElementById('results');
  const topSitesContainer = document.getElementById('top-sites');
  const providersContainer = document.getElementById('search-providers');
  const prefixChip = document.getElementById('prefix-chip');
  const activeBadge = document.getElementById('active-provider-badge');

  let allResults = [];
  let selectedIndex = -1;
  let debounceTimer = null;
  let activeProvider = null; // when locked into a provider via Tab
  let suggestedProvider = null; // when prefix is detected but not yet confirmed

  // --- Search providers config ---
  // To add a new provider: add an entry here. Nothing else to change.

  const SEARCH_PROVIDERS = [
    { id: 'exa',      name: 'Exa',            prefixes: ['exa'],                    url: q => `https://exa.ai/search?q=${encodeURIComponent(q)}`,                  color: '#a78bfa' },
    { id: 'claude',   name: 'Claude',          prefixes: ['claude', 'cl'],           url: q => `https://claude.ai/new?q=${encodeURIComponent(q)}`,                  color: '#d4a574' },
    { id: 'chatgpt',  name: 'ChatGPT',         prefixes: ['gpt', 'chatgpt'],         url: q => `https://chatgpt.com/?q=${encodeURIComponent(q)}`,                   color: '#74aa9c' },
    { id: 'youtube',  name: 'YouTube',          prefixes: ['yt', 'youtube'],          url: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, color: '#ff0000' },
    { id: 'github',   name: 'GitHub',           prefixes: ['gh', 'github'],           url: q => `https://github.com/search?q=${encodeURIComponent(q)}`,              color: '#f0f6fc' },
    { id: 'google',   name: 'Google',           prefixes: ['g', 'go', 'google'],      url: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,           color: '#4285f4' },
    { id: 'x',        name: 'X',                prefixes: ['x', 'twitter'],           url: q => `https://x.com/search?q=${encodeURIComponent(q)}`,                   color: '#e7e9ea' },
    { id: 'reddit',   name: 'Reddit',           prefixes: ['r', 'reddit'],            url: q => `https://www.reddit.com/search/?q=${encodeURIComponent(q)}`,          color: '#ff4500' },
    { id: 'so',       name: 'Stack Overflow',   prefixes: ['so', 'stackoverflow'],    url: q => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}`,        color: '#f48024' },
    { id: 'wiki',     name: 'Wikipedia',         prefixes: ['w', 'wiki', 'wikipedia'], url: q => `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`, color: '#e6e6e6' },
    { id: 'npm',      name: 'npm',              prefixes: ['npm'],                    url: q => `https://www.npmjs.com/search?q=${encodeURIComponent(q)}`,            color: '#cb3837' },
  ];

  // Build a prefix lookup map: { 'yt': provider, 'youtube': provider, ... }
  const PREFIX_MAP = {};
  for (const p of SEARCH_PROVIDERS) {
    for (const prefix of p.prefixes) {
      PREFIX_MAP[prefix.toLowerCase()] = p;
    }
  }

  // Default fallback providers shown at bottom (the original 3 pills)
  const FALLBACK_PROVIDERS = SEARCH_PROVIDERS.filter(p => ['exa', 'claude', 'chatgpt'].includes(p.id));
  let selectedFallbackIdx = 0;
  let fallbackFocused = false;

  // --- Favicon helper ---

  function faviconUrl(pageUrl) {
    try {
      const u = new URL(pageUrl);
      return `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(u.origin)}&size=32`;
    } catch {
      return '';
    }
  }

  // --- Data fetching ---

  async function getOpenTabs() {
    const tabs = await chrome.tabs.query({});
    return tabs
      .filter(t => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('chrome-extension://'))
      .map(t => ({
        type: 'tab',
        title: t.title || '',
        url: t.url,
        tabId: t.id,
        windowId: t.windowId,
        favicon: t.favIconUrl || faviconUrl(t.url),
      }));
  }

  async function getHistory(query) {
    return new Promise(resolve => {
      chrome.history.search(
        { text: query, maxResults: 50, startTime: Date.now() - 90 * 24 * 60 * 60 * 1000 },
        items => {
          resolve(
            (items || []).map(h => ({
              type: 'history',
              title: h.title || h.url,
              url: h.url,
              visitCount: h.visitCount || 0,
              lastVisit: h.lastVisitTime || 0,
              favicon: faviconUrl(h.url),
            }))
          );
        }
      );
    });
  }

  async function getBookmarks(query) {
    return new Promise(resolve => {
      chrome.bookmarks.search(query, items => {
        resolve(
          (items || [])
            .filter(b => b.url)
            .map(b => ({
              type: 'bookmark',
              title: b.title || b.url,
              url: b.url,
              favicon: faviconUrl(b.url),
            }))
        );
      });
    });
  }

  async function getTopSites() {
    return new Promise(resolve => {
      chrome.topSites.get(sites => {
        resolve(
          (sites || []).map(s => ({
            type: 'topsite',
            title: s.title || s.url,
            url: s.url,
            favicon: faviconUrl(s.url),
          }))
        );
      });
    });
  }

  // --- Fuzzy search ---

  function fuseSearch(items, query) {
    const fuse = new Fuse(items, {
      keys: [
        { name: 'title', weight: 0.6 },
        { name: 'url', weight: 0.4 },
      ],
      threshold: 0.4,
      distance: 200,
      includeMatches: true,
      minMatchCharLength: 2,
    });
    return fuse.search(query);
  }

  // --- Highlight matches ---
  // Note on innerHTML usage below: All dynamic text is escaped via escapeHtml()
  // before DOM insertion. Only <mark> tags are intentionally added for match
  // highlighting. Data sources are Chrome APIs (trusted browser data). This is safe.

  function highlightText(text, matches, key) {
    if (!matches) return escapeHtml(text);
    const relevantMatches = matches.filter(m => m.key === key);
    if (relevantMatches.length === 0) return escapeHtml(text);
    const indices = relevantMatches.flatMap(m => m.indices);
    const merged = mergeIndices(indices);
    let result = '';
    let last = 0;
    for (const [start, end] of merged) {
      result += escapeHtml(text.slice(last, start));
      result += '<mark>' + escapeHtml(text.slice(start, end + 1)) + '</mark>';
      last = end + 1;
    }
    result += escapeHtml(text.slice(last));
    return result;
  }

  function mergeIndices(indices) {
    if (indices.length === 0) return [];
    const sorted = [...indices].sort((a, b) => a[0] - b[0]);
    const merged = [sorted[0]];
    for (let i = 1; i < sorted.length; i++) {
      const last = merged[merged.length - 1];
      if (sorted[i][0] <= last[1] + 1) {
        last[1] = Math.max(last[1], sorted[i][1]);
      } else {
        merged.push(sorted[i]);
      }
    }
    return merged;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --- DOM creation ---

  function createResultElement(item, idx) {
    const div = document.createElement('div');
    div.className = 'result-item';
    div.dataset.index = idx;
    div.setAttribute('role', 'option');

    const img = document.createElement('img');
    img.className = 'result-favicon';
    img.src = item.favicon;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = function() { this.style.display = 'none'; };
    div.appendChild(img);

    const info = document.createElement('div');
    info.className = 'result-info';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'result-title';
    // Safe: highlightText escapes all text, only adds <mark> tags
    titleDiv.innerHTML = item._titleHtml; // eslint-disable-line no-unsanitized/property
    const urlDiv = document.createElement('div');
    urlDiv.className = 'result-url';
    urlDiv.innerHTML = item._urlHtml; // eslint-disable-line no-unsanitized/property
    info.appendChild(titleDiv);
    info.appendChild(urlDiv);
    div.appendChild(info);

    const badge = document.createElement('span');
    const badgeClass = item.type === 'topsite' ? 'badge-topsite' : `badge-${item.type}`;
    badge.className = `result-badge ${badgeClass}`;
    badge.textContent = item.type === 'tab' ? 'Tab' : item.type === 'history' ? 'History' : item.type === 'bookmark' ? 'Bookmark' : 'Top Site';
    div.appendChild(badge);

    const shortcut = document.createElement('span');
    shortcut.className = 'result-shortcut';
    shortcut.textContent = item.type === 'tab' ? 'Switch' : 'Open';
    div.appendChild(shortcut);

    return div;
  }

  // --- Prefix detection ---

  function detectPrefix(text) {
    const trimmed = text.trimStart().toLowerCase();
    for (const [prefix, provider] of Object.entries(PREFIX_MAP)) {
      if (trimmed === prefix || trimmed.startsWith(prefix + ' ')) {
        const query = trimmed.slice(prefix.length).trim();
        return { provider, prefix, query };
      }
    }
    return null;
  }

  function showPrefixChip(provider) {
    if (suggestedProvider === provider) return;
    suggestedProvider = provider;
    prefixChip.textContent = '';

    const label = document.createElement('span');
    label.textContent = provider.name;
    label.style.color = provider.color;
    prefixChip.appendChild(label);

    const hint = document.createElement('kbd');
    hint.className = 'chip-kbd';
    hint.textContent = 'Tab';
    prefixChip.appendChild(hint);

    prefixChip.classList.remove('hidden');
  }

  function hidePrefixChip() {
    suggestedProvider = null;
    prefixChip.classList.add('hidden');
  }

  function enterProviderMode(provider) {
    activeProvider = provider;
    activeBadge.textContent = provider.name;
    activeBadge.style.color = provider.color;
    activeBadge.style.borderColor = provider.color;
    activeBadge.classList.remove('hidden');
    const detection = detectPrefix(input.value);
    input.value = detection ? detection.query : '';
    hidePrefixChip();
    providersContainer.classList.add('hidden');
    performSearch(input.value);
    input.placeholder = `Search ${provider.name}...`;
  }

  function exitProviderMode() {
    activeProvider = null;
    activeBadge.classList.add('hidden');
    input.placeholder = 'Search tabs, history, bookmarks...';
  }

  // --- Render ---

  function renderResults(groups, query) {
    allResults = [];
    resultsContainer.textContent = '';
    let hasContent = false;

    for (const group of groups) {
      if (group.items.length === 0) continue;
      hasContent = true;
      const header = document.createElement('div');
      header.className = 'result-group-header';
      header.textContent = group.label;
      resultsContainer.appendChild(header);

      for (const item of group.items) {
        const idx = allResults.length;
        item._titleHtml = highlightText(item.title, item._matches, 'title');
        item._urlHtml = highlightText(cleanUrl(item.url), item._matches, 'url');
        allResults.push(item);
        resultsContainer.appendChild(createResultElement(item, idx));
      }
    }

    resultsContainer.classList.toggle('hidden', !hasContent);
    if (!activeProvider) {
      providersContainer.classList.toggle('hidden', !query);
    }
    selectedIndex = allResults.length > 0 ? 0 : -1;
    updateSelection();
  }

  function cleanUrl(url) {
    try {
      const u = new URL(url);
      return (u.host + u.pathname + u.search).replace(/\/$/, '');
    } catch {
      return url;
    }
  }

  function updateSelection() {
    const items = resultsContainer.querySelectorAll('.result-item');
    items.forEach((el, i) => {
      el.classList.toggle('selected', i === selectedIndex);
    });
    const selected = items[selectedIndex];
    if (selected) selected.scrollIntoView({ block: 'nearest' });
  }

  // --- Actions ---

  function activateResult(item) {
    if (!item) return;
    if (item.type === 'tab') {
      chrome.tabs.update(item.tabId, { active: true });
      chrome.windows.update(item.windowId, { focused: true });
      chrome.tabs.getCurrent(currentTab => {
        if (currentTab) chrome.tabs.remove(currentTab.id);
      });
    } else {
      window.location.href = item.url;
    }
  }

  function searchWithProvider(query, provider) {
    if (provider && query) {
      window.location.href = provider.url(query);
    }
  }

  function updateFallbackSelection() {
    const pills = providersContainer.querySelectorAll('.provider-pill');
    pills.forEach((pill, i) => {
      const isSelected = fallbackFocused && i === selectedFallbackIdx;
      pill.classList.toggle('selected', isSelected);
      const hint = pill.querySelector('.provider-hint');
      if (hint) hint.textContent = isSelected ? 'Enter' : 'Tab';
    });
  }

  // --- Search orchestration ---

  async function performSearch(query) {
    if (!query || query.trim().length === 0) {
      resultsContainer.textContent = '';
      resultsContainer.classList.add('hidden');
      providersContainer.classList.add('hidden');
      topSitesContainer.style.display = activeProvider ? 'none' : '';
      allResults = [];
      selectedIndex = -1;
      fallbackFocused = false;
      selectedFallbackIdx = 0;
      // Don't hide prefix chip here — it's managed by the input handler
      hideBookmarkBar();
      if (!activeProvider) updateFallbackSelection();
      return;
    }

    topSitesContainer.style.display = 'none';
    const trimmed = query.trim();

    const [tabs, historyItems, bookmarkItems] = await Promise.all([
      getOpenTabs(),
      getHistory(trimmed),
      getBookmarks(trimmed),
    ]);

    const tabResults = fuseSearch(tabs, trimmed).slice(0, 5).map(r => ({
      ...r.item, _matches: r.matches, _score: r.score,
    }));
    const historyResults = fuseSearch(historyItems, trimmed).slice(0, 8).map(r => ({
      ...r.item, _matches: r.matches, _score: r.score,
    }));
    const bookmarkResults = fuseSearch(bookmarkItems, trimmed).slice(0, 5).map(r => ({
      ...r.item, _matches: r.matches, _score: r.score,
    }));

    const tabUrls = new Set(tabResults.map(t => t.url.replace(/\/$/, '').toLowerCase()));
    const dedupedHistory = historyResults.filter(h => !tabUrls.has(h.url.replace(/\/$/, '').toLowerCase()));
    const allUrls = new Set([...tabUrls, ...dedupedHistory.map(h => h.url.replace(/\/$/, '').toLowerCase())]);
    const dedupedBookmarks = bookmarkResults.filter(b => !allUrls.has(b.url.replace(/\/$/, '').toLowerCase()));

    renderResults([
      { label: 'Open Tabs', items: tabResults },
      { label: 'History', items: dedupedHistory },
      { label: 'Bookmarks', items: dedupedBookmarks },
    ], trimmed);
  }

  // --- Top sites ---

  async function showTopSites() {
    const sites = await getTopSites();
    topSitesContainer.textContent = '';
    for (const s of sites.slice(0, 8)) {
      const a = document.createElement('a');
      a.className = 'top-site';
      a.href = s.url;
      a.title = s.title;
      const iconWrap = document.createElement('div');
      iconWrap.className = 'top-site-icon';
      const img = document.createElement('img');
      img.src = s.favicon;
      img.alt = '';
      const firstChar = (s.title || '').charAt(0).toUpperCase() || '?';
      img.onerror = function() { this.parentElement.textContent = firstChar; };
      iconWrap.appendChild(img);
      a.appendChild(iconWrap);
      const label = document.createElement('span');
      label.className = 'top-site-label';
      label.textContent = s.title || cleanUrl(s.url);
      a.appendChild(label);
      topSitesContainer.appendChild(a);
    }
  }

  // --- Bookmarks bar ---

  let bookmarkBarItems = [];

  async function getBookmarkBar() {
    return new Promise(resolve => {
      chrome.bookmarks.getTree(tree => {
        const root = tree[0];
        const bar = root.children.find(c =>
          c.title === 'Bookmarks Bar' || c.title === 'Bookmarks bar' || c.id === '1'
        );
        resolve(bar && bar.children
          ? bar.children.filter(b => b.url).map(b => ({
              title: b.title || b.url, url: b.url, favicon: faviconUrl(b.url),
            }))
          : []
        );
      });
    });
  }

  function renderBookmarkBar() {
    let container = document.getElementById('bookmark-bar');
    if (!container) {
      container = document.createElement('div');
      container.id = 'bookmark-bar';
      container.className = 'hidden';
      providersContainer.after(container);
    }
    container.textContent = '';
    const header = document.createElement('div');
    header.className = 'bookmark-bar-header';
    header.textContent = 'Bookmarks Bar';
    container.appendChild(header);
    const grid = document.createElement('div');
    grid.className = 'bookmark-bar-grid';
    for (const b of bookmarkBarItems) {
      const link = document.createElement('a');
      link.className = 'bookmark-bar-item';
      link.href = b.url;
      link.tabIndex = 0;
      const img = document.createElement('img');
      img.className = 'bookmark-bar-favicon';
      img.src = b.favicon;
      img.alt = '';
      const firstChar = (b.title || '?').charAt(0).toUpperCase();
      img.onerror = function() { this.replaceWith(document.createTextNode(firstChar)); };
      link.appendChild(img);
      const label = document.createElement('span');
      label.className = 'bookmark-bar-label';
      label.textContent = b.title;
      link.appendChild(label);
      grid.appendChild(link);
    }
    container.appendChild(grid);
  }

  function showBookmarkBar() {
    const el = document.getElementById('bookmark-bar');
    if (el) el.classList.remove('hidden');
  }

  function hideBookmarkBar() {
    const el = document.getElementById('bookmark-bar');
    if (el) el.classList.add('hidden');
  }

  // --- Render fallback provider pills ---

  function renderFallbackPills() {
    providersContainer.textContent = '';
    for (const p of FALLBACK_PROVIDERS) {
      const btn = document.createElement('button');
      btn.className = 'provider-pill';
      btn.dataset.provider = p.id;
      btn.tabIndex = 0;
      const label = document.createElement('span');
      label.className = 'provider-label';
      label.textContent = p.name;
      label.style.color = p.color;
      btn.appendChild(label);
      const hint = document.createElement('kbd');
      hint.className = 'provider-hint';
      hint.textContent = 'Tab';
      btn.appendChild(hint);
      btn.addEventListener('click', () => {
        if (input.value.trim()) searchWithProvider(input.value.trim(), p);
      });
      providersContainer.appendChild(btn);
    }
  }

  // --- Event listeners ---

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    fallbackFocused = false;
    selectedFallbackIdx = 0;
    updateFallbackSelection();
    hideBookmarkBar();

    if (!activeProvider) {
      const detection = detectPrefix(input.value);
      if (detection) {
        showPrefixChip(detection.provider);
      } else {
        hidePrefixChip();
      }
    }

    debounceTimer = setTimeout(() => {
      if (activeProvider) {
        performSearch(input.value);
      } else {
        const detection = detectPrefix(input.value);
        if (detection && detection.query) {
          // Prefix + query: search for just the query part
          performSearch(detection.query);
        } else if (detection && !detection.query) {
          // Just the prefix typed, no query yet: clear results but keep chip
          resultsContainer.textContent = '';
          resultsContainer.classList.add('hidden');
          providersContainer.classList.add('hidden');
          topSitesContainer.style.display = 'none';
          allResults = [];
          selectedIndex = -1;
        } else {
          performSearch(input.value);
        }
      }
    }, 80);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();

      if (suggestedProvider && !activeProvider) {
        enterProviderMode(suggestedProvider);
        return;
      }

      if (activeProvider) return;

      if (input.value.trim()) {
        if (!fallbackFocused) {
          fallbackFocused = true;
          selectedIndex = -1;
          updateSelection();
          selectedFallbackIdx = 0;
          updateFallbackSelection();
          showBookmarkBar();
          return;
        }
        selectedFallbackIdx = (selectedFallbackIdx + 1) % FALLBACK_PROVIDERS.length;
        updateFallbackSelection();
        return;
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (fallbackFocused) return;
        if (allResults.length > 0) {
          selectedIndex = (selectedIndex + 1) % allResults.length;
          updateSelection();
        }
        break;

      case 'ArrowUp':
        e.preventDefault();
        if (fallbackFocused) return;
        if (allResults.length > 0) {
          selectedIndex = (selectedIndex - 1 + allResults.length) % allResults.length;
          updateSelection();
        }
        break;

      case 'Enter':
        e.preventDefault();
        if (activeProvider && input.value.trim()) {
          searchWithProvider(input.value.trim(), activeProvider);
        } else if (fallbackFocused && input.value.trim()) {
          searchWithProvider(input.value.trim(), FALLBACK_PROVIDERS[selectedFallbackIdx]);
        } else if (selectedIndex >= 0 && allResults[selectedIndex]) {
          activateResult(allResults[selectedIndex]);
        } else if (input.value.trim()) {
          searchWithProvider(input.value.trim(), SEARCH_PROVIDERS[0]);
        }
        break;

      case 'Escape':
        if (activeProvider) {
          exitProviderMode();
          input.value = '';
          performSearch('');
        } else if (fallbackFocused) {
          fallbackFocused = false;
          selectedFallbackIdx = 0;
          updateFallbackSelection();
          hideBookmarkBar();
          selectedIndex = allResults.length > 0 ? 0 : -1;
          updateSelection();
        } else if (input.value) {
          input.value = '';
          performSearch('');
        }
        break;

      case 'Backspace':
        if (activeProvider && input.value === '') {
          exitProviderMode();
          performSearch('');
        }
        break;
    }
  });

  resultsContainer.addEventListener('click', e => {
    const item = e.target.closest('.result-item');
    if (item) activateResult(allResults[parseInt(item.dataset.index, 10)]);
  });

  resultsContainer.addEventListener('mousemove', e => {
    const item = e.target.closest('.result-item');
    if (item) {
      const idx = parseInt(item.dataset.index, 10);
      if (idx !== selectedIndex) { selectedIndex = idx; updateSelection(); }
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('a, button, .result-item, .provider-pill, .bookmark-bar-item, input')) {
      input.focus();
    }
  });

  document.addEventListener('keydown', e => {
    if (document.activeElement === input) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length !== 1) return;
    input.focus();
  });

  // --- Init ---

  input.focus();
  showTopSites();
  renderFallbackPills();
  getBookmarkBar().then(items => { bookmarkBarItems = items; renderBookmarkBar(); });
})();
