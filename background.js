// Background service worker for LeetCode Whisper Extension

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings on first install
    chrome.storage.sync.set({
      isEnabled: true,
      geminiApiKey: ''
    });
    
    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('popup.html')
    });
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Check if we're on a LeetCode problem page
  if (tab.url && tab.url.includes('leetcode.com/problems/')) {
    // Inject content script if not already present
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['geminiApiKey', 'isEnabled'], (result) => {
      sendResponse(result);
    });
    return true; // Will respond asynchronously
  }
  
  if (request.action === 'saveSettings') {
    chrome.storage.sync.set(request.settings, () => {
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (request.action === 'openOptionsPage') {
    chrome.runtime.openOptionsPage();
    sendResponse({ success: true });
  }
});

// Handle tab updates to inject content script on LeetCode pages
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && 
      tab.url && 
      tab.url.includes('leetcode.com/problems/')) {
    
    chrome.storage.sync.get(['isEnabled'], (result) => {
      if (result.isEnabled !== false) {
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content.js']
        }).catch(() => {
          // Ignore errors - script might already be injected
        });
      }
    });
  }
});

// Context menu for quick access
chrome.contextMenus.create({
  id: 'leetcode-whisper-hint',
  title: 'Get AI Hint',
  contexts: ['selection'],
  documentUrlPatterns: ['https://leetcode.com/problems/*']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'leetcode-whisper-hint') {
    chrome.tabs.sendMessage(tab.id, {
      action: 'getHintForSelection',
      selectedText: info.selectionText
    });
  }
});

// Handle extension updates
chrome.runtime.onUpdateAvailable.addListener((details) => {
  console.log('Extension update available:', details.version);
  // Auto-update after 5 seconds
  setTimeout(() => {
    chrome.runtime.reload();
  }, 5000);
});

// Error tracking and debugging
chrome.runtime.onStartup.addListener(() => {
  console.log('LeetCode Whisper extension started');
});

// Clean up storage periodically (remove old cached data if any)
chrome.alarms.create('cleanup', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanup') {
    // Clean up any temporary data older than 24 hours
    chrome.storage.local.get(null, (items) => {
      const now = Date.now();
      const dayInMs = 24 * 60 * 60 * 1000;
      
      Object.keys(items).forEach(key => {
        if (key.startsWith('temp_') && items[key].timestamp) {
          if (now - items[key].timestamp > dayInMs) {
            chrome.storage.local.remove(key);
          }
        }
      });
    });
  }
});