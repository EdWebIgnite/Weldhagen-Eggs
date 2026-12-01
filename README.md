# Doornkraal Site A: Daily Production Form (digital)

Plain HTML, CSS and JavaScript. No build step. Open `index.html` in a browser, or serve the folder with any static server.

## Open and edit in VS Code (with a live preview)

1. Clone the repository and switch to the working branch:
   `git clone https://github.com/edwebignite/weldhagen-eggs.git`, then `git checkout ccr-801b1ef2-1k6kjg`
   (or unzip the project folder).
2. In VS Code choose **File > Open Folder...** and open it. Accept the recommended extensions.
3. **Preview inside VS Code:** right-click `index.html` and choose **Show Preview** (Live Preview by Microsoft).
   Drag the preview tab to the right so code and page sit side by side. It refreshes every time a file is saved,
   including when Claude in VS Code edits a file.
4. **Preview in a browser, phone or tablet:** click **Go Live** (Live Server) in the bottom bar. It opens
   `http://127.0.0.1:5500`. On a phone or tablet on the same Wi-Fi, open `http://<your PC's IP>:5500`
   (find the IP with `ipconfig` on Windows). Windows may ask to allow access through the firewall.

### Mark mode (point at things for Claude)

On a local preview a small **MARK** tab shows on the left edge of every page (`js/devmark.js`).
Tap it (or press **Alt+Shift+M**), then tap any element. A reference with the page, element, selector and the
CSS rules that style it is copied; paste it into the Claude chat and say what to change. Hold **Shift** while
tapping to mark several in a row, **Esc** to stop. It never shows on a hosted site.

### Where to find things

| What | File |
| --- | --- |
| Colours, fonts, header, number pad, orange glass buttons | `css/common.css` (buttons at the very bottom) |
| Daily form, Easy and Checklist screens | `css/easy.css` |
| Phone and tablet sizes (all pages) | `css/responsive.css` |
| Paper form layout | `css/exact.css` |
| Sections and Step by step layouts | `css/app.css` |
| Questions and wording (easy versions) | `js/easy-core.js` |
| Maths, saving, numpad, signatures | `js/core.js` |

## Versions

| File | What it is |
| --- | --- |
| `exact.html` | Cell-for-cell copy of the paper form. Prints on A4 landscape. |
| `sections.html` | Same fields grouped into scrollable sections, with a jump bar and running totals. |
| `wizard.html` | Step by step: date and temps, one screen per house, totals check, sign-off. |
| `easy.html` | Easy: one plain question per screen, pictures, big keypad and +/- buttons, English or Afrikaans. |
| `checklist.html` | Easy checklist: big tiles (date, each house, temps, sign-off) that turn green when done, any order. |

All five read and write the same draft (saved in the browser's localStorage), so you can switch between them mid-form.

## Maths

From the completed example sheet:

- 1 tray = 30 eggs
- 1 stack = 6 trays = 180 eggs
- 1 five-tier pallet = 60 stacks = 10 800 eggs
- Sub-total = pallets x 10 800 + stacks x 180 + trays x 30 + eggs
- Totals row carries over like the paper: every 30 loose eggs become a tray, 6 trays a stack, 60 stacks a pallet
- All Eggs Total = Normal sub-total + Farm Undergrade sub-total

## Files

- `js/core.js` state, saving, maths, numpad, signature pad, shared field builders
- `js/exact.js`, `js/sections.js`, `js/wizard.js` page layouts
- `js/easy-core.js` easy versions: English/Afrikaans text, pictures and questions (the number pop-up is in `js/core.js`)
- `js/easy.js`, `js/checklist.js` the two easy layouts, `css/easy.css` their styles
- `css/common.css` shared styles, `css/exact.css` paper form, `css/app.css` sections and step versions

## Branding

Suikerboschfontein look (from weldhagen.co.za/suikerboschfontein): Suikerboschfontein logo in the header (`assets/suikerboschfontein-lockup-on-dark.png`), the hen-photo banner with a see-through orange title on the landing page (`assets/suikerboschfontein-hero.webp`) followed by a band with the full logo on the speckled shell texture (`assets/shell-background.webp`), a black footer naming the Weldhagen Boerdery group, and a hen favicon. Styles are at the very bottom of `css/common.css`.


Colours, font and logos come from weldhagen.co.za: orange `#ff8300`, navy `#212934`, grey `#f2f3f5`, Roboto Condensed (self-hosted in `assets/fonts`, SIL Open Font License). Colours are set once at the top of `css/common.css`.
