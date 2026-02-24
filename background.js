// ABOUTME: Background service worker for keyboard shortcut commands.
// ABOUTME: Handles opening the search page and reopening the last closed tab.

chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-search') {
    chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
  } else if (command === 'reopen-tab') {
    chrome.sessions.restore();
  }
});
