// background.js
function initializeDefaults() {
  console.log('XERO BANK AC SORTER: Background running');

  browser.storage.local.get('sortStatementsDropdown').then(result => {
    if (result.sortStatementsDropdown === undefined) {
      browser.storage.local.set({ sortStatementsDropdown: true });
      console.log('XERO BANK AC SORTER: Default set to TRUE');
    }
  });
}

// Run on load
initializeDefaults();
console.log('XERO BANK AC SORTER: Background 0');

// Also run on install/update
browser.runtime.onInstalled.addListener(initializeDefaults);

// Handle bulk remove & redo processing
let processingQueue = [];
let currentTabId = null;
let isProcessing = false;

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startBulkRemoveRedo') {
    processingQueue = [...message.urls];
    isProcessing = true;
    processNextUrl();
    sendResponse({ success: true });
    return true;
  }
  
  if (message.action === 'transactionProcessed') {
    console.log('Transaction processed, moving to next...');
    // Close the current tab
    if (currentTabId) {
      browser.tabs.remove(currentTabId).catch(err => {
        console.error('Error closing tab:', err);
      });
    }
    // Process next URL after a short delay
    setTimeout(() => {
      processNextUrl();
    }, 500);
    sendResponse({ success: true });
    return true;
  }
  
  if (message.action === 'processingError') {
    console.error('Error processing transaction:', message.error);
    // Still move to next URL even on error
    if (currentTabId) {
      browser.tabs.remove(currentTabId).catch(err => {
        console.error('Error closing tab:', err);
      });
    }
    setTimeout(() => {
      processNextUrl();
    }, 500);
    sendResponse({ success: true });
    return true;
  }
});

function processNextUrl() {
  if (processingQueue.length === 0) {
    console.log('All transactions processed!');
    isProcessing = false;
    currentTabId = null;
    return;
  }

  const url = processingQueue.shift();
  console.log(`Processing URL (${processingQueue.length} remaining): ${url}`);

  // Create new tab with the URL
  browser.tabs.create({ url: url, active: false }).then(tab => {
    currentTabId = tab.id;
  }).catch(err => {
    console.error('Error creating tab:', err);
    // Try next URL
    setTimeout(() => {
      processNextUrl();
    }, 500);
  });
}