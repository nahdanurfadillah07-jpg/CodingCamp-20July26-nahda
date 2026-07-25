# Implementation Plan: Ledger — Expense & Budget Visualizer

## Overview

Implement a zero-setup, client-side SPA using plain HTML, CSS, and Vanilla JavaScript.
All logic lives in `js/script.js`, all styles in `css/style.css`, and the DOM skeleton in
`index.html`. Chart.js v4 is loaded via CDN. Data is persisted to `localStorage` on every
mutation across four keys (`ledger_transactions`, `ledger_categories`, `ledger_limit`,
`ledger_theme`). The implementation order follows the natural dependency chain: HTML
scaffold → CSS → JS foundation → storage → categories → validation → transactions →
limit/summary → rendering → chart → theme → event wiring → bootstrap.

---

## Tasks

- [x] 1. Scaffold `index.html` with full DOM structure
  - Create `index.html` with `<!DOCTYPE html>`, `<html lang="en">`, `<head>` (charset, viewport, title, `css/style.css` link), and `<body>`
  - Add `<div class="app">` containing:
    - `<header class="app-header">` with `.brand` (mark + `<h1>`) and `#themeToggle` button holding `#themeIcon`
    - `<section class="balance-card">` with `#totalBalance` and `#monthlySummary`
    - `<section class="card">` containing `#transactionForm` with: `#itemName` + `#itemNameError`, `#amount` + `#amountError`, `#category` select (Food/Transport/Fun) + `#categoryError`, hidden `#customCategoryField` with `#customCategory`, `#addCategoryBtn` toggle, `#limitInput`, and a submit button
  - Add `<section class="grid">` with two `.card` children: one holding `#sortSelect` + `#transactionList` (with `#emptyState` placeholder `<li>`), the other holding `#spendingChart` canvas + `#chartEmptyState` placeholder
  - Load Chart.js from CDN, then `<script src="js/script.js"></script>`, at the end of `<body>`
  - _Requirements: 1.1, 3.1, 5.1, 6.1, 9.2_

- [x] 2. Implement `css/style.css` — full visual rules
  - [x] 2.1 Define CSS custom properties and reset
    - Declare `:root` variables for the "paper receipt" palette: `--paper`, `--ink`, `--green`, `--green-dark`, `--red`, `--gold`, plus semantic aliases `--bg`, `--surface`, `--text`, `--text-soft`, `--border`
    - Declare per-category variables: `--food`, `--transport`, `--fun`, `--extra1`, `--extra2`
    - Apply `* { box-sizing: border-box; }` and `body` defaults (font-family, background, color, transition)
    - _Requirements: 10.1, 13.1_

  - [x] 2.2 Implement `[data-theme="dark"]` overrides and theme transition
    - Redefine `--bg`, `--surface`, `--text`, `--text-soft`, `--border`, `--paper-raised` under `[data-theme="dark"]`
    - Add `transition: background 0.25s ease, color 0.25s ease` on `body` so theme switches animate smoothly
    - _Requirements: 10.1, 10.2_

  - [x] 2.3 Implement responsive grid layout
    - Style `.app` with `max-width: 900px`, `margin: 0 auto`, padding
    - Style `.grid` as single-column by default
    - Add `@media (min-width: 720px) { .grid { grid-template-columns: 1fr 1fr; } }`
    - _Requirements: 12.1, 12.2_

  - [x] 2.4 Style header, balance card, and cards
    - Style `.app-header` as a flex row with brand mark + toggle button
    - Style `.balance-card` with `--green-dark` background, centered text, monospace `.balance-amount`
    - Style `.balance-sub.over-limit` with a distinct warning color (`#ffb4a3`) and bold weight
    - Style `.card` with surface background, border, radius, padding
    - _Requirements: 3.1, 8.1, 8.3_

  - [x] 2.5 Style form fields, error spans, custom-category link button, and submit button
    - Style `.field` inputs/select with border, radius, padding, focus outline (`--gold`)
    - Style `.error-msg` as always-reserved-height red text below each field
    - Style `.link-btn` (custom category toggle) as an underlined text button
    - Style `.submit-btn` with `--green` background and `--green-dark` hover state
    - _Requirements: 1.3, 1.4, 1.5, 2.1_

  - [x] 2.6 Style transaction list, sort select, and delete button
    - Style `.transaction-list` with `max-height: 340px; overflow-y: auto`
    - Style `.transaction-item` as a flex row with dashed bottom border, `.t-name`, monospace `.t-amount`, pill-shaped `.t-category`
    - Style `.delete-btn` with `--red` outline and inverted hover state
    - Style `.empty-state` as centered muted text
    - _Requirements: 5.1, 5.2, 6.1_

  - [x] 2.7 Style chart card
    - Constrain `canvas#spendingChart` with `max-height: 280px`
    - Reuse `.empty-state` styling for `#chartEmptyState`
    - _Requirements: 9.1, 9.3_

