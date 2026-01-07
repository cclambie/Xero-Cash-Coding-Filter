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