# Installing Xero Cash Coding Filter on Chrome

This is the Chrome version of the Xero Cash Coding Filter extension, using Manifest V3.

## Installation Instructions

### Method 1: Load Unpacked Extension (Development Mode)

1. **Download the Extension**
   - Download or clone this repository
   - Extract the files to a folder on your computer

2. **Open Chrome Extensions Page**
   - Open Chrome browser
   - Navigate to `chrome://extensions/`
   - Or click the three dots menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked" button
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

5. **Verify Installation**
   - Navigate to https://go.xero.com/Bank/FastCoding.aspx
   - You should see the filter row and "Load all" button appear

### Method 2: Package as .crx (For Distribution)

1. **Package the Extension**
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Pack extension"
   - Select the extension folder
   - Chrome will create a .crx file and a .pem key file

2. **Install the .crx File**
   - Drag and drop the .crx file onto the Chrome extensions page
   - Click "Add extension" when prompted

## Features

- **Filter Row**: Adds input fields to filter transactions by Payee, Reference, and Description
- **Account Filter**: "Has value" checkbox to show only coded transactions
- **Clear Button**: Quickly clear all filters
- **Load All Button**: Load all transactions at once (with progress indicator for large datasets)
- **Scroll Fix**: Improved scrolling behavior in the transaction grid

## Differences from Firefox Version

This Chrome version uses Manifest V3, which includes:
- `manifest_version: 3` instead of 2
- `host_permissions` instead of `permissions` for URL access
- All other functionality remains the same

## Troubleshooting

### Extension Not Working
- Make sure you're on the correct Xero page: https://go.xero.com/Bank/FastCoding.aspx
- Check the Chrome console (F12) for any error messages
- Try reloading the extension from chrome://extensions/

### Filters Not Appearing
- Wait a few seconds for the page to fully load
- Check that the extension is enabled in chrome://extensions/
- Refresh the Xero page

## Support

For issues or questions, please visit the GitHub repository.

---

**Note**: This extension is not affiliated with or endorsed by Xero Limited.