- [x] 3. Implement `js/script.js` — Constants, State, DOM refs, and utils
  - [x] 3.1 Define storage keys and category color maps
    - Declare `STORAGE_KEY = "ledger_transactions"`, `CATEGORY_KEY = "ledger_categories"`, `LIMIT_KEY = "ledger_limit"`, `THEME_KEY = "ledger_theme"`
    - Declare `CATEGORY_COLORS = { Food: "#2f8f5b", Transport: "#2f6fa0", Fun: "#c9772f" }` and `EXTRA_COLORS` fallback palette array for custom categories
    - _Requirements: 6.5, 9.5_

  - [x] 3.2 Declare module-level state
    - `let transactions = loadTransactions()`, `let categories = loadCategories()`, `let monthlyLimit = Number(localStorage.getItem(LIMIT_KEY)) || null`, `let currentSort = "none"`, `let chart = null`
    - _Requirements: 4.3_

  - [x] 3.3 Cache DOM references
    - Query and cache all required element handles: form, `itemNameInput`, `amountInput`, `categorySelect`, `limitInput`, `addCategoryBtn`, `customCategoryField`, `customCategoryInput`, `transactionList`, `emptyState`, `chartEmptyState`, `totalBalanceEl`, `monthlySummaryEl`, `sortSelect`, `themeToggle`, `themeIcon`
    - _Requirements: 1.1, 5.1, 8.1_

  - [x] 3.4 Implement `formatCurrency` and `escapeHtml`
    - Implement `formatCurrency(n)` as `"$" + Number(n).toFixed(2)`
    - Implement `escapeHtml(str)` via a throwaway `<div>`'s `textContent`/`innerHTML` roundtrip
    - _Requirements: 8.1, 11.1_

  - [ ]* 3.5 Write property test for `escapeHtml` (Property 8)
    - **Property 8: XSS escapeHtml transformation**
    - Use `fc.string()` including strings with `<`, `>`, `&`, `"`, `'`
    - Assert the returned string contains no raw `<script>`-style tags and round-trips safely into `innerHTML`
    - **Validates: Requirements 11.1, 11.2**

- [x] 4. Implement storage layer
  - [x] 4.1 Implement `loadTransactions` / `saveTransactions`
    - `loadTransactions()`: wraps `JSON.parse(localStorage.getItem(STORAGE_KEY))` in `try/catch`, returns `[]` on `null` or any parse error
    - `saveTransactions()`: `localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))`
    - _Requirements: 4.1, 4.4_

  - [x] 4.2 Implement `loadCategories` / `saveCategories`
    - `loadCategories()`: parses `CATEGORY_KEY`, falls back to `["Food", "Transport", "Fun"]` if empty/missing/malformed
    - `saveCategories()`: `localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories))`
    - _Requirements: 4.2, 4.4_

  - [ ]* 4.3 Write property test for LocalStorage round-trip (Property 3)
    - **Property 3: Transaction storage round-trip**
    - Generate arrays of valid transaction objects, call `saveTransactions()` then `loadTransactions()`, assert deep equality
    - **Validates: Requirements 4.1, 4.3**

  - [ ]* 4.4 Write property test for corrupt storage fallback (Property 4)
    - **Property 4: Corrupt storage fallback**
    - Manually set `localStorage[STORAGE_KEY]` / `[CATEGORY_KEY]` to invalid JSON strings, call the loaders, assert safe defaults are returned without throwing
    - **Validates: Requirements 4.4**

- [x] 5. Implement category management
  - [x] 5.1 Implement `populateCategoryOptions`
    - Clears `categorySelect`, rebuilds one `<option>` per entry in `categories`
    - _Requirements: 2.2_

  - [x] 5.2 Implement `toggleCustomCategoryField`
    - On open: remove `hidden` from `customCategoryField`, focus `customCategoryInput`, change button label to "Use existing category instead"
    - On commit: trim `customCategoryInput.value`; if non-empty and not already in `categories`, push it, `saveCategories()`, `populateCategoryOptions()`, select the new value; then hide the field, clear the input, and restore the button label
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ]* 5.3 Write property test for category dedup (Property 5)
    - **Property 5: Custom category dedup**
    - Generate a starting `categories` array and a candidate name; assert the name is only appended when it's non-empty and not already present, and never appears twice
    - **Validates: Requirements 2.3**

