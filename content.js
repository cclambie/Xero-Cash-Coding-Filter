// Xero Cash Coding Filter Extension
// Wait for the page to be fully loaded
(function() {
  'use strict';

  console.log('Xero Cash Coding Filter: Extension loaded');

  // Store filter values globally so they persist when row is re-added
  const filterState = {
    payee: '',
    reference: '',
    description: '',
    accountHasValue: false
  };

  let mutationObserver = null;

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
    addExportButton();
    addCopyButton();
    addFilterRow();
    setupMutationObserver();
  }

  // Setup MutationObserver to watch for table changes
  function setupMutationObserver() {
    const tableHeader = document.getElementById('ext-gen26');
    if (!tableHeader) {
      console.log('Xero Cash Coding Filter: Cannot setup observer - table header not found');
      return;
    }

    // Disconnect existing observer if any
    if (mutationObserver) {
      mutationObserver.disconnect();
    }

    // Create new observer
    mutationObserver = new MutationObserver((mutations) => {
      // Check if filter row still exists
      const filterRow = document.getElementById('xero-filter-row');

      if (!filterRow) {
        XCCFLog('Filter row was removed, re-adding...');
        // Small delay to ensure Xero has finished its updates
        setTimeout(() => {
          addFilterRow();
        }, 100);
      }
    });

    // Start observing the table header for changes
    mutationObserver.observe(tableHeader, {
      childList: true,
      subtree: true,
      attributes: false
    });

    XCCFLog('MutationObserver setup complete');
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

  // Add "Export" button next to "Load all" button
  function addExportButton() {
    XCCFLog('addExportButton');

    const loadAllButton = document.getElementById('xero-filter-load-all-btn');
    if (!loadAllButton) {
      console.log('Xero Cash Coding Filter: Load all button not found, will retry export button creation');
      return;
    }

    // Check if export button already exists
    if (document.getElementById('xero-filter-export-btn')) return;

    // Create the "Export" button by cloning the "Load all" button structure
    const exportContainer = loadAllButton.cloneNode(true);
    exportContainer.id = 'xero-filter-export-btn';

    // Remove disabled class from the cloned button
    exportContainer.classList.remove('disabled');

    // Remove disabled class from the cloned button
    exportContainer.classList.remove('disabled');

    // Update the link and text
    const link = exportContainer.querySelector('a');
    const span = exportContainer.querySelector('span.text');

    if (link && span) {
      link.onclick = function(e) {
        e.preventDefault();
        exportSelectedToCSV();
        return false;
      };
      span.textContent = 'Export';
      span.setAttribute('data-automationid', 'Export-button');
    }

    // Insert after the "Load all" button
    loadAllButton.parentNode.insertBefore(exportContainer, loadAllButton.nextSibling);
    XCCFLog('Export button added');
  }

  // Add "Copy" button next to "Export" button
  function addCopyButton() {
    XCCFLog('addCopyButton');

    const exportButton = document.getElementById('xero-filter-export-btn');
    if (!exportButton) {
      console.log('Xero Cash Coding Filter: Export button not found, will retry copy button creation');
      return;
    }

    // Check if copy button already exists
    if (document.getElementById('xero-filter-copy-btn')) return;

    // Create the "Copy" button by cloning the "Export" button structure
    const copyContainer = exportButton.cloneNode(true);
    copyContainer.id = 'xero-filter-copy-btn';

    // Remove disabled class from the cloned button
    copyContainer.classList.remove('disabled');

    // Update the link and text
    const link = copyContainer.querySelector('a');
    const span = copyContainer.querySelector('span.text');

    if (link && span) {
      link.onclick = function(e) {
        e.preventDefault();
        copySelectedToClipboard();
        return false;
      };
      span.textContent = 'Copy';
      span.setAttribute('data-automationid', 'Copy-button');
    }

    // Insert after the "Export" button
    exportButton.parentNode.insertBefore(copyContainer, exportButton.nextSibling);
    XCCFLog('Copy button added');
  }

  // Add "Copy" button next to "Export" button
  function addCopyButton() {
    XCCFLog('addCopyButton');

    const exportButton = document.getElementById('xero-filter-export-btn');
    if (!exportButton) {
      console.log('Xero Cash Coding Filter: Export button not found, will retry copy button creation');
      return;
    }

    // Check if copy button already exists
    if (document.getElementById('xero-filter-copy-btn')) return;

    // Create the "Copy" button by cloning the "Export" button structure
    const copyContainer = exportButton.cloneNode(true);
    copyContainer.id = 'xero-filter-copy-btn';

    // Update the link and text
    const link = copyContainer.querySelector('a');
    const span = copyContainer.querySelector('span.text');

    if (link && span) {
      link.onclick = function(e) {
        e.preventDefault();
        copySelectedToClipboard();
        return false;
      };
      span.textContent = 'Copy';
      span.setAttribute('data-automationid', 'Copy-button');
    }

    // Insert after the "Export" button
    exportButton.parentNode.insertBefore(copyContainer, exportButton.nextSibling);
    XCCFLog('Copy button added');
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

        // Prevent click events from bubbling
        checkbox.onclick = function(e) {
          e.stopPropagation();
        };
        checkbox.onmousedown = function(e) {
          e.stopPropagation();
        };
        checkbox.onmouseup = function(e) {
          e.stopPropagation();
        };

        checkbox.onchange = function() {
          selectAllFiltered(this.checked);
        };
        cellDiv.appendChild(checkbox);
      } else if (columnClass === 'x-grid3-td-colDate') {
        // Date column - add "Clear" button
        cellDiv.style.display = 'flex';
        cellDiv.style.alignItems = 'center';
        cellDiv.style.justifyContent = 'flex-end';

        const clearButton = document.createElement('button');
        clearButton.textContent = 'Clear';
        clearButton.className = 'xero-filter-clear-btn';
        clearButton.style.cssText = `
          padding: 2px 8px;
          font-size: 11px;
          cursor: pointer;
          background-color: #f0f0f0;
          border: 1px solid #ccc;
          border-radius: 3px;
          font-weight: normal;
        `;

        // Hover effects
        clearButton.addEventListener('mouseenter', function() {
          this.style.backgroundColor = '#e0e0e0';
        }, false);

        clearButton.addEventListener('mouseleave', function() {
          this.style.backgroundColor = '#f0f0f0';
        }, false);

        // Click handler to clear all filters
        clearButton.addEventListener('click', function(e) {
          e.stopPropagation();
          e.preventDefault();

          XCCFLog('=== CLEAR BUTTON CLICKED ===');

          // Clear all text input filters
          const payeeInput = document.querySelector('.xero-filter-input[data-column="x-grid3-td-colPayee"]');
          const referenceInput = document.querySelector('.xero-filter-input[data-column="x-grid3-td-colReference"]');
          const descriptionInput = document.querySelector('.xero-filter-input[data-column="x-grid3-td-colDescription"]');
          const selectAllCheckbox = document.getElementById('xero-filter-select-all');
          const accountHasValueCheckbox = document.getElementById('xero-filter-account-has-value');

          if (payeeInput) {
            XCCFLog('Clearing Payee filter (was: "' + payeeInput.value + '")');
            payeeInput.value = '';
          }
          if (referenceInput) {
            XCCFLog('Clearing Reference filter (was: "' + referenceInput.value + '")');
            referenceInput.value = '';
          }
          if (descriptionInput) {
            XCCFLog('Clearing Description filter (was: "' + descriptionInput.value + '")');
            descriptionInput.value = '';
          }
          if (selectAllCheckbox) {
            XCCFLog('Unchecking "Select all filtered" checkbox');
            selectAllCheckbox.checked = false;
          }
          if (accountHasValueCheckbox) {
            XCCFLog('Clearing Account "Has value" filter (was: ' + accountHasValueCheckbox.checked + ')');
            accountHasValueCheckbox.checked = false;
          }

          // Reset filter state
          XCCFLog('Resetting filter state object');
          filterState.payee = '';
          filterState.reference = '';
          filterState.description = '';
          filterState.accountHasValue = false;

          // Apply filters to show all rows
          XCCFLog('Applying filters (should show all rows)');
          applyFilters();
        }, false);

        cellDiv.appendChild(clearButton);
      } else if (columnClass === 'x-grid3-td-colPayee' ||
                 columnClass === 'x-grid3-td-colReference' ||
                 columnClass === 'x-grid3-td-colDescription') {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'xero-filter-input';
        input.placeholder = 'Filter...';
        input.dataset.column = columnClass;

        // Prevent click events from bubbling to row below
        input.onclick = function(e) {
          e.stopPropagation();
        };
        input.onmousedown = function(e) {
          e.stopPropagation();
        };
        input.onmouseup = function(e) {
          e.stopPropagation();
        };
        input.onfocus = function(e) {
          e.stopPropagation();
        };

        input.onchange = function() {
          applyFilters();
        };
        input.oninput = function() {
          applyFilters();
        };
        cellDiv.appendChild(input);
      } else if (columnClass === 'x-grid3-td-colAccount') {
        // Add "Has value" checkbox for Account
        const checkboxContainer = document.createElement('div');
        checkboxContainer.style.cssText = 'display: flex; align-items: center; gap: 5px;';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = 'xero-filter-account-has-value';
        checkbox.className = 'xero-filter-checkbox';
        checkbox.checked = filterState.accountHasValue;

        checkbox.addEventListener('change', function(e) {
          e.stopPropagation();
          filterState.accountHasValue = this.checked;
          XCCFLog('Account "Has value" filter: ' + (this.checked ? 'ENABLED' : 'DISABLED'));
          applyFilters();
        }, false);

        checkbox.addEventListener('click', function(e) {
          e.stopPropagation();
        }, false);

        const label = document.createElement('label');
        label.htmlFor = 'xero-filter-account-has-value';
        label.textContent = 'Has value';
        label.style.cssText = 'cursor: pointer; font-size: 11px; white-space: nowrap;';
        label.addEventListener('click', function(e) {
          e.stopPropagation();
        }, false);

        checkboxContainer.appendChild(checkbox);
        checkboxContainer.appendChild(label);
        cellDiv.appendChild(checkboxContainer);
      }
      // For all other columns, leave empty

      filterCell.appendChild(cellDiv);
      filterRow.appendChild(filterCell);
    });

    // Prevent all click events on the filter row from bubbling to rows below
    filterRow.onclick = function(e) {
      e.stopPropagation();
    };
    filterRow.onmousedown = function(e) {
      e.stopPropagation();
    };
    filterRow.onmouseup = function(e) {
      e.stopPropagation();
    };

    // Insert filter row as the first row in thead
    thead.insertBefore(filterRow, headerRow);

    // Adjust parent container heights to accommodate the new filter row
    setTimeout(() => {
      const filterRowHeight = filterRow.offsetHeight;
      if (filterRowHeight > 0) {
        const container22 = document.getElementById('ext-gen22');
        const container19 = document.getElementById('ext-gen19');

        if (container22) {
          const currentHeight = parseInt(container22.style.height) || container22.offsetHeight;
          container22.style.height = (currentHeight + filterRowHeight) + 'px';
          XCCFLog(`Adjusted #ext-gen22 height from ${currentHeight}px to ${currentHeight + filterRowHeight}px`);
        }

        if (container19) {
          const currentHeight = parseInt(container19.style.height) || container19.offsetHeight;
          container19.style.height = (currentHeight + filterRowHeight) + 'px';
          XCCFLog(`Adjusted #ext-gen19 height from ${currentHeight}px to ${currentHeight + filterRowHeight}px`);
        }
      }
    }, 50);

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

      // Check each text filter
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

      // If still visible after text filters, check Account "Has value" filter
      if (visible && filterState.accountHasValue) {
        const accountCell = row.querySelector('.x-grid3-td-colAccount .x-grid3-cell-inner');
        const accountValue = accountCell ? accountCell.textContent.trim() : '';

        // Hide row if Account is empty (only non-breaking space)
        if (!accountValue || accountValue === '\u00A0' || accountValue === '') {
          visible = false;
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

    let visibleCount = 0;
    let changedCount = 0;

    rows.forEach(row => {
      // Only check/uncheck visible rows
      if (row.style.display !== 'none') {
        visibleCount++;
        // Check if the row is currently selected
        const isSelected = row.classList.contains('x-grid3-row-selected');

        console.log(`Row ${visibleCount}: isSelected=${isSelected}, checked=${checked}, willChange=${(checked && !isSelected) || (!checked && isSelected)}`);

        // Only change if we need to change the state
        if (checked && !isSelected) {
          // Need to select but not selected - add the class
          console.log(`Adding selection class to row ${visibleCount}`);
          row.classList.add('x-grid3-row-selected');
          changedCount++;
        } else if (!checked && isSelected) {
          // Need to deselect but is selected - remove the class
          console.log(`Removing selection class from row ${visibleCount}`);
          row.classList.remove('x-grid3-row-selected');
          changedCount++;
        }
      }
    });

    console.log(`Xero Cash Coding Filter: ${checked ? 'Selected' : 'Deselected'} all filtered items. Visible: ${visibleCount}, Changed: ${changedCount}`);

    // Update button states
    updateButtonStates();
  }

  // Update the state of Load All, Export, and Copy buttons
  function updateButtonStates() {
    const tableBody = document.getElementById('ext-gen27');
    const hasSelection = tableBody && tableBody.querySelector('.x-grid3-row-selected');

    // Update Export button - enable if any rows are selected
    const exportBtn = document.getElementById('xero-filter-export-btn');
    if (exportBtn) {
      if (hasSelection) {
        exportBtn.classList.remove('disabled');
      } else {
        exportBtn.classList.add('disabled');
      }
    }

    // Update Copy button - enable if any rows are selected
    const copyBtn = document.getElementById('xero-filter-copy-btn');
    if (copyBtn) {
      if (hasSelection) {
        copyBtn.classList.remove('disabled');
      } else {
        copyBtn.classList.add('disabled');
      }
    }

    // Update Load All button - enable if there are more rows to load
    const loadAllBtn = document.getElementById('xero-filter-load-all-btn');
    if (loadAllBtn) {
      const counts = getDisplayCounts();
      if (counts && counts.current < counts.total) {
        loadAllBtn.classList.remove('disabled');
      } else {
        loadAllBtn.classList.add('disabled');
      }
    }
  }

  // Export selected rows to CSV
  function exportSelectedToCSV() {
    console.log('Xero Cash Coding Filter: exportSelectedToCSV() - Starting export process...');
    
    // Step 1: Extract account name from the page header
    console.log('Xero Cash Coding Filter: [Step 1] Extracting account name...');
    let accountName = 'transactions';
    const accountHeader = document.querySelector('.bankaccountheader--text');
    
    if (accountHeader) {
      console.log('Xero Cash Coding Filter: Found account header element');
      // Get the text content and remove the number part (inside <em> tag)
      const emElement = accountHeader.querySelector('em.bankaccountheader--number');
      if (emElement) {
        // Clone the header, remove the <em> element, and get the clean text
        const headerClone = accountHeader.cloneNode(true);
        const emClone = headerClone.querySelector('em.bankaccountheader--number');
        if (emClone) {
          emClone.remove();
        }
        accountName = headerClone.textContent.trim();
        console.log(`Xero Cash Coding Filter: Extracted account name: "${accountName}"`);
      } else {
        accountName = accountHeader.textContent.trim();
        console.log(`Xero Cash Coding Filter: Account name (no em element): "${accountName}"`);
      }
    } else {
      console.warn('Xero Cash Coding Filter: Account header element not found, using default name');
    }
    
    // Step 2: Find the table body
    console.log('Xero Cash Coding Filter: [Step 2] Finding table body...');
    const tableBody = document.getElementById('ext-gen27');
    if (!tableBody) {
      console.error('Xero Cash Coding Filter: Table body not found');
      alert('Error: Could not find the transaction table. Please try again.');
      return;
    }
    console.log('Xero Cash Coding Filter: Table body found');

    // Step 3: Find all selected rows
    console.log('Xero Cash Coding Filter: [Step 3] Finding selected rows...');
    const allRows = tableBody.querySelectorAll('.x-grid3-row');
    const selectedRows = [];

    allRows.forEach((row, index) => {
      // Check if the row has the "selected" class
      if (row.classList.contains('x-grid3-row-selected')) {
        selectedRows.push(row);
        console.log(`Xero Cash Coding Filter: Row ${index} is selected`);
      }
    });

    console.log(`Xero Cash Coding Filter: Found ${selectedRows.length} selected rows out of ${allRows.length} total rows`);

    if (selectedRows.length === 0) {
      console.warn('Xero Cash Coding Filter: No rows selected');
      alert('Please select at least one row to export.');
      return;
    }

    // Step 4: Get column headers from the table header
    console.log('Xero Cash Coding Filter: [Step 4] Extracting column headers...');
    const tableHeader = document.getElementById('ext-gen26');
    if (!tableHeader) {
      console.error('Xero Cash Coding Filter: Table header not found');
      alert('Error: Could not find the table header. Please try again.');
      return;
    }
    
    const headerRow = tableHeader.querySelector('.x-grid3-hd-row:not(#xero-filter-row)');
    if (!headerRow) {
      console.error('Xero Cash Coding Filter: Header row not found');
      alert('Error: Could not find the header row. Please try again.');
      return;
    }
    
    const headers = [];
    const headerCells = headerRow.querySelectorAll('td');
    
    headerCells.forEach((cell, index) => {
      const columnClass = Array.from(cell.classList).find(c => c.startsWith('x-grid3-td-'));
      
      // Skip the checkbox column
      if (columnClass === 'x-grid3-td-checker') {
        console.log(`Xero Cash Coding Filter: Skipping checkbox column at index ${index}`);
        return;
      }
      
      // Get the header text
      const headerInner = cell.querySelector('.x-grid3-hd-inner');
      if (headerInner) {
        const headerText = headerInner.textContent.trim();
        headers.push({
          text: headerText,
          columnClass: columnClass
        });
        console.log(`Xero Cash Coding Filter: Column ${index}: "${headerText}" (${columnClass})`);
      }
    });
    
    console.log(`Xero Cash Coding Filter: Found ${headers.length} columns to export`);
    
    // Step 5: Build CSV data
    console.log('Xero Cash Coding Filter: [Step 5] Building CSV data...');
    const csvRows = [];
    
    // Add header row
    const headerRow_csv = headers.map(h => escapeCSVValue(h.text)).join(',');
    csvRows.push(headerRow_csv);
    console.log(`Xero Cash Coding Filter: Header row: ${headerRow_csv}`);
    
    // Add data rows
    selectedRows.forEach((row, rowIndex) => {
      const rowData = [];
      
      headers.forEach(header => {
        const cell = row.querySelector(`.${header.columnClass}`);
        if (cell) {
          const cellInner = cell.querySelector('.x-grid3-cell-inner');
          const cellValue = cellInner ? cellInner.textContent.trim() : '';
          rowData.push(escapeCSVValue(cellValue));
        } else {
          rowData.push('');
        }
      });
      
      const rowCSV = rowData.join(',');
      csvRows.push(rowCSV);
      console.log(`Xero Cash Coding Filter: Row ${rowIndex + 1}: ${rowCSV.substring(0, 100)}...`);
    });
    
    const csvContent = csvRows.join('\n');
    console.log(`Xero Cash Coding Filter: Total CSV size: ${csvContent.length} characters`);
    
    // Step 6: Create filename with current date
    console.log('Xero Cash Coding Filter: [Step 6] Creating filename...');
    const today = new Date();
    const dateStr = today.getFullYear() + '-' + 
                    String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                    String(today.getDate()).padStart(2, '0');
    const filename = `${accountName}-xero-transactions-${dateStr}.csv`;
    console.log(`Xero Cash Coding Filter: Filename: ${filename}`);
    
    // Step 7: Create Blob and trigger download
    console.log('Xero Cash Coding Filter: [Step 7] Creating download...');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL object
    URL.revokeObjectURL(url);
    
    console.log(`Xero Cash Coding Filter: ✓ Export complete! Downloaded ${selectedRows.length} rows to ${filename}`);
    alert(`Successfully exported ${selectedRows.length} rows to ${filename}`);
  }

  // Copy selected rows to clipboard in tab-separated format
function copySelectedToClipboard() {
  console.log('Xero Cash Coding Filter: copySelectedToClipboard() - Starting copy process...');

  // Step 1: Extract Bank Account Name from #ext-gen52
  console.log('Xero Cash Coding Filter: [Step 1] Extracting Bank Account Name...');
  let bankAccountName = '';
  const bankAccountElement = document.getElementById('ext-gen52');
  
  if (bankAccountElement) {
    bankAccountName = bankAccountElement.textContent.trim();
    console.log(`Xero Cash Coding Filter: Bank Account Name: "${bankAccountName}"`);
  } else {
    console.warn('Xero Cash Coding Filter: #ext-gen52 not found, using empty string');
  }

  // Find the table body
  const tableBody = document.getElementById('ext-gen27');
  if (!tableBody) {
    console.error('Xero Cash Coding Filter: Table body not found');
    alert('Error: Could not find the transaction table. Please try again.');
    return;
  }

  // Find all selected rows
  const allRows = tableBody.querySelectorAll('.x-grid3-row');
  const selectedRows = [];

  allRows.forEach((row, index) => {
    if (row.classList.contains('x-grid3-row-selected')) {
      selectedRows.push(row);
    }
  });

  console.log(`Xero Cash Coding Filter: Found ${selectedRows.length} selected rows`);

  if (selectedRows.length === 0) {
    console.warn('Xero Cash Coding Filter: No rows selected');
    alert('Please select at least one row to copy.');
    return;
  }

  // Get column headers and map them
  const tableHeader = document.getElementById('ext-gen26');
  if (!tableHeader) {
    console.error('Xero Cash Coding Filter: Table header not found');
    alert('Error: Could not find the table header. Please try again.');
    return;
  }

  const headerRow = tableHeader.querySelector('.x-grid3-hd-row:not(#xero-filter-row)');
  if (!headerRow) {
    console.error('Xero Cash Coding Filter: Header row not found');
    alert('Error: Could not find the header row. Please try again.');
    return;
  }

  // Map column classes to their data
  const columnMap = {};
  const headerCells = headerRow.querySelectorAll('td');

  headerCells.forEach((cell, index) => {
    const columnClass = Array.from(cell.classList).find(c => c.startsWith('x-grid3-td-'));
    
    // Skip the checkbox column
    if (columnClass === 'x-grid3-td-checker') {
      return;
    }

    // Get the header text
    const headerInner = cell.querySelector('.x-grid3-hd-inner');
    if (headerInner) {
      const headerText = headerInner.textContent.trim();
      columnMap[columnClass] = headerText;
    }
  });

  console.log('Xero Cash Coding Filter: Column map:', columnMap);

  // Build tab-separated data with custom column order
  const tsvRows = [];

  // Add custom header row: Date, Bank Ac Name, Description, Company, Property, Spent
  const customHeaders = ['Date', 'Bank Ac Name', 'Description', 'Company', 'Property', 'Spent'];
  tsvRows.push(customHeaders.join('\t'));

  // Add data rows
  selectedRows.forEach((row, rowIndex) => {
    // Extract all cell values
    const dateCell = row.querySelector('.x-grid3-td-colDate .x-grid3-cell-inner');
    const descriptionCell = row.querySelector('.x-grid3-td-colDescription .x-grid3-cell-inner');
    const companyCell = row.querySelector('.x-grid3-td-colCompany .x-grid3-cell-inner');
    const propertyCell = row.querySelector('.x-grid3-td-colProperty .x-grid3-cell-inner');
    const spentCell = row.querySelector('.x-grid3-td-colSpent .x-grid3-cell-inner');
    const recvdCell = row.querySelector('.x-grid3-td-colRecvd .x-grid3-cell-inner');

    // Get values
    const dateValue = dateCell ? dateCell.textContent.trim() : '';
    const descriptionValue = descriptionCell ? descriptionCell.textContent.trim() : '';
    const companyValue = companyCell ? companyCell.textContent.trim() : '';
    const propertyValue = propertyCell ? propertyCell.textContent.trim() : '';
    
    // Handle Spent/Recvd logic
    let spentValue = '';
    const spentText = spentCell ? spentCell.textContent.trim() : '';
    const recvdText = recvdCell ? recvdCell.textContent.trim() : '';
    
    if (spentText && spentText !== '' && spentText !== '\u00A0') {
      // Spent column has value - make it negative
      const numericValue = parseFloat(spentText.replace(/[^0-9.-]/g, ''));
      if (!isNaN(numericValue)) {
        spentValue = (-Math.abs(numericValue)).toString();
      } else {
        spentValue = '-' + spentText;
      }
    } else if (recvdText && recvdText !== '' && recvdText !== '\u00A0') {
      // Recvd column has value - keep it positive
      const numericValue = parseFloat(recvdText.replace(/[^0-9.-]/g, ''));
      if (!isNaN(numericValue)) {
        spentValue = Math.abs(numericValue).toString();
      } else {
        spentValue = recvdText;
      }
    }

    // Build row in custom order: Date, Bank Ac Name, Description, Company, Property, Spent
    const rowData = [
      dateValue,
      bankAccountName,
      descriptionValue,
      companyValue,
      propertyValue,
      spentValue
    ];

    const rowTSV = rowData.join('\t');
    tsvRows.push(rowTSV);
  });

  const tsvContent = tsvRows.join('\n');

  // Copy to clipboard
  navigator.clipboard.writeText(tsvContent).then(() => {
    console.log(`Xero Cash Coding Filter: ✓ Copy complete! Copied ${selectedRows.length} rows to clipboard`);
    alert(`Successfully copied ${selectedRows.length} rows to clipboard in custom format. You can now paste into Google Sheets.`);
  }).catch(err => {
    console.error('Xero Cash Coding Filter: Failed to copy to clipboard:', err);
    alert('Error: Failed to copy to clipboard. Please try again.');
  });
}

  // Helper function to escape CSV values
  function escapeCSVValue(value) {
    // Convert to string
    const str = String(value);
    
    // If the value contains comma, quote, or newline, wrap it in quotes and escape quotes
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      // Escape quotes by doubling them
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    }
    
    return str;
  }

  // Initialize when ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM is already ready
    setTimeout(init, 1000);
  }

  function XCCFLog(text){

    console.log(`XCCF Xero Cash Coding Filter:` + text);

  }

  // Add "Next Month" button functionality for Xero Reporting
  function addNextMonthButton() {
    // Check if we're on a reporting page
    if (!window.location.href.includes('reporting.xero.com')) {
      return;
    }

    // Find the date selector
    const dateSelector = document.querySelector('.date-selector');
    if (!dateSelector || document.getElementById('next-month-btn')) {
      return; // Already added or selector not found
    }
    if (!dateSelector || document.getElementById('prev-month-btn')) {
      return; // Already added or selector not found
    }

    XCCFLog('Adding Next button');

    // Create the button
    const button = document.createElement('button');
    button.id = 'next-month-btn';
    button.className = 'xui-button xui-button-standard xui-button-medium';
    button.style.marginTop = '8px';
    button.textContent = 'Nxt Period';
    button.type = 'button';
    button.tabIndex = 0;

    /*
    XCCFLog('Adding Prev button');
    // Create the button
    const buttonPrev = document.createElement('button');
    button.id = 'prev-month-btn';
    button.className = 'xui-button xui-button-standard xui-button-medium';
    button.style.marginTop = '8px';
    button.textContent = 'Prv Period';
    button.type = 'button';
    button.tabIndex = 0;
    */

    // Add click handler
    button.addEventListener('click', function() {
      XCCFLog('Next Period button clicked');
      
      const fromInput = document.getElementById('report-settings-custom-date-input-from');
      const toInput = document.getElementById('report-settings-custom-date-input-to');
      
      if (!fromInput || !toInput) {
        console.error('Date inputs not found');
        return;
      }

      XCCFLog('Current dates: ' + fromInput.value + ' to ' + toInput.value);

      // Convert current dates to dd/mm/yyyy and add 1 month
      const newFromDate = addOneMonth(fromInput.value);
      const newToDate = addOneMonth(toInput.value);
      
      if (!newFromDate || !newToDate) {
        console.error('Could not parse dates');
        return;
      }
      
      XCCFLog('New dates: ' + newFromDate + ' to ' + newToDate);

      // Set the FROM date and trigger tab
      fromInput.focus();
      fromInput.click();
      
      setTimeout(function() {
        fromInput.value = newFromDate;
        fromInput.dispatchEvent(new Event('input', { bubbles: true }));
        fromInput.dispatchEvent(new Event('change', { bubbles: true }));
        fromInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
        
        // Set the TO date and trigger tab
        setTimeout(function() {
          toInput.focus();
          toInput.click();
          
          setTimeout(function() {
            toInput.value = newToDate;
            toInput.dispatchEvent(new Event('input', { bubbles: true }));
            toInput.dispatchEvent(new Event('change', { bubbles: true }));
            toInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
            toInput.blur();
            
            XCCFLog('Dates updated - please press Update button');
          }, 50);
        }, 100);
      }, 50);
        
        XCCFLog('Dates updated - please press Update button');
      });
/*
    // Add click handler
    buttonPrev.addEventListener('click', function() {
      XCCFLog('Prev Period button clicked');
      
      const fromInput = document.getElementById('report-settings-custom-date-input-from');
      const toInput = document.getElementById('report-settings-custom-date-input-to');
      
      if (!fromInput || !toInput) {
        console.error('Date inputs not found');
        return;
      }

      XCCFLog('Current dates: ' + fromInput.value + ' to ' + toInput.value);

      // Convert current dates to dd/mm/yyyy and add 1 month
      const newFromDate = removeOneMonth(fromInput.value);
      const newToDate = removeOneMonth(toInput.value);
      
      if (!newFromDate || !newToDate) {
        console.error('Could not parse dates');
        return;
      }
      
      XCCFLog('New dates: ' + newFromDate + ' to ' + newToDate);

      // Set the FROM date and trigger tab
      fromInput.focus();
      fromInput.click();
      
      setTimeout(function() {
        fromInput.value = newFromDate;
        fromInput.dispatchEvent(new Event('input', { bubbles: true }));
        fromInput.dispatchEvent(new Event('change', { bubbles: true }));
        fromInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
        
        // Set the TO date and trigger tab
        setTimeout(function() {
          toInput.focus();
          toInput.click();
          
          setTimeout(function() {
            toInput.value = newToDate;
            toInput.dispatchEvent(new Event('input', { bubbles: true }));
            toInput.dispatchEvent(new Event('change', { bubbles: true }));
            toInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
            toInput.blur();
            
            XCCFLog('Dates updated - please press Update button');
          }, 50);
        }, 100);
      }, 50);
        
        XCCFLog('Dates updated - please press Update button');
      });
  */

    // Insert button after the date selector
    const dateRangeTile = document.querySelector('[data-automationid="date-range-tile"]');
    if (dateRangeTile) {
      // Create a wrapper div to hold the button
      const buttonWrapper = document.createElement('div');
      buttonWrapper.style.marginTop = '4px';
      buttonWrapper.appendChild(button);
      //buttonWrapper.appendChild(buttonPrev);

      // Insert after the date selector
      dateSelector.parentNode.insertBefore(buttonWrapper, dateSelector.nextSibling);
      XCCFLog('Next Month button added successfully');
    }
  }

  // Add one month to a date string (handles both "1 May 2024" and "dd/mm/yyyy" formats)
  function addOneMonth(dateStr) {
      const months = {
        'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6,
        'Jul': 7, 'Aug': 8, 'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
      };
      
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const monthDays = [31, 30, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // Using 30 for Feb
      
      let day, month, year;
      
      // Try to parse "1 May 2024" format
      const parts = dateStr.trim().split(' ');
      if (parts.length === 3 && months[parts[1]]) {
        day = parseInt(parts[0]);
        month = months[parts[1]];
        year = parseInt(parts[2]);
      } else {
        // Try dd/mm/yyyy format
        const dateParts = dateStr.trim().split('/');
        if (dateParts.length === 3) {
          day = parseInt(dateParts[0]);
          month = parseInt(dateParts[1]);
          year = parseInt(dateParts[2]);
        } else {
          return null;
        }
      }
      
      if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
      
      // Add 1 to month
      month = month + 1;
      if (month > 12) {
        month = 1;
        year = year + 1;
      }
      
      // Check if day is last day of original month, adjust to last day of new month
      const maxDay = monthDays[month - 1];
      if (day > maxDay) {
        day = maxDay;
      }
      
      // Return in dd/mm/yyyy format
      const dd = String(day).padStart(2, '0');
      const mm = String(month).padStart(2, '0');
      return dd + '/' + mm + '/' + year;
    }


    // Remove one month from a date string (handles both "1 May 2024" and "dd/mm/yyyy" formats)
  function removeOneMonth(dateStr) {
      const months = {
        'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6,
        'Jul': 7, 'Aug': 8, 'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
      };
      
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const monthDays = [31, 30, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // Using 30 for Feb
      
      let day, month, year;
      
      // Try to parse "1 May 2024" format
      const parts = dateStr.trim().split(' ');
      if (parts.length === 3 && months[parts[1]]) {
        day = parseInt(parts[0]);
        month = months[parts[1]];
        year = parseInt(parts[2]);
      } else {
        // Try dd/mm/yyyy format
        const dateParts = dateStr.trim().split('/');
        if (dateParts.length === 3) {
          day = parseInt(dateParts[0]);
          month = parseInt(dateParts[1]);
          year = parseInt(dateParts[2]);
        } else {
          return null;
        }
      }
      
      if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
      
      // Subtract 1 from month
      month = month - 1;
      if (month < 1) {
        month = 12;
        year = year - 1;
      }
      
      // Check if day exceeds the max day of new month, adjust to last day of new month
      const maxDay = monthDays[month - 1];
      if (day > maxDay) {
        day = maxDay;
      }
      
      // Return in dd/mm/yyyy format
      const dd = String(day).padStart(2, '0');
      const mm = String(month).padStart(2, '0');
      return dd + '/' + mm + '/' + year;
    }

  // Initialize next month button for reporting pages
  console.log('Xero Extension: Script loaded, URL is: ' + window.location.href);

  if (window.location.href.includes('reporting.xero.com')) {
    console.log('Xero Extension: On reporting page!');
    XCCFLog('On reporting page, initializing next month button...');

    // Try to add button immediately
    setTimeout(function() {
      console.log('Xero Extension: Attempting to add button...');
      addNextMonthButton();
    }, 2000);

    // Watch for dynamic content changes (Xero uses React/SPA)
    setTimeout(function() {
      const targetNode = document.getElementById('report-settings');
      if (targetNode) {
        console.log('Xero Extension: Found report-settings, setting up observer');
        const observer = new MutationObserver(function(mutations) {
          addNextMonthButton();
        });
        observer.observe(targetNode, { childList: true, subtree: true });
        XCCFLog('MutationObserver setup for reporting page');
      } else {
        console.log('Xero Extension: report-settings not found');
      }
    }, 3000);
  } else {
    console.log('Xero Extension: Not on reporting page');
  }

// Handle messages from popup (e.g., export reporting table)
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    XCCFLog('Export Table listener active');
    if (message.action === 'getReportingTableHtml') {
      XCCFLog('getReportingTableHtml pressed');
      try {
        // Find the reporting table by data-automationid
        const table = document.querySelector('table[data-automationid="report-grid-section-table"]');

        if (!table) {
          XCCFLog('No reporting table found');
          sendResponse({ tableHtml: null });
          return false;
        }

        XCCFLog('Returning reporting table HTML');
        sendResponse({ tableHtml: table.outerHTML });
      } catch (e) {
        XCCFLog('Error extracting table HTML', e);
        sendResponse({ tableHtml: null });
      }
      return true;
    }

    // For other actions, do nothing
    return undefined;
  });

})();
