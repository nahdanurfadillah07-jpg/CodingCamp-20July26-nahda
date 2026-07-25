/* ===================================================
   Ledger — Expense & Budget Visualizer
   Vanilla JS — no frameworks, LocalStorage only
=================================================== */

const STORAGE_KEY = "ledger_transactions";
const CATEGORY_KEY = "ledger_categories";
const LIMIT_KEY = "ledger_limit";
const THEME_KEY = "ledger_theme";

const CATEGORY_COLORS = {
  Food: "#2f8f5b",
  Transport: "#2f6fa0",
  Fun: "#c9772f",
};
const EXTRA_COLORS = ["#8452a8", "#b3452c", "#3f8f8f", "#a8862f", "#6c6c6c"];

// ---------- State ----------
let transactions = loadTransactions();
let categories = loadCategories();
let monthlyLimit = Number(localStorage.getItem(LIMIT_KEY)) || null;
let currentSort = "none";
let chart = null;

// ---------- DOM ----------
const form = document.getElementById("transactionForm");
const itemNameInput = document.getElementById("itemName");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const limitInput = document.getElementById("limitInput");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const customCategoryField = document.getElementById("customCategoryField");
const customCategoryInput = document.getElementById("customCategory");
const transactionList = document.getElementById("transactionList");
const emptyState = document.getElementById("emptyState");
const chartEmptyState = document.getElementById("chartEmptyState");
const totalBalanceEl = document.getElementById("totalBalance");
const monthlySummaryEl = document.getElementById("monthlySummary");
const sortSelect = document.getElementById("sortSelect");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

// ---------- Init ----------
init();

function init() {
  populateCategoryOptions();
  applyStoredTheme();
  if (limitInput && monthlyLimit) limitInput.value = monthlyLimit;

  form.addEventListener("submit", handleAddTransaction);
  addCategoryBtn.addEventListener("click", toggleCustomCategoryField);
  sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    render();
  });
  themeToggle.addEventListener("click", toggleTheme);
  limitInput.addEventListener("change", () => {
    monthlyLimit = limitInput.value ? Number(limitInput.value) : null;
    localStorage.setItem(LIMIT_KEY, monthlyLimit || "");
    render();
  });

  render();
}

// ---------- Storage helpers ----------
function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadCategories() {
  try {
    const stored = JSON.parse(localStorage.getItem(CATEGORY_KEY));
    return stored && stored.length ? stored : ["Food", "Transport", "Fun"];
  } catch {
    return ["Food", "Transport", "Fun"];
  }
}

function saveCategories() {
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
}

// ---------- Category UI ----------
function populateCategoryOptions() {
  categorySelect.innerHTML = "";
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });
}

function toggleCustomCategoryField() {
  const isHidden = customCategoryField.hasAttribute("hidden");
  if (isHidden) {
    customCategoryField.removeAttribute("hidden");
    customCategoryInput.focus();
    addCategoryBtn.textContent = "Use existing category instead";
  } else {
    const name = customCategoryInput.value.trim();
    if (name && !categories.includes(name)) {
      categories.push(name);
      saveCategories();
      populateCategoryOptions();
      categorySelect.value = name;
    }
    customCategoryField.setAttribute("hidden", "");
    customCategoryInput.value = "";
    addCategoryBtn.textContent = "+ Add custom category";
  }
}

// ---------- Form validation & submit ----------
function handleAddTransaction(e) {
  e.preventDefault();
  clearErrors();

  const name = itemNameInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;

  let valid = true;
  if (!name) {
    showError("itemNameError", "Item name is required.");
    valid = false;
  }
  if (!amountInput.value || isNaN(amount) || amount <= 0) {
    showError("amountError", "Enter a valid amount greater than 0.");
    valid = false;
  }
  if (!category) {
    showError("categoryError", "Please select a category.");
    valid = false;
  }
  if (!valid) return;

  transactions.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    amount,
    category,
    date: new Date().toISOString(),
  });

  saveTransactions();
  form.reset();
  populateCategoryOptions();
  render();
}

