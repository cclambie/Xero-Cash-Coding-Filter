// popup.js
const API = (typeof browser !== 'undefined') ? browser : chrome;

document.addEventListener('DOMContentLoaded', () => {
  const checkbox = document.getElementById('sortStatementsDropdown');
  const sortNowBtn = document.getElementById('sortNowBtn');
  const statusMessage = document.getElementById('statusMessage');

  // Load current setting
  API.storage.sync.get({ sortStatementsDropdown: true })
    .then(result => {
      checkbox.checked = result.sortStatementsDropdown;
    });

  // Save on change
  checkbox.addEventListener('change', () => {
    API.storage.sync.set({
      sortStatementsDropdown: checkbox.checked
    });
    
    showStatus(
      checkbox.checked ? 'Auto-sort enabled ✓' : 'Auto-sort disabled',
      'success'
    );
  });

  // Manual sort button
  sortNowBtn.addEventListener('click', () => {
    sortNowBtn.disabled = true;
    showStatus('Sorting...', 'info');

    // Query the active tab
    API.tabs.query({ active: true, currentWindow: true })
      .then(tabs => {
        const activeTab = tabs[0];
        
        // Check if we're on a Xero page
        if (!activeTab.url.includes('go.xero.com')) {
          showStatus('⚠️ Not on a Xero page', 'error');
          sortNowBtn.disabled = false;
          return;
        }

        // Send message to content script to sort
        API.tabs.sendMessage(activeTab.id, { action: 'sortNow' })
          .then(response => {
            if (response && response.success) {
              showStatus('✓ Sorted successfully!', 'success');
            } else {
              showStatus(response?.message || '⚠️ Dropdown not found', 'error');
            }
            sortNowBtn.disabled = false;
          })
          .catch(err => {
            console.error('Sort error:', err);
            showStatus('⚠️ Error: Make sure you\'re on Bank/Statements or BankRec page', 'error');
            sortNowBtn.disabled = false;
          });
      });
  });

  function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status ${type}`;
    statusMessage.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      statusMessage.style.display = 'none';
    }, 3000);
  }
});