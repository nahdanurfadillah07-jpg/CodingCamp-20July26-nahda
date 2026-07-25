# Requirements Document

## Introduction

Ledger is a client-side expense and budget visualizer built with plain HTML, CSS, and Vanilla JavaScript. It lets a user record transactions with a name, amount, and category (including custom categories they define themselves), track spending against an optional monthly limit, browse and sort a transaction list, delete entries, and view a live pie chart of spending by category. The interface supports a light and dark theme. All data is persisted client-side via the browser's LocalStorage API — there is no backend, account system, or network request involved.

---

## Glossary

- **App**: The Ledger single-page web application.
- **Transaction**: A single spending record consisting of an Item_Name, an Amount, a Category, a unique id, and a creation timestamp.
- **Item_Name**: A non-empty text string identifying what was purchased.
- **Amount**: A decimal number greater than 0 representing the monetary value of a Transaction, stored and displayed in USD.
- **Category**: A text label used to classify a Transaction. The App ships with three defaults — `Food`, `Transport`, `Fun` — and supports user-defined Custom_Categories.
- **Custom_Category**: A Category name added by the user through the "+ Add custom category" control, appended to the selectable Category list.
- **Monthly_Limit**: An optional user-defined numeric ceiling on spending for the current calendar month.
- **Transaction_List**: The scrollable UI panel displaying all recorded Transactions.
- **Balance_Card**: The UI element at the top of the App displaying the running total of all Transaction amounts and the current-month summary.
- **Spending_Chart**: The Chart.js pie chart visualizing total spending aggregated by Category.
- **LocalStorage**: The browser's `window.localStorage` API used for client-side persistence.
- **Form**: The input form containing the Item_Name, Amount, and Category fields, the Custom_Category control, the Monthly_Limit field, and the submit button.
- **Validator**: The client-side logic that checks Form field values on submission.
- **Theme**: The visual mode of the App, either `light` or `dark`.

---

## Requirements

### Requirement 1: Add Transaction via Form

**User Story:** As a user, I want to fill in a form with an item name, amount, and category, so that I can record a new expense.

#### Acceptance Criteria

1. THE Form SHALL contain an Item_Name text field, an Amount numeric field, a Category dropdown, and a submit button.
2. WHEN the submit button is activated, THE Validator SHALL check that the Item_Name field is non-empty (after trimming whitespace), that the Amount field contains a number greater than 0, and that a Category is selected.
3. IF the Item_Name field is empty on submission, THEN THE Validator SHALL display "Item name is required." below the Item_Name field and prevent the Transaction from being saved.
4. IF the Amount field is empty, not a number, or not greater than 0 on submission, THEN THE Validator SHALL display "Enter a valid amount greater than 0." below the Amount field and prevent the Transaction from being saved.
5. IF the Category field has no selection on submission, THEN THE Validator SHALL display "Please select a category." below the Category field and prevent the Transaction from being saved.
6. WHEN all fields pass validation, THE App SHALL create a Transaction record with a generated unique id, the trimmed Item_Name, the parsed Amount, the selected Category, and the current date/time as an ISO 8601 timestamp.
7. WHEN a Transaction is successfully saved, THE App SHALL persist the updated Transaction array to LocalStorage and reset the Form to its default empty state.
8. WHEN the Form is submitted again, THE Validator SHALL clear any error messages from the previous submission attempt before re-validating.

---

### Requirement 2: Custom Categories

**User Story:** As a user, I want to add my own spending categories, so that I'm not limited to the three defaults.

#### Acceptance Criteria

1. WHEN the "+ Add custom category" control is activated, THE Form SHALL reveal a text field for entering a new Category name and move keyboard focus into it.
2. WHEN the control is activated a second time AND the entered name is non-empty AND does not already exist in the Category list, THEN THE App SHALL append it as a Custom_Category, persist the updated Category list to LocalStorage, refresh the Category dropdown, and pre-select the new Custom_Category.
3. IF the entered name is empty or already exists in the Category list, THEN THE App SHALL NOT add a duplicate or blank Custom_Category.
4. WHEN the custom Category field is closed, THE Form SHALL clear its input value and restore the control's label to "+ Add custom category".

---

### Requirement 3: Monthly Spending Limit

**User Story:** As a user, I want to set an optional monthly limit, so that I can see when I've overspent for the month.

#### Acceptance Criteria

1. THE Form SHALL contain an optional Monthly_Limit numeric field.
2. WHEN the Monthly_Limit field's value changes, THE App SHALL persist the new value to LocalStorage and re-render the Balance_Card.
3. WHILE the current calendar month has at least one Transaction AND a Monthly_Limit is set AND the current month's total exceeds the Monthly_Limit, THE Balance_Card SHALL display an over-limit warning showing the current month's total and the Monthly_Limit, styled distinctly from the normal summary state.
4. WHILE the current calendar month has at least one Transaction AND the current month's total is within the Monthly_Limit (or no Monthly_Limit is set), THE Balance_Card SHALL display the count of Transactions this month and the month's total, including the Monthly_Limit for reference when one is set.
5. WHILE the current calendar month has no Transactions, THE Balance_Card SHALL display a message indicating there are no transactions yet this month.

---

### Requirement 4: Persist and Load Data

**User Story:** As a user, I want my transactions, categories, limit, and theme to be saved automatically, so my data is still there when I come back.

#### Acceptance Criteria

