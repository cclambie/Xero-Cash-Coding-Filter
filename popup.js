// popup.js

// Load saved settings
browser.storage.local.get('sortStatementsDropdown').then(result => {
  document.getElementById('sortStatementsDropdown').checked = 
    result.sortStatementsDropdown !== false;
});

// Save settings when checkbox changes
document.getElementById('sortStatementsDropdown').addEventListener('change', (e) => {
  browser.storage.local.set({ sortStatementsDropdown: e.target.checked });
  showStatus('statusMessage', 'Settings saved!', 'success');
});

// Sort Now button
document.getElementById('sortNowBtn').addEventListener('click', () => {
  browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
    browser.tabs.sendMessage(tabs[0].id, { action: 'sortNow' })
      .then(() => {
        showStatus('statusMessage', 'Accounts sorted!', 'success');
      })
      .catch(err => {
        showStatus('statusMessage', 'Error: Make sure you\'re on a Xero page', 'error');
      });
  });
});

// Bulk Remove & Redo button
document.getElementById('bulkRemoveBtn').addEventListener('click', () => {
  document.getElementById('urlFileInput').click();
});

// Handle file selection
document.getElementById('urlFileInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const content = event.target.result;
    const urls = content.split('\n')
      .map(url => url.trim())
      .filter(url => url && url.startsWith('https://go.xero.com/Bank/ViewTransaction.aspx'));

    if (urls.length === 0) {
      showStatus('bulkStatusMessage', 'No valid URLs found in file', 'error');
      return;
    }

    showStatus('bulkStatusMessage', `Processing ${urls.length} transactions...`, 'info');
    
    // Send message to background script to start processing
    browser.runtime.sendMessage({
      action: 'startBulkRemoveRedo',
      urls: urls
    }).then(() => {
      showStatus('bulkStatusMessage', `Started processing ${urls.length} URLs`, 'success');
      // Close popup after a short delay
      setTimeout(() => window.close(), 1500);
    }).catch(err => {
      showStatus('bulkStatusMessage', 'Error starting process: ' + err.message, 'error');
    });
  };

  reader.onerror = () => {
    showStatus('bulkStatusMessage', 'Error reading file', 'error');
  };

  reader.readAsText(file);
  
  // Reset file input
  e.target.value = '';
});

// Export Reporting Table button
document.getElementById('exportReportingTableBtn').addEventListener('click', () => {
  browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
    const tab = tabs[0];

    // 1. Only be active on https://reporting.xero.com
    if (!tab.url || !tab.url.startsWith('https://reporting.xero.com')) {
      showStatus(
        'exportStatusMessage',
        'This action only works on https://reporting.xero.com pages.',
        'error'
      );
      return;
    }

    // 2. Ask content script to get the reporting table HTML
    browser.tabs.sendMessage(tab.id, { action: 'getReportingTableHtml' })
      .then(response => {
        if (!response || !response.tableHtml) {
          showStatus(
            'exportStatusMessage',
            'No reporting table found on this page.',
            'error'
          );
          return;
        }

      browser.tabs.create({ url: browser.runtime.getURL("Xero-Table-to-CSV-Converter.html") }, (newTab) => {
          // wait a moment and then send table html
          setTimeout(() => {
              browser.tabs.sendMessage(newTab.id, {
                  action: "loadTableHtml",
                  html: tableHtml
              });
          }, 300);
      }

      .catch(err => {
        console.error('getReportingTableHtml error', err);
        showStatus(
          'exportStatusMessage',
          'Error reading table from page.',
          'error'
        );
      });
  });
});

// Helper function to show status messages
function showStatus(elementId, message, type) {
  const statusEl = document.getElementById(elementId);
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.style.display = 'block';
  
  setTimeout(() => {
    statusEl.style.display = 'none';
  }, 3000);
}