function showError(id, msg) {
  document.getElementById(id).textContent = msg;
}
function clearErrors() {
  ["itemNameError", "amountError", "categoryError"].forEach((id) => (document.getElementById(id).textContent = ""));
}

// ---------- Delete ----------
function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  render();
}

// ---------- Sorting ----------
function getSortedTransactions() {
  const list = [...transactions];
  switch (currentSort) {
    case "amount-desc":
      return list.sort((a, b) => b.amount - a.amount);
    case "amount-asc":
      return list.sort((a, b) => a.amount - b.amount);
    case "category":
      return list.sort((a, b) => a.category.localeCompare(b.category));
    default:
      return list;
  }
}

// ---------- Render ----------
function render() {
  renderBalance();
  renderList();
  renderChart();
}

function renderBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  totalBalanceEl.textContent = formatCurrency(total);

  // Optional challenge: monthly summary + spending limit highlight
  const now = new Date();
  const thisMonth = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthTotal = thisMonth.reduce((sum, t) => sum + t.amount, 0);

  if (thisMonth.length === 0) {
    monthlySummaryEl.textContent = "No transactions yet this month";
    monthlySummaryEl.classList.remove("over-limit");
  } else if (monthlyLimit && monthTotal > monthlyLimit) {
    monthlySummaryEl.textContent = `⚠ Over monthly limit: ${formatCurrency(monthTotal)} of ${formatCurrency(monthlyLimit)}`;
    monthlySummaryEl.classList.add("over-limit");
  } else {
    const suffix = monthlyLimit ? ` of ${formatCurrency(monthlyLimit)} limit` : "";
    monthlySummaryEl.textContent = `${thisMonth.length} transaction(s) this month · ${formatCurrency(monthTotal)}${suffix}`;
    monthlySummaryEl.classList.remove("over-limit");
  }
}

function renderList() {
  transactionList.innerHTML = "";
  const list = getSortedTransactions();

  if (list.length === 0) {
    transactionList.appendChild(emptyState);
    return;
  }

  list.forEach((t) => {
    const li = document.createElement("li");
    li.className = "transaction-item";
    li.innerHTML = `
      <div class="t-info">
        <span class="t-name">${escapeHtml(t.name)}</span>
        <span class="t-amount">${formatCurrency(t.amount)}</span>
        <span class="t-category">${escapeHtml(t.category)}</span>
      </div>
      <button class="delete-btn" data-id="${t.id}">Delete</button>
    `;
    transactionList.appendChild(li);
  });

  transactionList.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteTransaction(btn.dataset.id));
  });
}

function renderChart() {
  const canvas = document.getElementById("spendingChart");

  if (transactions.length === 0) {
    canvas.style.display = "none";
    chartEmptyState.style.display = "block";
    if (chart) {
      chart.destroy();
      chart = null;
    }
    return;
  }

  canvas.style.display = "block";
  chartEmptyState.style.display = "none";

  const totalsByCategory = {};
  transactions.forEach((t) => {
    totalsByCategory[t.category] = (totalsByCategory[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(totalsByCategory);
  const data = Object.values(totalsByCategory);
  const colors = labels.map((cat, i) => CATEGORY_COLORS[cat] || EXTRA_COLORS[i % EXTRA_COLORS.length]);

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.data.datasets[0].backgroundColor = colors;
    chart.update();
    return;
  }

  chart = new Chart(canvas, {
    type: "pie",
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors, borderWidth: 1 }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" },
      },
    },
  });
}

// ---------- Theme ----------
function applyStoredTheme() {
  const stored = localStorage.getItem(THEME_KEY) || "light";
  document.documentElement.setAttribute("data-theme", stored);
  themeIcon.textContent = stored === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
}

// ---------- Utils ----------
function formatCurrency(n) {
  return "$" + Number(n).toFixed(2);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}