- [x] 6. Implement form validation and transaction creation
  - [x] 6.1 Implement `showError` / `clearErrors`
    - `showError(id, msg)`: sets `textContent` on the matching error `<span>`
    - `clearErrors()`: clears `itemNameError`, `amountError`, `categoryError` at the start of every submit attempt
    - _Requirements: 1.3, 1.4, 1.5, 1.8_

  - [x] 6.2 Implement `handleAddTransaction`
    - `e.preventDefault()`, `clearErrors()`
    - Read + trim `itemNameInput.value`, `parseFloat(amountInput.value)`, `categorySelect.value`
    - Validate: name non-empty → else `showError("itemNameError", ...)`; amount is a number `> 0` → else `showError("amountError", ...)`; category selected → else `showError("categoryError", ...)`
    - If any check fails, return without saving
    - If all pass: push `{ id, name, amount, category, date: new Date().toISOString() }` using `crypto.randomUUID()` (fallback to `Date.now()` string), `saveTransactions()`, `form.reset()`, `populateCategoryOptions()`, `render()`
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 6.3 Write property test for validator correctness (Property 1)
    - **Property 1: Validator accepts iff all fields are valid**
    - Generate `fc.string()` names, `fc.float()` amounts, `fc.option(...)` categories
    - Assert a transaction is created only when name is non-empty, amount `> 0`, and category is selected
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.5**

  - [ ]* 6.4 Write property test for transaction shape (Property 2)
    - **Property 2: Transaction creation shape**
    - Assert `id` is a non-empty unique string, `name` matches the trimmed input, `amount` matches the parsed float, `date` is valid ISO 8601
    - **Validates: Requirements 1.6, 1.7**

- [x] 7. Implement `deleteTransaction` and sorting
  - [x] 7.1 Implement `deleteTransaction(id)`
    - `transactions = transactions.filter(t => t.id !== id)`, `saveTransactions()`, `render()`
    - _Requirements: 6.2, 6.3_

  - [x] 7.2 Implement `getSortedTransactions`
    - Clone `transactions`, then branch on `currentSort`: `"amount-desc"` → sort descending by amount; `"amount-asc"` → ascending; `"category"` → `localeCompare` on category; default → original order
    - _Requirements: 7.2, 7.3, 7.4, 7.5_

  - [ ]* 7.3 Write property test for sort correctness (Property 6)
    - **Property 6: Sort order correctness**
    - Generate random transaction arrays; assert each sort mode produces a correctly ordered array without dropping or duplicating items
    - **Validates: Requirements 7.2, 7.3, 7.4**

- [ ] 8. Checkpoint — Core logic complete
  - Verify constants, state, DOM refs, utils, storage, category management, validation, transaction creation, delete, and sort are all defined and syntactically correct before proceeding to rendering and chart.
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement rendering
  - [x] 9.1 Implement `renderBalance`
    - Compute `total` via `reduce`, set `totalBalanceEl.textContent = formatCurrency(total)`
    - Filter `transactions` to the current month/year via `new Date(t.date)` comparison, compute `monthTotal`
    - Branch: empty month → "No transactions yet this month"; over limit → `⚠ Over monthly limit: ...` with `.over-limit` class; else → `"N transaction(s) this month · $X of $limit"`
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 8.1, 8.2_

  - [x] 9.2 Implement `renderList`
    - Clear `transactionList`, get `getSortedTransactions()`
    - If empty: re-append the shared `#emptyState` `<li>` and return
    - Otherwise: build one `<li class="transaction-item">` per transaction via template string, using `escapeHtml(t.name)` / `escapeHtml(t.category)` and `formatCurrency(t.amount)`, with a `.delete-btn[data-id]`
    - After appending, attach a click listener to every `.delete-btn` calling `deleteTransaction(btn.dataset.id)`
    - _Requirements: 5.1, 5.2, 5.4, 6.1, 11.1_

  - [ ]* 9.3 Write property test for list render order (Property 7)
    - **Property 7: List render order matches sorted order**
    - After `renderList()` with a given `currentSort`, assert the DOM order of `.transaction-item` matches `getSortedTransactions()` order
    - **Validates: Requirements 5.1, 7.1**

  - [x] 9.4 Implement `renderChart`
    - If `transactions.length === 0`: hide canvas, show `#chartEmptyState`, destroy existing `chart` if present, set `chart = null`, return
    - Otherwise: show canvas, hide empty state; group totals into `totalsByCategory`; derive `labels`, `data`, and `colors` (via `CATEGORY_COLORS` or `EXTRA_COLORS[i % length]` for unknown categories)
    - If `chart` exists: mutate `chart.data.labels`/`datasets[0].data`/`backgroundColor` in place, call `chart.update()`
    - Else: construct `new Chart(canvas, { type: "pie", ... })` with `legend.position: "bottom"` and assign to `chart`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 9.5 Write property test for category aggregation invariant (Property 9)
    - **Property 9: Category totals sum to grand total**
    - Generate random transaction arrays; assert the sum of `renderChart`'s per-category totals equals `renderBalance`'s all-time total
    - **Validates: Requirements 9.1**

  - [x] 9.6 Implement `render` orchestrator
    - `render()` calls `renderBalance()`, `renderList()`, `renderChart()` in that order
    - _Requirements: 3.2, 5.1, 9.2_

