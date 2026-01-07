// statements.js

(function () {
  function sortBankAccountOptions() {

    LogConsoleXero('options sorted alphabetically');

    // Adjust this selector if Xero changes the markup
    const ul = document.querySelector('.bankaccountheader--list ul');
    if (!ul) {
      console.warn('Xero Statements sorter: list element not found');
      return;
    }

    const listItems = Array.from(ul.querySelectorAll('li'));
    if (!listItems.length) {
      console.warn('Xero Statements sorter: no list items found');
      return;
    }

    listItems.sort((a, b) => {
      const textA = a.textContent.trim().toLowerCase();
      const textB = b.textContent.trim().toLowerCase();
      return textA.localeCompare(textB);
    });

    // Re-attach in sorted order
    ul.innerHTML = '';
    listItems.forEach(item => ul.appendChild(item));

    LogConsoleXero('options sorted alphabetically');
  }

  function initIfEnabled() {
    LogConsoleXero('Enabled');
    // Default: enabled = true
    browser.storage.sync.get({ sortStatementsDropdown: true })
      .then(result => {
        if (!result.sortStatementsDropdown) {
          LogConsoleXero('disabled in options');
          return;
        }
        sortBankAccountOptions();
      })
      .catch(err => console.error('Xero Statements sorter: storage error', err));
  }

  if (document.readyState === 'loading') {
    LogConsoleXero('loading');
    document.addEventListener('DOMContentLoaded', initIfEnabled);
  } else {

    initIfEnabled();
  }

  function LogConsoleXero(text) {
    console.log('XERO BANK AC SORTER: '+ text);
  }

})();