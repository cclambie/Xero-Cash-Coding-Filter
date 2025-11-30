// Xero Cash Coding Filter Extension
// Wait for the page to be fully loaded
(function() {
  'use strict';

  console.log('Xero Cash Coding Filter: Extension loaded');

  // Wait for the DOM to be ready
  function init() {
    // Check if the required elements exist
    const showMoreButton = document.querySelector('span.text[data-automationid="Show more-button"]');
    const tableHeader = document.getElementById('ext-gen26');
    const tableBody = document.getElementById('ext-gen27');

    if (!showMoreButton || !tableHeader || !tableBody) {
      console.log('Xero Cash Coding Filter: Required elements not found, retrying...');
      setTimeout(init, 1000);
      return;
    }

    console.log('Xero Cash Coding Filter: Elements found, initializing...');
    addLoadAllButton();
    addFilterRow();
  }

  // Add "Load all" button next to "Show more" button
  function addLoadAllButton() {
    const showMoreButton = document.querySelector('span.text[data-automationid="Show more-button"]');
    if (!showMoreButton) return;

    // Check if button already exists
    if (document.getElementById('xero-filter-load-all-btn')) return;

    // Find the parent container
    const showMoreContainer = showMoreButton.closest('.button');
    if (!showMoreContainer) return;

    // Create the "Load all" button by cloning the "Show more" button structure
    const loadAllContainer = showMoreContainer.cloneNode(true);
    loadAllContainer.id = 'xero-filter-load-all-btn';
    
    // Update the link and text
    const link = loadAllContainer.querySelector('a');
    const span = loadAllContainer.querySelector('span.text');
    
    if (link && span) {
      link.onclick = function(e) {
        e.preventDefault();
        loadAllRows();
        return false;
      };
      span.textContent = 'Load all';
      span.setAttribute('data-automationid', 'Load all-button');
    }

    // Insert after the "Show more" button
    showMoreContainer.parentNode.insertBefore(loadAllContainer, showMoreContainer.nextSibling);
    console.log('Xero Cash Coding Filter: Load all button added');
  }

  // Function to load all rows by repeatedly clicking "Show more"
  function loadAllRows() {
    console.log('Xero Cash Coding Filter: Starting to load all rows...');
    
    // First, check the filter-matches-toggle checkbox
    const filterCheckbox = document.getElementById('filter-matches-toggle');
    if (filterCheckbox && !filterCheckbox.checked) {
      filterCheckbox.click();
      console.log('Xero Cash Coding Filter: Checked filter-matches-toggle');
    }

    // Function to click "Show more" repeatedly
    function clickShowMore() {
      const showMoreButton = document.querySelector('span.text[data-automationid="Show more-button"]');
      if (!showMoreButton) {
        console.log('Xero Cash Coding Filter: Show more button not found');
        return;
      }

      const link = showMoreButton.closest('a');
      if (!link) {
        console.log('Xero Cash Coding Filter: Show more link not found');
        return;
      }

      // Check if there are more rows to load by looking at the display text
      const totalSpan = document.querySelector('span.total');
      if (totalSpan) {
        const text = totalSpan.textContent;
        const match = text.match(/Displaying (\d+) of (\d+)/);
        if (match) {
          const displayed = parseInt(match[1]);
          const total = parseInt(match[2]);
          console.log(`Xero Cash Coding Filter: Displaying ${displayed} of ${total}`);
          
          if (displayed < total) {
            // Click the button
            link.click();
            // Wait a bit and check again
            setTimeout(clickShowMore, 500);
          } else {
            console.log('Xero Cash Coding Filter: All rows loaded!');
          }
        }
      }
    }

    // Start clicking
    clickShowMore();
  }

  // Add filter row to the table header
  function addFilterRow() {
    const tableHeader = document.getElementById('ext-gen26');
    if (!tableHeader) return;

    const headerTable = tableHeader.querySelector('table');
    if (!headerTable) return;

    const thead = headerTable.querySelector('thead');
    if (!thead) return;

    // Check if filter row already exists
    if (document.getElementById('xero-filter-row')) return;

    const headerRow = thead.querySelector('tr.x-grid3-hd-row');
    if (!headerRow) return;

    // Create filter row
    const filterRow = document.createElement('tr');
    filterRow.id = 'xero-filter-row';
    filterRow.className = 'x-grid3-hd-row xero-filter-row';

    // Get all header cells
    const headers = headerRow.querySelectorAll('td');
    
    headers.forEach((header, index) => {
      const filterCell = document.createElement('td');
      filterCell.className = header.className;
      filterCell.style.cssText = header.style.cssText;

      const cellDiv = document.createElement('div');
      cellDiv.className = 'x-grid3-hd-inner';
      cellDiv.style.cssText = header.querySelector('.x-grid3-hd-inner')?.style.cssText || '';

      // Determine which column this is
      const columnClass = Array.from(header.classList).find(c => c.startsWith('x-grid3-td-'));
      
      if (columnClass === 'x-grid3-td-checker') {
        // Checkbox column - add "Select all filtered" checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = 'xero-filter-select-all';
        checkbox.className = 'xero-filter-checkbox';
        checkbox.title = 'Select all filtered items';
        checkbox.onchange = function() {
          selectAllFiltered(this.checked);
        };
        cellDiv.appendChild(checkbox);
      } else if (columnClass === 'x-grid3-td-colDate') {
        // Date column - add "Filter:" text
        cellDiv.textContent = 'Filter:';
        cellDiv.style.textAlign = 'right';
        cellDiv.style.paddingRight = '10px';
        cellDiv.style.fontWeight = 'bold';
      } else if (columnClass === 'x-grid3-td-colPayee' || 
                 columnClass === 'x-grid3-td-colReference' || 
                 columnClass === 'x-grid3-td-colDescription') {
        // Add filter input boxes
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'xero-filter-input';
        input.placeholder = 'Filter...';
        input.dataset.column = columnClass;
        input.onchange = function() {
          applyFilters();
        };
        input.oninput = function() {
          applyFilters();
        };
        cellDiv.appendChild(input);
      }
      // For all other columns, leave empty

      filterCell.appendChild(cellDiv);
      filterRow.appendChild(filterCell);
    });

    // Insert filter row as the first row in thead
    thead.insertBefore(filterRow, headerRow);
    console.log('Xero Cash Coding Filter: Filter row added');
  }

  // Apply filters to the table
  function applyFilters() {
    const tableBody = document.getElementById('ext-gen27');
    if (!tableBody) return;

    // Get filter values
    const filters = {};
    document.querySelectorAll('.xero-filter-input').forEach(input => {
      const column = input.dataset.column;
      const value = input.value.toLowerCase().trim();
      if (value) {
        filters[column] = value;
      }
    });

    // Get all rows
    const rows = tableBody.querySelectorAll('.x-grid3-row');
    
    rows.forEach(row => {
      let visible = true;

      // Check each filter
      for (const [column, filterValue] of Object.entries(filters)) {
        let cellValue = '';
        
        if (column === 'x-grid3-td-colPayee') {
          const cell = row.querySelector('.x-grid3-td-colPayee .x-grid3-cell-inner');
          cellValue = cell ? cell.textContent.toLowerCase().trim() : '';
        } else if (column === 'x-grid3-td-colReference') {
          const cell = row.querySelector('.x-grid3-td-colReference .x-grid3-cell-inner');
          cellValue = cell ? cell.textContent.toLowerCase().trim() : '';
        } else if (column === 'x-grid3-td-colDescription') {
          const cell = row.querySelector('.x-grid3-td-colDescription .x-grid3-cell-inner');
          cellValue = cell ? cell.textContent.toLowerCase().trim() : '';
        }

        // AND logic - all filters must match
        if (!cellValue.includes(filterValue)) {
          visible = false;
          break;
        }
      }

      // Show or hide the row
      if (visible) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });

    // Uncheck the "select all" checkbox when filters change
    const selectAllCheckbox = document.getElementById('xero-filter-select-all');
    if (selectAllCheckbox) {
      selectAllCheckbox.checked = false;
    }

    console.log('Xero Cash Coding Filter: Filters applied');
  }

  // Select all filtered items
  function selectAllFiltered(checked) {
    const tableBody = document.getElementById('ext-gen27');
    if (!tableBody) return;

    const rows = tableBody.querySelectorAll('.x-grid3-row');
    
    rows.forEach(row => {
      // Only check/uncheck visible rows
      if (row.style.display !== 'none') {
        const checkbox = row.querySelector('.x-grid3-row-checker');
        if (checkbox) {
          // Simulate a click on the checkbox
          checkbox.click();
        }
      }
    });

    console.log(`Xero Cash Coding Filter: ${checked ? 'Selected' : 'Deselected'} all filtered items`);
  }

  // Initialize when ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM is already ready
    setTimeout(init, 1000);
  }

})();
