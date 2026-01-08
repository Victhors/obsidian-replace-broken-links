# Replace Broken Links - Obsidian Plugin

An Obsidian plugin that helps clean your graph view by removing brackets from broken links.

## 🎯 Functionality

This plugin scans your entire vault looking for wiki links (`[[link]]`) that point to notes that don't exist. When it finds these "broken links", it removes the brackets, turning them into plain text.

### Why use it?

- **Cleans the Graph View**: Removes those gray dots that appear for notes that don't exist
- **Preserves content**: The text of the links is preserved, only the brackets are removed
- **Respects aliases**: If the link has an alias (`[[note|alias]]`), the plugin keeps the alias

## 🚀 How to use

1. Run the "Replace all broken links" command from the command palette (Ctrl/Cmd + P)
2. Or click the broken link icon in the sidebar
3. A modal window will show all broken links found
4. Click "Replace All" to confirm the replacement

## 📋 Example

**Before:**
```markdown
This is a [[broken link]] that will be fixed.
This is another [[nonexistent note|alternative text]].
```

**After:**
```markdown
This is a broken link that will be fixed.
This is another alternative text.
```

## ⚙️ Installation

### Manual

1. Download the files `main.js`, `manifest.json` and `styles.css`
2. Create a `replace-broken-links` folder in `.obsidian/plugins/`
3. Copy the files to this folder
4. Restart Obsidian
5. Enable the plugin in Settings → Community Plugins

### For Development

1. Clone this repository into the `.obsidian/plugins/` folder of your vault
2. Run `npm install`
3. Run `npm run dev` for automatic compilation
4. Reload Obsidian

## 🔧 Development

```bash
# Install dependencies
npm install

# Development mode (watch mode)
npm run dev

# Production build
npm run build
```

## 📝 Notes

- The plugin performs a full vault scan each time it runs
- Always backup before running bulk operations
- Links are replaced permanently

## 📜 License

MIT

## 🤝 Contributions

Contributions are welcome! Feel free to open issues or pull requests.