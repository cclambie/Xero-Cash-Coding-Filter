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
    XCCFLog('addLoadAllButton')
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
    XCCFLog('Load all button added');
  }

  // Parse the "Displaying X of Y" text
  function getDisplayCounts() {
    XCCFLog('getDisplayCounts - Starting search...');
    
    // Strategy 1: Try the direct span.total selector
    console.log('Xero Cash Coding Filter: [Strategy 1] Looking for span.total...');
    const totalSpans = document.querySelectorAll('span.total');
    console.log(`Xero Cash Coding Filter: Found ${totalSpans.length} span.total elements`);
    
    for (let i = 0; i < totalSpans.length; i++) {
      const span = totalSpans[i];
      const text = span.textContent.trim();
      console.log(`Xero Cash Coding Filter: span.total[${i}] text: "${text}"`);
      console.log(`Xero Cash Coding Filter: span.total[${i}] display: ${window.getComputedStyle(span).display}`);
      console.log(`Xero Cash Coding Filter: span.total[${i}] visibility: ${window.getComputedStyle(span).visibility}`);
      
      // Check if this element is visible and has the right content
      const style = window.getComputedStyle(span);
      if (style.display !== 'none' && style.visibility !== 'hidden') {
        const match = text.match(/Displaying (\d+) of (\d+)/);
        if (match) {
          console.log(`Xero Cash Coding Filter: [Strategy 1 SUCCESS] Found display counts: ${match[1]} of ${match[2]}`);
          return {
            current: parseInt(match[1]),
            total: parseInt(match[2])
          };
        }
      }
    }
    
    // Strategy 2: Search in the action bar area
    console.log('Xero Cash Coding Filter: [Strategy 2] Looking in action-bar...');
    const actionBar = document.querySelector('.action-bar');
    if (actionBar) {
      const allSpans = actionBar.querySelectorAll('span');
      console.log(`Xero Cash Coding Filter: Found ${allSpans.length} spans in action-bar`);
      
      for (let i = 0; i < allSpans.length; i++) {
        const span = allSpans[i];
        const text = span.textContent.trim();
        if (text.includes('Displaying')) {
          console.log(`Xero Cash Coding Filter: action-bar span[${i}] text: "${text}"`);
          const match = text.match(/Displaying (\d+) of (\d+)/);
          if (match) {
            console.log(`Xero Cash Coding Filter: [Strategy 2 SUCCESS] Found display counts: ${match[1]} of ${match[2]}`);
            return {
              current: parseInt(match[1]),
              total: parseInt(match[2])
            };
          }
        }
      }
    } else {
      console.log('Xero Cash Coding Filter: action-bar not found');
    }
    
    // Strategy 3: Search near the "Show more" button
    console.log('Xero Cash Coding Filter: [Strategy 3] Looking near Show more button...');
    const showMoreButton = document.querySelector('span.text[data-automationid="Show more-button"]');
    if (showMoreButton) {
      const parent = showMoreButton.closest('.action-bar');
      if (parent) {
        const allElements = parent.querySelectorAll('*');
        console.log(`Xero Cash Coding Filter: Found ${allElements.length} elements near Show more button`);
        
        for (let i = 0; i < allElements.length; i++) {
          const el = allElements[i];
          const text = el.textContent.trim();
          if (text.match(/^Displaying \d+ of \d+$/)) {
            console.log(`Xero Cash Coding Filter: Near button element[${i}] (${el.tagName}.${el.className}) text: "${text}"`);
            const match = text.match(/Displaying (\d+) of (\d+)/);
            if (match) {
              console.log(`Xero Cash Coding Filter: [Strategy 3 SUCCESS] Found display counts: ${match[1]} of ${match[2]}`);
              return {
                current: parseInt(match[1]),
                total: parseInt(match[2])
              };
            }
          }
        }
      }
    } else {
      console.log('Xero Cash Coding Filter: Show more button not found');
    }
    
    // Strategy 4: Search anywhere on the page for the pattern
    console.log('Xero Cash Coding Filter: [Strategy 4] Searching entire page...');
    const allElements = document.querySelectorAll('*');
    let foundElements = [];
    
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i];
      // Only check text nodes directly, not nested content
      if (el.children.length === 0) {
        const text = el.textContent.trim();
        if (text.match(/^Displaying \d+ of \d+$/)) {
          foundElements.push({
            element: el,
            text: text,
            tag: el.tagName,
            classes: el.className,
            id: el.id
          });
        }
      }
    }
    
    console.log(`Xero Cash Coding Filter: Found ${foundElements.length} elements with "Displaying X of Y" pattern`);
    for (let i = 0; i < foundElements.length; i++) {
      const info = foundElements[i];
      console.log(`Xero Cash Coding Filter: Element[${i}]: ${info.tag}.${info.classes}#${info.id} text: "${info.text}"`);
      
      const style = window.getComputedStyle(info.element);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
      console.log(`Xero Cash Coding Filter: Element[${i}] visible: ${visible}, display: ${style.display}, visibility: ${style.visibility}`);
      
      if (visible) {
        const match = info.text.match(/Displaying (\d+) of (\d+)/);
        if (match) {
          console.log(`Xero Cash Coding Filter: [Strategy 4 SUCCESS] Found display counts: ${match[1]} of ${match[2]}`);
          return {
            current: parseInt(match[1]),
            total: parseInt(match[2])
          };
        }
      }
    }
    
    console.error('Xero Cash Coding Filter: [ALL STRATEGIES FAILED] Could not find display counts');
    console.log('Xero Cash Coding Filter: Dumping page info for debugging:');
    console.log(`Xero Cash Coding Filter: URL: ${window.location.href}`);
    console.log(`Xero Cash Coding Filter: Document ready state: ${document.readyState}`);
    
    return null;
  }

  // Create and show custom modal
  function showLoadingModal(totalRecords, onConfirm) {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.id = 'xero-filter-modal-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;

    // Create modal content
    const modal = document.createElement('div');
    modal.style.cssText = `
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      max-width: 400px;
      text-align: center;
    `;

    // Add message
    const message = document.createElement('p');
    message.style.cssText = `
      font-size: 16px;
      margin-bottom: 20px;
      color: #333;
      line-height: 1.5;
    `;
    message.innerHTML = `<strong>Loading ${totalRecords} records</strong><br><br>This might take a while - go make some tea and leave it to me! ☕`;

    // Add button
    const button = document.createElement('button');
    button.textContent = "Let's go";
    button.style.cssText = `
      background-color: #13B5EA;
      color: white;
      border: none;
      padding: 10px 30px;
      font-size: 16px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: bold;
    `;
    button.onmouseover = function() {
      this.style.backgroundColor = '#0E8AB8';
    };
    button.onmouseout = function() {
      this.style.backgroundColor = '#13B5EA';
    };
    button.onclick = function() {
      document.body.removeChild(overlay);
      onConfirm();
    };

    modal.appendChild(message);
    modal.appendChild(button);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
  }

  // Update the Load all button text
  function updateLoadAllButtonText(text) {
    const loadAllButton = document.querySelector('#xero-filter-load-all-btn span.text');
    if (loadAllButton) {
      loadAllButton.textContent = text;
    }
  }

  // Wait for row count to increase
  function waitForRowsToLoad(previousCount, timeout = 30000) {
    XCCFLog('waitForRowstoLoad start - previousCount: ' + previousCount)
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const pollInterval = 500; // Check every 500ms
      let checkAttempts = 0;

      function checkCount() {
        checkAttempts++;
        const elapsed = Date.now() - startTime;
        console.log(`Xero Cash Coding Filter: waitForRowsToLoad attempt ${checkAttempts}, elapsed: ${elapsed}ms`);
        
        const counts = getDisplayCounts();
        
        if (!counts) {
          console.warn(`Xero Cash Coding Filter: Could not read display counts (attempt ${checkAttempts})`);
          if (elapsed > timeout) {
            const errorMsg = `Timeout: Could not read display counts after ${timeout}ms (${checkAttempts} attempts). Loaded ${previousCount} rows.`;
            console.error('Xero Cash Coding Filter: ' + errorMsg);
            reject(new Error(errorMsg));
            return;
          }
          setTimeout(checkCount, pollInterval);
          return;
        }

        console.log(`Xero Cash Coding Filter: Current count: ${counts.current}, Previous: ${previousCount}, Total: ${counts.total}`);

        // Check if count has increased
        if (counts.current > previousCount) {
          console.log(`Xero Cash Coding Filter: ✓ Rows loaded successfully, now at ${counts.current} of ${counts.total}`);
          resolve(counts);
        } else if (counts.current === counts.total) {
          // All rows are loaded
          console.log('Xero Cash Coding Filter: ✓ All rows loaded');
          resolve(counts);
        } else if (elapsed > timeout) {
          const errorMsg = `Timeout: Row count did not increase from ${previousCount} after ${timeout}ms (${checkAttempts} attempts). Current: ${counts.current} of ${counts.total}`;
          console.error('Xero Cash Coding Filter: ' + errorMsg);
          reject(new Error(errorMsg));
        } else {
          // Keep checking
          setTimeout(checkCount, pollInterval);
        }
      }

      checkCount();
      addFilterRow();
    });
  }

  // Function to load all rows by repeatedly clicking "Show more"
  function loadAllRows() {
    XCCFLog('Starting to load all rows...');
        
    // First, check the filter-matches-toggle checkbox
    const filterCheckbox = document.getElementById('filter-matches-toggle');
    if (filterCheckbox && !filterCheckbox.checked) {
      filterCheckbox.click();
      console.log('Xero Cash Coding Filter: Checked filter-matches-toggle');
    }

    // Get initial counts
    const initialCounts = getDisplayCounts();
    if (!initialCounts) {
      console.error('Xero Cash Coding Filter: Could not get initial counts');
      alert('Error: Could not read the number of records. Please try again.');
      return;
    }

    console.log(`Xero Cash Coding Filter: Initial counts - ${initialCounts.current} of ${initialCounts.total}`);
    addFilterRow();

    // Check if all rows are already loaded
    if (initialCounts.current >= initialCounts.total) {
      console.log('Xero Cash Coding Filter: All rows already loaded');
      alert('All rows are already loaded!');
      return;
    }

    // Function to actually start loading
    function startLoading() {
      updateLoadAllButtonText('Loading...');
      
      async function clickShowMoreWithWait() {
        try {
          while (true) {
            const counts = getDisplayCounts();
            
            if (!counts) {
              console.error('Xero Cash Coding Filter: Could not get counts');
              updateLoadAllButtonText('Load all');
              alert('Error: Lost track of row counts. Please try again.');
              return;
            }

            // Update progress
            updateLoadAllButtonText(`Loading... ${counts.current}/${counts.total}`);

            // Check if we're done
            if (counts.current >= counts.total) {
              console.log('Xero Cash Coding Filter: All rows loaded!');
              updateLoadAllButtonText('Load all');
              alert(`Success! All ${counts.total} rows have been loaded.`);
              return;
            }

            // Find and click the "Show more" button
            const showMoreButton = document.querySelector('span.text[data-automationid="Show more-button"]');
            if (!showMoreButton) {
              console.error('Xero Cash Coding Filter: Show more button not found');
              updateLoadAllButtonText('Load all');
              alert('Error: Show more button not found. Please try again.');
              return;
            }

            const link = showMoreButton.closest('a');
            if (!link) {
              console.error('Xero Cash Coding Filter: Show more link not found');
              updateLoadAllButtonText('Load all');
              alert('Error: Show more link not found. Please try again.');
              return;
            }

            // Check if button is disabled
            const buttonContainer = link.closest('.button');
            if (buttonContainer && buttonContainer.classList.contains('disabled')) {
              console.log('Xero Cash Coding Filter: Show more button is disabled, waiting...');
              await new Promise(resolve => setTimeout(resolve, 1000));
              continue;
            }

            // Record current count before clicking
            const currentCount = counts.current;
            console.log(`Xero Cash Coding Filter: Clicking Show more (currently at ${currentCount} of ${counts.total})`);

            // Click the button
            link.click();

            // Wait for rows to load
            try {
              await waitForRowsToLoad(currentCount);
              
              // Add a small delay between successful loads (1-2 seconds)
              const delay = 1000 + Math.random() * 1000; // Random delay between 1-2 seconds
              await new Promise(resolve => setTimeout(resolve, delay));
              
            } catch (error) {
              console.error('Xero Cash Coding Filter: Error waiting for rows:', error);
              updateLoadAllButtonText('Load all');
              alert(`Error: ${error.message}. Loaded ${counts.current} of ${counts.total} rows.`);
              return;
            }
          }
        } catch (error) {
          XCCFLog('Unexpected error:'+ error);
          updateLoadAllButtonText('Load all');
          alert('An unexpected error occurred. Please try again.');
        }
      }

      clickShowMoreWithWait();
    }

    // Show modal if more than 300 records, otherwise start immediately
    if (initialCounts.total > 300) {
      showLoadingModal(initialCounts.total, startLoading);
    } else {
      startLoading();
    }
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
    XCCFLog('Filter row added');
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

    XCCFLog('Filters applied');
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

  function XCCFLog(text){

    console.log(`Xero Cash Coding Filter:` + text);

  }

})();
