// remove-redo.js - Content script for ViewTransaction pages
console.log('XERO REMOVE & REDO: Script loaded');

// Wait for page to be fully loaded
function waitForElement(selector, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const checkElement = () => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
      } else if (Date.now() - startTime > timeout) {
        reject(new Error(`Timeout waiting for element: ${selector}`));
      } else {
        setTimeout(checkElement, 100);
      }
    };
    
    checkElement();
  });
}

// Main function to process the transaction
async function processRemoveRedo() {
  try {
    console.log('XERO REMOVE & REDO: Starting process...');
    
    // Wait a bit for page to fully load
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 1: Click on #paymentOptions or #ext-gen18 to show options
    let optionsButton = document.querySelector('#paymentOptions #ext-gen18');
    if (!optionsButton) {
      optionsButton = document.querySelector('#ext-gen18');
    }
    if (!optionsButton) {
      optionsButton = document.querySelector('#paymentDT');
    }
    
    if (!optionsButton) {
      throw new Error('Could not find options button');
    }
    
    console.log('XERO REMOVE & REDO: Clicking options button...');
    optionsButton.click();
    
    // Wait for dropdown to appear
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Step 2: Find and click "Remove & Redo" link
    const links = document.querySelectorAll('a[onclick*="Bank.DeleteTransaction"]');
    let removeRedoLink = null;
    
    for (const link of links) {
      if (link.textContent.includes('Remove') && link.textContent.includes('Redo')) {
        removeRedoLink = link;
        break;
      }
    }
    
    if (!removeRedoLink) {
      throw new Error('Could not find Remove & Redo link');
    }
    
    console.log('XERO REMOVE & REDO: Clicking Remove & Redo...');
    
    // Set up listener for page unload (indicates successful deletion)
    let pageUnloaded = false;
    const unloadHandler = () => {
      pageUnloaded = true;
    };
    window.addEventListener('beforeunload', unloadHandler);
    
    // Click the link
    removeRedoLink.click();
    
    // Wait for page to start reloading
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if page is unloading/reloading
    if (pageUnloaded || document.readyState === 'loading') {
      console.log('XERO REMOVE & REDO: Transaction removed successfully');
      // Notify background script
      browser.runtime.sendMessage({ 
        action: 'transactionProcessed' 
      }).catch(err => {
        console.error('Error sending message:', err);
      });
    } else {
      // If page didn't reload, still consider it done
      console.log('XERO REMOVE & REDO: Process completed (no reload detected)');
      browser.runtime.sendMessage({ 
        action: 'transactionProcessed' 
      }).catch(err => {
        console.error('Error sending message:', err);
      });
    }
    
  } catch (error) {
    console.error('XERO REMOVE & REDO: Error:', error);
    browser.runtime.sendMessage({ 
      action: 'processingError',
      error: error.message 
    }).catch(err => {
      console.error('Error sending error message:', err);
    });
  }
}

// Check if we're on a ViewTransaction page
if (window.location.href.includes('/Bank/ViewTransaction.aspx')) {
  console.log('XERO REMOVE & REDO: On ViewTransaction page, starting process...');
  
  // Wait for page to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processRemoveRedo);
  } else {
    processRemoveRedo();
  }
}