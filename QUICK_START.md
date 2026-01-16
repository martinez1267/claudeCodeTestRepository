# 🚀 Quick Start Guide

## View Your Website Locally

### Method 1: Double-click (Easiest)
1. Find `index.html` in your file explorer
2. Double-click it
3. It will open in your default browser

### Method 2: Live Server (Recommended)
1. Install [Visual Studio Code](https://code.visualstudio.com/)
2. Install the "Live Server" extension
3. Right-click `index.html` → "Open with Live Server"
4. Changes auto-reload!

### Method 3: Python Server
```bash
# Python 3
python -m http.server 8000

# Then open: http://localhost:8000
```

## First Customizations

### 1. Change the Main Color (2 minutes)
Open `styles.css`, find line 7:
```css
--primary-color: #667eea;
```
Change to any color you want! Try:
- `#FF6B6B` (red)
- `#4ECDC4` (teal)
- `#95E1D3` (mint)
- `#F38181` (pink)

### 2. Update Your Name (1 minute)
Open `index.html`, find line 15:
```html
<h1>Martinez<span class="highlight">Tech</span></h1>
```
Replace "Martinez" with your name!

### 3. Add Your Email (1 minute)
Open `index.html`, find line 289:
```html
<p>contact@martineztech.com</p>
```
Replace with your real email!

## Understanding the Files

### `index.html` - The Content
This is where all your text, images, and structure live.
- Change text directly in the HTML tags
- Each `<section>` is a different part of the page

### `styles.css` - The Design
This controls how everything looks.
- Colors are at the top (lines 7-12)
- Find any element by searching (Ctrl+F)
- Change numbers to adjust sizes and spacing

### `script.js` - The Interactivity
This makes things move and respond.
- Don't worry about this yet if you're new!
- Read the comments to understand what's happening

## Common Tasks

### Add a New Portfolio Item
1. Open `index.html`
2. Find `<div class="portfolio-grid">` (around line 116)
3. Copy an existing `<div class="portfolio-item">` block
4. Paste it
5. Change the text and image URL

### Change Section Colors
1. Open `styles.css`
2. Find the section (e.g., `.services`)
3. Change the `background` property

### Hide a Section
1. Open `index.html`
2. Find the section you want to hide
3. Add `style="display: none;"` to the `<section>` tag

Example:
```html
<section id="portfolio" style="display: none;">
```

## Debugging Tips

### Website Looks Broken?
1. Open browser DevTools (Press F12)
2. Click the "Console" tab
3. Look for red error messages
4. Google the error message

### CSS Not Working?
1. Make sure you saved the file
2. Hard refresh: Ctrl+Shift+R (Cmd+Shift+R on Mac)
3. Check for typos in class names

### JavaScript Not Working?
1. Open DevTools Console (F12)
2. Look for red errors
3. Check if you have any syntax errors

## Next Steps

1. ✅ Customize colors and text
2. ✅ Add your real content
3. ✅ Replace placeholder images
4. ✅ Test on mobile (DevTools → Device Toolbar)
5. ✅ Deploy to the internet

## Need Help?

1. Read the comments in the code
2. Check the main README.md
3. Google: "how to [what you want to do] html css"
4. Use ChatGPT or Claude to ask questions about the code

## Pro Tips

- **Always save before refreshing** (Ctrl+S)
- **Make one change at a time** - easier to find problems
- **Keep a backup** - copy files before major changes
- **Use the console** - `console.log()` is your friend
- **Experiment!** - You can't break anything permanently

## Keyboard Shortcuts

### VS Code
- `Ctrl+S` - Save
- `Ctrl+F` - Find
- `Ctrl+/` - Comment/uncomment
- `Alt+Up/Down` - Move line up/down
- `Ctrl+D` - Select next occurrence

### Browser
- `F12` - Open DevTools
- `Ctrl+Shift+R` - Hard refresh
- `Ctrl+Shift+I` - Inspect element
- `Ctrl+Shift+M` - Mobile view toggle

## Common Beginner Mistakes

1. ❌ Forgetting to save files
2. ❌ Not refreshing the browser
3. ❌ Typos in class/id names
4. ❌ Missing closing tags in HTML
5. ❌ Forgetting semicolons in CSS

## Your First Hour Checklist

- [ ] Open the website in browser
- [ ] Change the primary color
- [ ] Update the company name
- [ ] Add your email
- [ ] Test the contact form
- [ ] View on mobile (DevTools)
- [ ] Read through one of the code files
- [ ] Make one small change successfully

## Congratulations!

You're now a web developer! 🎉

Remember: Everyone starts as a beginner. Keep practicing, stay curious, and don't be afraid to break things and learn from mistakes.

Happy coding! 💻✨