- [x] 10. Implement theme toggle
  - [x] 10.1 Implement `applyStoredTheme`
    - Read `THEME_KEY` (default `"light"`), set `data-theme` attribute on `<html>`, set `themeIcon.textContent` to 🌙 or ☀️ accordingly
    - _Requirements: 10.3_

  - [x] 10.2 Implement `toggleTheme`
    - Read current `data-theme`, flip it, write it back to `<html>`, persist to `localStorage`, update `themeIcon`
    - _Requirements: 10.1, 10.2_

- [x] 11. Implement `init()` and wire all event listeners
  - [x] 11.1 Wire form, category, sort, theme, and limit events
    - `form.addEventListener("submit", handleAddTransaction)`
    - `addCategoryBtn.addEventListener("click", toggleCustomCategoryField)`
    - `sortSelect.addEventListener("change", e => { currentSort = e.target.value; render(); })`
    - `themeToggle.addEventListener("click", toggleTheme)`
    - `limitInput.addEventListener("change", () => { monthlyLimit = ...; localStorage.setItem(LIMIT_KEY, ...); render(); })`
    - _Requirements: 3.1, 7.1, 10.1_

  - [x] 11.2 Implement `init()` and bootstrap call
    - `init()`: calls `populateCategoryOptions()`, `applyStoredTheme()`, pre-fills `limitInput` if a limit is stored, wires all listeners from 11.1, then calls `render()`
    - Call `init()` unconditionally at the bottom of `script.js`
    - _Requirements: 4.3, 10.3_

- [ ] 12. Final checkpoint — Manual verification pass
  - Add a transaction → list, balance, and chart all update without reload
  - Delete the only transaction → empty states reappear on both list and chart, balance shows `$0.00`
  - Enter `<script>alert(1)</script>` as an item name → renders as inert escaped text, not executed
  - Set a monthly limit below the current month's total → over-limit warning appears with correct styling
  - Toggle theme, reload the page → theme, transactions, categories, and limit all persist
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional property tests and can be skipped for a faster MVP pass — the shipped app itself has no test dependency.
- The design uses plain JavaScript (no TypeScript, no build tools); all code lives directly in `js/script.js`.
- Property tests (P1–P9) assume **fast-check** (`fc`), loaded only in a test environment.
- `escapeHtml` (task 3.4) must exist before `renderList` (task 9.2) since rendering depends on it.
- `render()` (task 9.6) must be defined before `handleAddTransaction`/`deleteTransaction`/event listeners call it — function hoisting or declaration order must allow this.
- Checkpoints at tasks 8 and 12 provide incremental validation before rendering work begins and after the full app is wired up.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["3.1", "3.2", "3.3"] },
    { "id": 1, "tasks": ["2.1", "3.4", "4.1", "4.2"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.5", "4.3", "4.4", "5.1"] },
    { "id": 3, "tasks": ["2.4", "2.5", "5.2", "5.3", "6.1"] },
    { "id": 4, "tasks": ["2.6", "6.2", "6.3", "6.4"] },
    { "id": 5, "tasks": ["2.7", "7.1", "7.2", "7.3"] },
    { "id": 6, "tasks": ["9.1", "9.2", "9.3"] },
    { "id": 7, "tasks": ["9.4", "9.5"] },
    { "id": 8, "tasks": ["9.6", "10.1", "10.2"] },
    { "id": 9, "tasks": ["11.1"] },
    { "id": 10, "tasks": ["11.2"] }
  ]
}
```