1. WHEN a Transaction is created or deleted, THE App SHALL serialize the current Transaction array to JSON and write it to LocalStorage under a fixed key.
2. WHEN a Custom_Category is added, THE App SHALL persist the updated Category array to LocalStorage under a fixed key.
3. WHEN the App initializes, THE App SHALL read the Transaction array, Category array, Monthly_Limit, and Theme from LocalStorage and render accordingly.
4. IF a LocalStorage value is missing or contains malformed JSON, THEN THE App SHALL fall back to its default (empty Transaction array; default Category list of Food/Transport/Fun; no Monthly_Limit; light Theme) and continue operating without error.

---

### Requirement 5: Display Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a list, so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each Transaction showing its Item_Name, its Amount formatted as USD currency, and its Category.
2. WHILE the Transaction array is empty, THE Transaction_List SHALL display a placeholder message indicating no transactions have been added yet.
3. WHEN the number of Transaction items exceeds the visible height of the Transaction_List panel, THE Transaction_List SHALL become independently scrollable.
4. WHEN rendering a Transaction's Item_Name or Category, THE App SHALL escape any HTML special characters before insertion into the page.

---

### Requirement 6: Delete a Transaction

**User Story:** As a user, I want to delete a transaction from the list, so that I can remove entries I added by mistake.

#### Acceptance Criteria

1. THE Transaction_List SHALL display a delete control for each Transaction item.
2. WHEN a delete control is activated, THE App SHALL remove the corresponding Transaction from the array, persist the updated array to LocalStorage, and re-render the Balance_Card, Transaction_List, and Spending_Chart.
3. WHEN the last Transaction is deleted, THE Transaction_List SHALL display the empty-state placeholder message.

---

### Requirement 7: Sort Transactions

**User Story:** As a user, I want to sort the transaction list, so that I can quickly find my biggest expenses or group them by category.

#### Acceptance Criteria

1. THE App SHALL provide a sort control with the options: "Sort by...", "Amount (High → Low)", "Amount (Low → High)", and "Category".
2. WHEN "Amount (High → Low)" is selected, THE Transaction_List SHALL display Transactions ordered by descending Amount.
3. WHEN "Amount (Low → High)" is selected, THE Transaction_List SHALL display Transactions ordered by ascending Amount.
4. WHEN "Category" is selected, THE Transaction_List SHALL display Transactions ordered alphabetically by Category.
5. WHEN "Sort by..." is selected, THE Transaction_List SHALL display Transactions in their original insertion order.

---

### Requirement 8: Display Total Balance

**User Story:** As a user, I want to see my total spending at the top of the page, so I always know my current total at a glance.

#### Acceptance Criteria

1. THE Balance_Card SHALL display the sum of all Transaction Amounts formatted as a USD currency string (e.g., `$0.00`).
2. WHEN a Transaction is added or deleted, THE Balance_Card SHALL update its displayed total without requiring a page reload.
3. WHILE the Transaction array is empty, THE Balance_Card SHALL display `$0.00`.

---

### Requirement 9: Visualize Spending with a Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand my spending distribution at a glance.

#### Acceptance Criteria

1. WHILE at least one Transaction exists, THE Spending_Chart SHALL render a Chart.js pie chart with one slice per Category that has at least one Transaction, sized by that Category's total Amount, with a legend below the chart.
2. WHEN a Transaction is added or deleted, THE Spending_Chart SHALL update in place to reflect the current Category totals without requiring a page reload or chart recreation.
3. WHILE the Transaction array is empty, THE Spending_Chart's canvas SHALL be hidden and a placeholder message SHALL be displayed in its place.
4. WHEN the Transaction array transitions from empty to non-empty, THE Spending_Chart SHALL become visible and the placeholder message SHALL be hidden.
5. THE Spending_Chart SHALL use a fixed color for each default Category (Food, Transport, Fun) and SHALL assign a color from a fallback palette to each Custom_Category.

---

### Requirement 10: Theme Toggle

**User Story:** As a user, I want to switch between light and dark mode, so I can use the App comfortably in different lighting.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control that switches the Theme between `light` and `dark`.
2. WHEN the Theme is switched, THE App SHALL update the toggle icon (🌙 for light, ☀️ for dark) and persist the new Theme to LocalStorage.
3. WHEN the App initializes, THE App SHALL apply the previously stored Theme, defaulting to `light` if none is stored.

---

### Requirement 11: Input Sanitization and XSS Prevention

**User Story:** As a developer, I want all user-supplied text to be sanitized before rendering, so the App isn't vulnerable to cross-site scripting.

#### Acceptance Criteria

1. WHEN a Transaction's Item_Name or Category is rendered into the Transaction_List, THE App SHALL escape HTML special characters before insertion.
2. THE App SHALL NOT insert unescaped user-supplied text via `innerHTML` at any point in the rendering pipeline.

---

### Requirement 12: Responsive Layout

**User Story:** As a user, I want the App to be usable on both desktop and mobile, so I can track expenses on any device.

#### Acceptance Criteria

1. WHILE the viewport width is 720 pixels or greater, THE App SHALL render the Transaction_List and Spending_Chart side by side in a two-column grid.
2. WHILE the viewport width is below 720 pixels, THE App SHALL render all sections stacked in a single column.

---

### Requirement 13: Technology Stack Constraints

**User Story:** As a developer, I want the App to use only HTML, CSS, and Vanilla JavaScript with no backend, so it runs entirely in the browser with zero setup.

#### Acceptance Criteria

1. THE App SHALL be implemented using HTML, CSS, and Vanilla JavaScript, with Chart.js as the only external library, loaded via CDN.
2. THE App SHALL require no build step, server, or installation — opening `index.html` in a modern browser SHALL be sufficient to run it.
3. THE App SHALL store all data client-side via LocalStorage and SHALL make no network requests to any backend server.