// ABOUTME: Background service worker that listens for the keyboard shortcut command.
// ABOUTME: Opens the search page as a regular extension page so autofocus works.

chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-search') {
    chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
  }
});
