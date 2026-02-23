// ABOUTME: Smart new tab search logic — searches open tabs, history, and bookmarks.
// ABOUTME: Uses Fuse.js for fuzzy matching and Chrome APIs for data sources.

(() => {
  const input = document.getElementById('search-input');
  const resultsContainer = document.getElementById('results');
  const topSitesContainer = document.getElementById('top-sites');

  let allResults = [];
  let selectedIndex = -1;
  let debounceTimer = null;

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
  // Note: All dynamic text is escaped via escapeHtml() before DOM insertion.
  // Only <mark> tags are intentionally unescaped for match highlighting.
  // Data sources are Chrome APIs (tabs, history, bookmarks) — trusted browser data.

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

  // --- DOM creation helpers (safe, no innerHTML for untrusted content) ---

  function createResultElement(item, idx) {
    const div = document.createElement('div');
    div.className = 'result-item' + (item.type === 'search' ? ' search-fallback' : '');
    div.dataset.index = idx;
    div.setAttribute('role', 'option');

    if (item.type === 'search') {
      // Search fallback item
      const iconDiv = document.createElement('div');
      iconDiv.className = 'search-fallback-icon';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '18');
      svg.setAttribute('height', '18');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', '11');
      circle.setAttribute('cy', '11');
      circle.setAttribute('r', '8');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M21 21l-4.35-4.35');
      svg.appendChild(circle);
      svg.appendChild(path);
      iconDiv.appendChild(svg);
      div.appendChild(iconDiv);

      const info = document.createElement('div');
      info.className = 'result-info';
      const title = document.createElement('div');
      title.className = 'result-title';
      title.textContent = `Search for "${item.query}"`;
      const url = document.createElement('div');
      url.className = 'result-url';
      url.textContent = 'Use default search engine';
      info.appendChild(title);
      info.appendChild(url);
      div.appendChild(info);
      return div;
    }

    // Favicon
    const img = document.createElement('img');
    img.className = 'result-favicon';
    img.src = item.favicon;
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = function() { this.style.display = 'none'; };
    div.appendChild(img);

    // Info
    const info = document.createElement('div');
    info.className = 'result-info';

    const titleDiv = document.createElement('div');
    titleDiv.className = 'result-title';
    // highlightText returns escaped HTML with only <mark> tags unescaped — safe
    titleDiv.innerHTML = item._titleHtml;

    const urlDiv = document.createElement('div');
    urlDiv.className = 'result-url';
    urlDiv.innerHTML = item._urlHtml;

    info.appendChild(titleDiv);
    info.appendChild(urlDiv);
    div.appendChild(info);

    // Badge
    const badge = document.createElement('span');
    const badgeClass = item.type === 'topsite' ? 'badge-topsite' : `badge-${item.type}`;
    badge.className = `result-badge ${badgeClass}`;
    badge.textContent = item.type === 'tab' ? 'Tab' : item.type === 'history' ? 'History' : item.type === 'bookmark' ? 'Bookmark' : 'Top Site';
    div.appendChild(badge);

    // Shortcut hint
    const shortcut = document.createElement('span');
    shortcut.className = 'result-shortcut';
    shortcut.textContent = item.type === 'tab' ? 'Switch' : 'Open';
    div.appendChild(shortcut);

    return div;
  }

  // --- Render ---

  function renderResults(groups, query) {
    allResults = [];
    // Clear previous results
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
        // Pre-compute highlighted HTML (all text is escaped, only <mark> tags added)
        item._titleHtml = highlightText(item.title, item._matches, 'title');
        item._urlHtml = highlightText(cleanUrl(item.url), item._matches, 'url');
        allResults.push(item);
        resultsContainer.appendChild(createResultElement(item, idx));
      }
    }

    // Search fallback
    if (query) {
      hasContent = true;
      const searchItem = { type: 'search', query };
      const idx = allResults.length;
      allResults.push(searchItem);
      resultsContainer.appendChild(createResultElement(searchItem, idx));
    }

    resultsContainer.classList.toggle('hidden', !hasContent);

    // Default select first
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
    if (selected) {
      selected.scrollIntoView({ block: 'nearest' });
    }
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
    } else if (item.type === 'search') {
      window.location.href = 'https://www.google.com/search?q=' + encodeURIComponent(item.query);
    } else {
      window.location.href = item.url;
    }
  }

  // --- Search orchestration ---

  async function performSearch(query) {
    if (!query || query.trim().length === 0) {
      resultsContainer.textContent = '';
      resultsContainer.classList.add('hidden');
      topSitesContainer.style.display = '';
      allResults = [];
      selectedIndex = -1;
      return;
    }

    topSitesContainer.style.display = 'none';
    const trimmed = query.trim();

    const [tabs, historyItems, bookmarkItems] = await Promise.all([
      getOpenTabs(),
      getHistory(trimmed),
      getBookmarks(trimmed),
    ]);

    // Fuzzy search open tabs
    const tabResults = fuseSearch(tabs, trimmed).slice(0, 5).map(r => ({
      ...r.item,
      _matches: r.matches,
      _score: r.score,
    }));

    // Fuzzy search history
    const historyResults = fuseSearch(historyItems, trimmed).slice(0, 8).map(r => ({
      ...r.item,
      _matches: r.matches,
      _score: r.score,
    }));

    // Fuzzy search bookmarks
    const bookmarkResults = fuseSearch(bookmarkItems, trimmed).slice(0, 5).map(r => ({
      ...r.item,
      _matches: r.matches,
      _score: r.score,
    }));

    // Dedup: tabs win over history/bookmarks
    const tabUrls = new Set(tabResults.map(t => t.url.replace(/\/$/, '').toLowerCase()));
    const dedupedHistory = historyResults.filter(h => !tabUrls.has(h.url.replace(/\/$/, '').toLowerCase()));
    const allUrls = new Set([...tabUrls, ...dedupedHistory.map(h => h.url.replace(/\/$/, '').toLowerCase())]);
    const dedupedBookmarks = bookmarkResults.filter(b => !allUrls.has(b.url.replace(/\/$/, '').toLowerCase()));

    const groups = [
      { label: 'Open Tabs', items: tabResults },
      { label: 'History', items: dedupedHistory },
      { label: 'Bookmarks', items: dedupedBookmarks },
    ];

    renderResults(groups, trimmed);
  }

  // --- Top sites display ---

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

  // --- Event listeners ---

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => performSearch(input.value), 80);
  });

  input.addEventListener('keydown', e => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (allResults.length > 0) {
          selectedIndex = (selectedIndex + 1) % allResults.length;
          updateSelection();
        }
        break;

      case 'ArrowUp':
        e.preventDefault();
        if (allResults.length > 0) {
          selectedIndex = (selectedIndex - 1 + allResults.length) % allResults.length;
          updateSelection();
        }
        break;

      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && allResults[selectedIndex]) {
          activateResult(allResults[selectedIndex]);
        } else if (input.value.trim()) {
          activateResult({ type: 'search', query: input.value.trim() });
        }
        break;

      case 'Escape':
        if (input.value) {
          input.value = '';
          performSearch('');
        }
        break;
    }
  });

  resultsContainer.addEventListener('click', e => {
    const item = e.target.closest('.result-item');
    if (item) {
      const idx = parseInt(item.dataset.index, 10);
      activateResult(allResults[idx]);
    }
  });

  resultsContainer.addEventListener('mousemove', e => {
    const item = e.target.closest('.result-item');
    if (item) {
      const idx = parseInt(item.dataset.index, 10);
      if (idx !== selectedIndex) {
        selectedIndex = idx;
        updateSelection();
      }
    }
  });

  // --- Init ---

  input.focus();
  showTopSites();
})();
