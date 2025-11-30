#!/bin/bash
# Package the Xero Cash Coding Filter extension

# Remove old packages
rm -f xero_cash_coding_filter.xpi xero_cash_coding_filter.zip

# Create the XPI (which is just a ZIP file)
zip -r xero_cash_coding_filter.xpi manifest.json content.js styles.css icon.png README.md

# Also create a regular ZIP for submission
cp xero_cash_coding_filter.xpi xero_cash_coding_filter.zip

echo ""
echo "✓ Package created successfully!"
echo ""
echo "Files created:"
echo "  - xero_cash_coding_filter.xpi (for installation)"
echo "  - xero_cash_coding_filter.zip (for Mozilla submission)"
echo ""
echo "To install in Firefox Developer Edition:"
echo "  1. Navigate to about:config"
echo "  2. Set xpinstall.signatures.required to false"
echo "  3. Drag and drop xero_cash_coding_filter.xpi onto Firefox"
echo ""
echo "Or use temporary installation:"
echo "  1. Navigate to about:debugging"
echo "  2. Click 'This Firefox'"
echo "  3. Click 'Load Temporary Add-on'"
echo "  4. Select manifest.json"
echo ""
