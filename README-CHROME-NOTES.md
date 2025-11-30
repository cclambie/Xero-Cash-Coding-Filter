# Chrome Extension Version Notes

## Changes for Chrome Compatibility

### Manifest V3 Migration
The Chrome version uses Manifest V3, which is the current standard for Chrome extensions.

**Key Changes:**
1. `manifest_version`: Changed from 2 to 3
2. `permissions`: URL permissions moved to `host_permissions`
3. Added `fix.css` for improved scroll behavior

### File Structure
```
xero-cash-coding-filter/
├── manifest.json          (Manifest V3)
├── content.js            (No changes needed - compatible with both)
├── styles.css            (Original styles)
├── fix.css               (New - scroll behavior fixes)
├── icon.png              (Extension icon)
├── icon.svg              (Vector icon)
├── INSTALL-CHROME.md     (Chrome installation instructions)
└── README.md             (General documentation)
```

### Compatibility Notes

**What Works the Same:**
- All filtering functionality
- Load all button
- Account "Has value" filter
- Clear button
- Progress indicators

**What's Different:**
- Installation process (see INSTALL-CHROME.md)
- Manifest format (V3 vs V2)
- Permission declarations

### Testing Checklist

- [ ] Extension loads in Chrome
- [ ] Filter row appears on Xero Cash Coding page
- [ ] Text filters work (Payee, Reference, Description)
- [ ] Account "Has value" checkbox works
- [ ] Clear button clears all filters
- [ ] Load all button works
- [ ] Progress modal appears for large datasets
- [ ] Scrolling behavior is smooth
- [ ] No console errors

### Future Enhancements

Potential improvements for the Chrome version:
- Options page for customization
- Keyboard shortcuts
- Export filtered results
- Save filter presets
- Dark mode support

---

Generated: November 30, 2025
