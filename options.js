// options.js
document.addEventListener('DOMContentLoaded', () => {
  const checkbox = document.getElementById('sortStatementsDropdown');

  // The second argument { sortStatementsDropdown: true } is the DEFAULT
  browser.storage.sync.get({ sortStatementsDropdown: true })
    .then(result => {
      checkbox.checked = result.sortStatementsDropdown;
    });

  checkbox.addEventListener('change', () => {
    browser.storage.sync.set({
      sortStatementsDropdown: checkbox.checked
    });
  });
});