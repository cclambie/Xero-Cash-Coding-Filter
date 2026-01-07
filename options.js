// options.js
const API = (typeof browser !== 'undefined') ? browser : chrome;
document.addEventListener('DOMContentLoaded', () => {
  const checkbox = document.getElementById('sortStatementsDropdown');

  // The second argument { sortStatementsDropdown: true } is the DEFAULT
  API.storage.sync.get({ sortStatementsDropdown: true })
    .then(result => {
      checkbox.checked = result.sortStatementsDropdown;
    });

  checkbox.addEventListener('change', () => {
    API.storage.sync.set({
      sortStatementsDropdown: checkbox.checked
    });
  });
});