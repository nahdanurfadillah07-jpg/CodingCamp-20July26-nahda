# Ledger — Expense & Budget Visualizer

A simple, mobile-friendly web app for tracking daily spending. Add a transaction, watch your balance update instantly, and check a live pie chart to see where your money's going. Everything is saved right in the browser — no backend, no account, no setup.

Built for the Coding Camp "Expense & Budget Visualizer" assignment.

---

## Features

### Core (MVP)
- Add Transaction form (item name, amount, category) with inline validation
- Scrollable transaction list with delete support
- Total balance that updates automatically, no page reload
- Pie chart of spending by category (via Chart.js), updates live

### Extra (optional challenges)
- Custom categories — add your own instead of just Food / Transport / Fun
- Sort transactions by amount (high→low, low→high) or by category
- Dark / light theme toggle, saved across sessions
- Monthly spending limit with an over-limit warning banner

---

## Tech Stack

| Layer      | Technology                                  |
|------------|----------------------------------------------|
| Structure  | HTML5                                         |
| Styling    | CSS3 (custom properties for theming)          |
| Logic      | Vanilla JavaScript — no frameworks            |
| Chart      | [Chart.js](https://www.chartjs.org/) v4.4.1 (via CDN) |
| Storage    | Browser `localStorage` — 100% client-side     |

No build tools, no package manager, no dependencies to install.

---

## Project Structure

```
expense-visualizer/
├── index.html          # Markup + Chart.js CDN + script link
├── css/
│   └── style.css        # All styling (theming, layout, components)
├── js/
│   └── script.js         # All application logic
├── .kiro/
│   └── specs/            # Requirements / design / task specs
└── README.md
```

> ⚠️ **Important:** the filenames must match exactly what `index.html` references —
> `css/style.css` and `js/script.js`. If you rename either file, update the
> matching `<link>` / `<script>` tag in `index.html` too, or the app will silently
> fail to load (buttons won't respond, nothing will look "broken" on the surface).

---

## How to Run It

### Option 1 — Just open it (fastest)
1. Clone or download the repo.
2. Find `index.html` in File Explorer.
3. Right-click → **Open with** → your browser (Chrome/Edge/Firefox).

That's it — no server, no build step.

### Option 2 — Live Server (recommended while editing)
1. Install the **Live Server** extension in VS Code / Kiro.
2. Right-click `index.html` in the editor → **Open with Live Server**.
3. The app opens at `http://localhost:5500` (or similar) and auto-reloads on save.

```bash
git clone https://github.com/nahdanurfadillah07-jpg/CodingCamp-20July26-nahda.git
```

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| Nothing happens when clicking any button | `js/script.js` isn't loading (404) | Check the filename matches the `<script src="js/script.js">` path exactly, including case |
| Browser console shows `net::ERR_FILE_NOT_FOUND` | Script/CSS path mismatch | Confirm the real file location matches the path in `index.html` |
| Browser console shows `'file:' URLs are treated as unique security origins` | Opened via an in-editor iframe preview instead of a real browser tab | Open `index.html` directly in Chrome/Edge, or use Live Server |
| `localhost:8080` says "refused to connect" | No server is actually running on that port | Either open the file directly (Option 1) or start Live Server properly (Option 2) — don't type a `localhost` URL manually unless a server is running |
| Chart doesn't appear | No transactions yet, or Chart.js CDN blocked (no internet) | Add a transaction; check your internet connection |

If you still see red errors after trying the above, open DevTools (`F12`) → **Console** tab and check the exact error message — it almost always points straight at the cause.

---

## Notes

- All data is stored locally in your browser via `localStorage`. Clearing your browser storage clears your transactions, categories, limit, and theme preference too.
- Nothing is sent over the network except the Chart.js library itself (loaded from a CDN).
- Live demo: _add your GitHub Pages link here_