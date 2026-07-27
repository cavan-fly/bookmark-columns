// When the toolbar icon is clicked, open the full-page view in a new tab.
// If one is already open, switch to it to avoid piling up duplicate tabs.
const PAGE_URL = chrome.runtime.getURL("popup/popup.html");

chrome.action.onClicked.addListener(async () => {
  const existing = await chrome.tabs.query({ url: PAGE_URL });
  if (existing.length > 0) {
    await chrome.tabs.update(existing[0].id, { active: true });
    await chrome.windows.update(existing[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: PAGE_URL });
  }
});
