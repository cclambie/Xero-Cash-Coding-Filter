// statements.js
const API = (typeof browser !== 'undefined') ? browser : chrome;

(function () {

  //new bit for transfer bank account sorter
    function sortAutocompleteSuggestionsForTransferAccount() {
      const suggestionBoxes = Array.from(
        document.querySelectorAll('div[id^="transferAccount"][id$="_suggestions"]')
      );

      const suggestions = suggestionBoxes.find(el => {
        const style = window.getComputedStyle(el);
        return style.visibility !== 'hidden' && style.display !== 'none';
      });

      if (!suggestions) {
        LogConsoleXero('no visible transferAccount*_suggestions found');
        return false;
      }

      const inner = suggestions.firstElementChild;
      if (!inner) return false;

      const items = Array.from(inner.children).filter(el => el.tagName === 'DIV');
      if (!items.length) return false;

      const selectedEl = inner.querySelector('.selected');
      const selectedText = selectedEl ? selectedEl.textContent.trim() : null;

      items.sort((a, b) => {
        const textA = a.textContent.trim().toLowerCase();
        const textB = b.textContent.trim().toLowerCase();
        return textA.localeCompare(textB);
      });

      items.forEach(el => inner.appendChild(el));

      if (selectedText) {
        inner.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        const newSelected = items.find(el => el.textContent.trim() === selectedText);
        if (newSelected) newSelected.classList.add('selected');
      }

      LogConsoleXero('transferAccount suggestions sorted ✓');
      return true;
    }
    // end of new bit for bank account trasnkfer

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
          attachTransferAccountToggleListener();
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
      const ok1 = sortBankAccountOptions();
      const ok2 = sortTransferAccountDropdownOnce();
      sendResponse({
        success: ok1 || ok2,
        message: (ok1 || ok2) ? 'Sorted what was available' : 'No sortable dropdown found on this page'
      });
    }
    return true; // Keep the message channel open for async response
  });

  function attachTransferAccountToggleListener() {
    // Only attach once
    if (window.__xeroTransferToggleListenerAttached) return;
    window.__xeroTransferToggleListenerAttached = true;

    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest
        ? e.target.closest('a[id^="transferAccount"][id$="_toggle"]')
        : null;

      if (!a) return;

      LogConsoleXero('transferAccount toggle clicked');

      // Retry for up to ~2 seconds while suggestions appear/populate
      let tries = 0;
      const maxTries = 20;
      const timer = setInterval(() => {
        tries++;
        const ok = sortAutocompleteSuggestionsForTransferAccount();
        if (ok || tries >= maxTries) clearInterval(timer);
      }, 100);
    }, true);

    LogConsoleXero('delegated transferAccount toggle listener attached');
  }

})();