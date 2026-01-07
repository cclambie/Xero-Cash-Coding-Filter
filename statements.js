// statements.js
const API = (typeof browser !== 'undefined') ? browser : chrome;

(function () {
  function sortBankAccountOptions() {
    const ul = document.querySelector('.bankaccountheader--list ul');
    if (!ul) {
      LogConsoleXero('list element not found');
      return false;
    }

    const listItems = Array.from(ul.querySelectorAll('li'));
    if (!listItems.length) {
      LogConsoleXero('no list items found');
      return false;
    }

    listItems.sort((a, b) => {
      const textA = a.textContent.trim().toLowerCase();
      const textB = b.textContent.trim().toLowerCase();
      return textA.localeCompare(textB);
    });

    ul.innerHTML = '';
    listItems.forEach(item => ul.appendChild(item));

    LogConsoleXero('options sorted alphabetically ✓');
    return true;
  }

  function waitForDropdownAndSort() {
    LogConsoleXero('waiting for dropdown to load...');

    // Try immediately first
    if (sortBankAccountOptions()) {
      return;
    }

    // If not found, watch for it to appear
    const observer = new MutationObserver((mutations, obs) => {
      if (sortBankAccountOptions()) {
        obs.disconnect(); // Stop observing once sorted
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Safety timeout: stop observing after 100 seconds
    setTimeout(() => {
      observer.disconnect();
      LogConsoleXero('timeout - stopped watching for dropdown');
    }, 100000);
  }

  function initIfEnabled() {
    API.storage.sync.get({ sortStatementsDropdown: true })
      .then(result => {
        if (result.sortStatementsDropdown) {
          LogConsoleXero('Feature is ENABLED (default or user-set)');
          waitForDropdownAndSort();
        } else {
          LogConsoleXero('Feature is DISABLED by user');
        }
      });
  }

  function LogConsoleXero(text) {
    console.log('XERO_BANK_AC_SORTER: ' + text);
  }

  // Initialize on page load
  if (document.readyState === 'loading') {
    LogConsoleXero('document still loading, waiting for DOMContentLoaded');
    document.addEventListener('DOMContentLoaded', initIfEnabled);
  } else {
    LogConsoleXero('document ready, initializing');
    initIfEnabled();
  }

  // Listen for messages from popup
  API.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'sortNow') {
      LogConsoleXero('Manual sort triggered from popup');
      const success = sortBankAccountOptions();
      sendResponse({ 
        success: success,
        message: success ? 'Sorted successfully' : 'Dropdown not found on this page'
      });
    }
    return true; // Keep the message channel open for async response
  });

})();