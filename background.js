// SmartScan background service worker: right-click quick action.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'smartscan-copy-upc',
    title: 'SmartScan: copy product UPC',
    contexts: ['page', 'selection', 'link']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'smartscan-copy-upc' || !tab) return;
  try {
    const p = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PRODUCT' });
    if (p && p.upc) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (upc) => navigator.clipboard.writeText(upc),
        args: [p.upc]
      });
    }
  } catch (e) { /* no-op */ }
});
