# FindIt – Virtual Lost & Found Board

A complete, mobile-friendly web app for schools and colonies to report, browse, and reunite lost and found items.

## How to run

1. Open `findit/index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
   - **No server or build step required** — it runs entirely in the browser.
   - Double-click the file, or drag it into a browser tab.

2. All data is stored in `localStorage`. Nothing is sent to a server.

## File structure

```
findit/
├── index.html          Main app (all pages in one file)
├── css/
│   └── styles.css      All styles – layout, components, responsive
└── js/
    ├── data.js         Storage layer, seed data, utility functions
    ├── ui.js           Reusable UI: cards, modals, toasts, form helpers
    └── app.js          Navigation, page logic, event wiring
```

## Features

- **Report**: Post Lost or Found items with photo, category, location, date, description.
- **Browse**: Live search + type/category filters across all active items.
- **Claim**: "This is Mine" flow with private contact — never shown publicly.
- **Return**: Mark items as returned; they move to the Returned archive.
- **Stats**: Live counters on the home page.
- **Responsive**: Works on mobile and desktop.

## Testing checklist

| Action | Where |
|---|---|
| Post a Lost item | Report Item page |
| Post a Found item with photo | Report Item page |
| Search by keyword | Browse Items |
| Filter by Lost / Found / Category | Browse Items |
| Click "This is Mine" on a Found card | Browse Items |
| View claims on a Found card | Browse Items → claims chip |
| Mark an item as Returned | Browse Items → "Mark Returned" |
| Check the returned archive | Returned page |

## Clearing data

Open browser DevTools → Application → Local Storage → delete the `findit_items` and `findit_claims` keys to reset to seed data on next load.
