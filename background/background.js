// 点工具栏图标时，在新标签页打开整页视图。
// 如果已经开着一个，就切过去，避免开一堆重复标签。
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
