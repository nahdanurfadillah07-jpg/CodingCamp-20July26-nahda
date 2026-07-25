# Design Document

## Overview

Ledger is a single-page, client-side web app built with plain HTML, CSS, and vanilla JavaScript (no framework, no build step). It uses the browser's LocalStorage API for persistence and Chart.js (loaded via CDN) for the spending-by-category pie chart. The visual language is a "paper receipt" aesthetic: warm paper tones in light mode, a dark surface variant in dark mode, monospace figures for money, and a green/gold accent palette.

## Architecture

```
index.html        Structure/markup, loads css/style.css and js/script.js, pulls Chart.js from CDN
css/style.css      Theming (CSS custom properties) + layout + component styles
js/script.js       All application logic: state, storage, validation, rendering
```

The app follows a simple unidirectional render loop rather than a component framework:

```
User action (submit / delete / sort / toggle)
        │
        ▼
  Mutate in-memory state (transactions / categories / limit / theme)
        │
        ▼
  Persist relevant slice to LocalStorage
        │
        ▼
  render() → renderBalance() + renderList() + renderChart()
```

## Components and Interfaces

### State (module-level variables in script.js)
- `transactions: Array<{id, name, amount, category, date}>`
- `categories: Array<string>` — starts as `["Food", "Transport", "Fun"]`, extendable
- `monthlyLimit: number | null`
- `currentSort: "none" | "amount-desc" | "amount-asc" | "category"`
- `chart: Chart | null` — the Chart.js instance, created once and mutated afterward

### Storage layer
Four LocalStorage keys, each read once at startup and written on the relevant mutation:
- `ledger_transactions` — JSON array of transaction objects
- `ledger_categories` — JSON array of category names
- `ledger_limit` — plain number string
- `ledger_theme` — `"light" | "dark"`

`loadTransactions()` / `loadCategories()` wrap `JSON.parse` in try/catch and fall back to defaults on any error, satisfying the "no crash on malformed data" requirement.

### Form & validation (`handleAddTransaction`)
Reads and trims/parses the three inputs, runs independent checks for name/amount/category, writes per-field error text into the matching `<span class="error-msg">`, and only proceeds to create + persist + reset when all checks pass.

### Custom categories (`toggleCustomCategoryField`)
A single button acts as a two-state toggle: opening the hidden field, or (on second click) committing a trimmed, de-duplicated category name into the `categories` array, persisting it, refreshing the `<select>` options, and pre-selecting the new value.

### Rendering (`render`, `renderBalance`, `renderList`, `renderChart`)
- `renderBalance` computes the all-time total and a current-month subset, then chooses between three summary states: no transactions this month / over limit / within limit.
- `renderList` rebuilds the `<ul>` from `getSortedTransactions()`, restores the shared empty-state `<li>` when the list is empty, and uses `escapeHtml` on user-supplied text before interpolating into `innerHTML`.
- `renderChart` groups totals by category, hides the canvas and shows an empty state when there's no data, and otherwise either updates the existing Chart.js instance in place or constructs a new pie chart, assigning each category a fixed color if it's a default one or a color from a rotating fallback palette otherwise.

### Theme (`applyStoredTheme`, `toggleTheme`)
Theme is expressed as a `data-theme` attribute on `<html>`, which CSS custom properties key off of. The toggle button swaps the attribute, the stored value, and the 🌙/☀️ icon together.

## Data Models

```ts
Transaction {
  id: string        // crypto.randomUUID() when available, else Date.now() string
  name: string
  amount: number     // > 0
  category: string
  date: string        // ISO 8601, set at creation time
}
```

Categories are plain strings; there is no separate category object/model.

## Styling System

CSS custom properties define a semantic palette (`--bg`, `--surface`, `--text`, `--text-soft`, `--border`) that is redefined under `[data-theme="dark"]`, so component styles never branch on theme directly. Category colors are a separate fixed map (`CATEGORY_COLORS` in JS) plus an `EXTRA_COLORS` rotation for user-created categories, keeping the chart legible without needing a theme-aware color system.

## Error Handling

- Storage reads are defensive (try/catch + fallback defaults) so a corrupted or missing LocalStorage value never breaks app startup.
- Form validation is field-scoped: each failure is shown against its own input, and submission is blocked as a whole if any field is invalid.
- User-provided strings (`name`, `category`) are HTML-escaped before being rendered, preventing markup/script injection through transaction data.

## Testing Strategy

- **Unit-level (pure functions):** `getSortedTransactions`, `formatCurrency`, `escapeHtml`, and the storage load/save helpers can be tested in isolation by seeding `transactions`/`categories` and asserting output.
- **DOM/integration:** simulate form submission with valid/invalid inputs and assert error messages, resulting list contents, and LocalStorage writes; simulate delete and sort interactions and assert re-render output; simulate theme toggle and assert `data-theme` and stored value.
- **Visual/manual:** verify chart renders/hides correctly at 0, 1, and multiple categories, and that light/dark theme both remain legible.