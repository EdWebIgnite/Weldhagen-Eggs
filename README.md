# Doornkraal Site A: Daily Production Form (digital)

Plain HTML, CSS and JavaScript. No build step. Open `index.html` in a browser, or serve the folder with any static server.

## Versions

| File | What it is |
| --- | --- |
| `exact.html` | Cell-for-cell copy of the paper form. Prints on A4 landscape. |
| `sections.html` | Same fields grouped into scrollable sections, with a jump bar and running totals. |
| `wizard.html` | Step by step: date and temps, one screen per house, totals check, sign-off. |

All three read and write the same draft (saved in the browser's localStorage), so you can switch between them mid-form.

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
- `css/common.css` shared styles, `css/exact.css` paper form, `css/app.css` sections and step versions

## Branding

Colours, font and logos come from weldhagen.co.za: orange `#ff8300`, navy `#212934`, grey `#f2f3f5`, Roboto Condensed (self-hosted in `assets/fonts`, SIL Open Font License). Colours are set once at the top of `css/common.css`.
