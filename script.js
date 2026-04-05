const STORAGE_KEYS = {
  transactions: "finpilot-transactions",
  role: "finpilot-role",
  theme: "finpilot-theme",
};

const sampleTransactions = [
  { id: "t1", date: "2026-04-02", amount: 4250, category: "Salary", type: "income", note: "Monthly payroll" },
  { id: "t2", date: "2026-04-03", amount: 120, category: "Transport", type: "expense", note: "Metro recharge" },
  { id: "t3", date: "2026-04-04", amount: 680, category: "Groceries", type: "expense", note: "Weekly shopping" },
  { id: "t4", date: "2026-03-29", amount: 300, category: "Freelance", type: "income", note: "Design retainer" },
  { id: "t5", date: "2026-03-28", amount: 1500, category: "Rent", type: "expense", note: "Apartment payment" },
  { id: "t6", date: "2026-03-24", amount: 220, category: "Utilities", type: "expense", note: "Electricity bill" },
  { id: "t7", date: "2026-03-18", amount: 950, category: "Investment", type: "income", note: "Dividend payout" },
  { id: "t8", date: "2026-03-14", amount: 340, category: "Dining", type: "expense", note: "Team dinner" },
  { id: "t9", date: "2026-02-25", amount: 210, category: "Healthcare", type: "expense", note: "Pharmacy purchase" },
  { id: "t10", date: "2026-02-20", amount: 1800, category: "Bonus", type: "income", note: "Quarterly incentive" },
  { id: "t11", date: "2026-02-16", amount: 420, category: "Shopping", type: "expense", note: "Office essentials" },
  { id: "t12", date: "2026-02-08", amount: 90, category: "Subscriptions", type: "expense", note: "Software tools" },
];

const state = {
  transactions: loadTransactions(),
  filters: {
    search: "",
    type: "all",
    category: "all",
    sort: "date-desc",
  },
  role: localStorage.getItem(STORAGE_KEYS.role) || "viewer",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",
  editingId: null,
};

const els = {
  roleSelect: document.getElementById("roleSelect"),
  roleDescription: document.getElementById("roleDescription"),
  addTransactionBtn: document.getElementById("addTransactionBtn"),
  exportBtn: document.getElementById("exportBtn"),
  resetBtn: document.getElementById("resetBtn"),
  themeToggle: document.getElementById("themeToggle"),
  lastUpdated: document.getElementById("lastUpdated"),
  financeHealthNote: document.getElementById("financeHealthNote"),
  totalBalance: document.getElementById("totalBalance"),
  totalIncome: document.getElementById("totalIncome"),
  totalExpenses: document.getElementById("totalExpenses"),
  savingsRate: document.getElementById("savingsRate"),
  balanceCaption: document.getElementById("balanceCaption"),
  incomeCaption: document.getElementById("incomeCaption"),
  expenseCaption: document.getElementById("expenseCaption"),
  savingsCaption: document.getElementById("savingsCaption"),
  highestSpending: document.getElementById("highestSpending"),
  highestSpendingDetail: document.getElementById("highestSpendingDetail"),
  monthlyComparison: document.getElementById("monthlyComparison"),
  monthlyComparisonDetail: document.getElementById("monthlyComparisonDetail"),
  smartObservation: document.getElementById("smartObservation"),
  smartObservationDetail: document.getElementById("smartObservationDetail"),
  searchInput: document.getElementById("searchInput"),
  typeFilter: document.getElementById("typeFilter"),
  categoryFilter: document.getElementById("categoryFilter"),
  sortSelect: document.getElementById("sortSelect"),
  transactionTableBody: document.getElementById("transactionTableBody"),
  tableEmpty: document.getElementById("tableEmpty"),
  modalOverlay: document.getElementById("modalOverlay"),
  modalTitle: document.getElementById("modalTitle"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  transactionForm: document.getElementById("transactionForm"),
  transactionId: document.getElementById("transactionId"),
  transactionDate: document.getElementById("transactionDate"),
  transactionAmount: document.getElementById("transactionAmount"),
  transactionCategory: document.getElementById("transactionCategory"),
  transactionType: document.getElementById("transactionType"),
  transactionNote: document.getElementById("transactionNote"),
  trendChart: document.getElementById("trendChart"),
  categoryChart: document.getElementById("categoryChart"),
  trendEmpty: document.getElementById("trendEmpty"),
  categoryEmpty: document.getElementById("categoryEmpty"),
};

init();

function init() {
  applyTheme();
  bindEvents();
  els.roleSelect.value = state.role;
  els.searchInput.value = state.filters.search;
  els.typeFilter.value = state.filters.type;
  els.sortSelect.value = state.filters.sort;
  render();
}

function bindEvents() {
  els.roleSelect.addEventListener("change", (event) => {
    state.role = event.target.value;
    localStorage.setItem(STORAGE_KEYS.role, state.role);
    if (!isAdmin()) closeModal();
    render();
  });

  els.searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    render();
  });

  els.typeFilter.addEventListener("change", (event) => {
    state.filters.type = event.target.value;
    render();
  });

  els.categoryFilter.addEventListener("change", (event) => {
    state.filters.category = event.target.value;
    render();
  });

  els.sortSelect.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    render();
  });

  els.addTransactionBtn.addEventListener("click", () => {
    if (!isAdmin()) return;
    openModal();
  });

  els.exportBtn.addEventListener("click", exportTransactions);
  els.resetBtn.addEventListener("click", resetTransactions);
  els.themeToggle.addEventListener("click", toggleTheme);
  els.closeModalBtn.addEventListener("click", closeModal);
  els.cancelModalBtn.addEventListener("click", closeModal);

  els.modalOverlay.addEventListener("click", (event) => {
    if (event.target === els.modalOverlay) {
      closeModal();
    }
  });

  els.transactionForm.addEventListener("submit", handleFormSubmit);
  window.addEventListener("resize", debounce(renderCharts, 120));
}

function render() {
  const visibleTransactions = getVisibleTransactions();

  renderRoleState();
  populateCategoryFilter();
  renderSummary(visibleTransactions);
  renderInsights(visibleTransactions);
  renderTable(visibleTransactions);
  renderCharts(visibleTransactions);
  renderTimestamp();
}

function renderRoleState() {
  const admin = isAdmin();
  els.addTransactionBtn.disabled = !admin;
  els.addTransactionBtn.textContent = admin ? "Add Transaction" : "Add Transaction (Admin Only)";
  els.roleDescription.textContent = admin
    ? "Admin can add, edit, and delete transactions for the demo."
    : "Viewer mode is read-only. Charts, filters, and insights remain available.";
}

function renderSummary(transactions) {
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expenses;
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;

  els.totalBalance.textContent = formatCurrency(balance);
  els.totalIncome.textContent = formatCurrency(income);
  els.totalExpenses.textContent = formatCurrency(expenses);
  els.savingsRate.textContent = `${savingsRate}%`;

  els.balanceCaption.textContent = balance >= 0 ? "Positive cash position" : "Spending exceeds income";
  els.incomeCaption.textContent = `${transactions.filter((item) => item.type === "income").length} income entries visible`;
  els.expenseCaption.textContent = `${transactions.filter((item) => item.type === "expense").length} expense entries visible`;
  els.savingsCaption.textContent = income > 0 ? "Calculated from visible records" : "Add income data to compute rate";

  if (balance > 0 && savingsRate >= 20) {
    els.financeHealthNote.textContent = "Strong position: savings rate is healthy and the visible balance remains positive.";
  } else if (balance < 0) {
    els.financeHealthNote.textContent = "Warning: filtered expenses are currently higher than filtered income.";
  } else {
    els.financeHealthNote.textContent = "Cash flow is stable, though there may be room to reduce concentrated spending.";
  }
}

function renderInsights(transactions) {
  const expenses = transactions.filter((item) => item.type === "expense");
  const categories = groupByCategory(expenses);
  const highest = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];

  if (!highest) {
    els.highestSpending.textContent = "No data";
    els.highestSpendingDetail.textContent = "Add or reveal expense transactions to surface the top category.";
  } else {
    els.highestSpending.textContent = `${highest[0]} - ${formatCurrency(highest[1])}`;
    els.highestSpendingDetail.textContent = `${Math.round((highest[1] / totalOfObject(categories)) * 100)}% of visible expenses come from this category.`;
  }

  const monthlySummary = getMonthlySummary(state.transactions);
  const currentMonth = monthlySummary.current;
  const previousMonth = monthlySummary.previous;

  if (!currentMonth && !previousMonth) {
    els.monthlyComparison.textContent = "No data";
    els.monthlyComparisonDetail.textContent = "Monthly comparison needs transactions from at least one month.";
  } else {
    const currentNet = currentMonth ? currentMonth.income - currentMonth.expense : 0;
    const previousNet = previousMonth ? previousMonth.income - previousMonth.expense : 0;
    const delta = currentNet - previousNet;
    const direction = delta >= 0 ? "up" : "down";

    els.monthlyComparison.textContent = `${direction === "up" ? "Up" : "Down"} ${formatCurrency(Math.abs(delta))}`;
    els.monthlyComparisonDetail.textContent = `Current month net: ${formatCurrency(currentNet)} compared with ${formatCurrency(previousNet)} last month.`;
  }

  const totalIncome = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);

  if (!transactions.length) {
    els.smartObservation.textContent = "Awaiting data";
    els.smartObservationDetail.textContent = "The dashboard will generate a meaningful observation once records are available.";
  } else if (totalExpense > totalIncome) {
    els.smartObservation.textContent = "Expense pressure detected";
    els.smartObservationDetail.textContent = "Visible spending is outpacing visible income. Review high-cost categories first.";
  } else if (highest && highest[1] > totalExpense * 0.35) {
    els.smartObservation.textContent = "Category concentration is high";
    els.smartObservationDetail.textContent = `${highest[0]} takes more than one-third of visible expenses, which may create budget risk.`;
  } else {
    els.smartObservation.textContent = "Balanced performance";
    els.smartObservationDetail.textContent = "Income is covering expenses and spending appears reasonably distributed across categories.";
  }
}

function renderTable(transactions) {
  els.transactionTableBody.innerHTML = "";

  if (!transactions.length) {
    els.tableEmpty.classList.remove("hidden");
    return;
  }

  els.tableEmpty.classList.add("hidden");

  transactions.forEach((transaction) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${formatDate(transaction.date)}</td>
      <td>${escapeHtml(transaction.category)}</td>
      <td><span class="type-pill ${transaction.type}">${capitalize(transaction.type)}</span></td>
      <td>${escapeHtml(transaction.note || "No note")}</td>
      <td class="amount ${transaction.type}">${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}</td>
      <td>
        <div class="row-actions">
          <button class="mini-btn edit" data-action="edit" data-id="${transaction.id}" ${isAdmin() ? "" : "disabled"}>Edit</button>
          <button class="mini-btn delete" data-action="delete" data-id="${transaction.id}" ${isAdmin() ? "" : "disabled"}>Delete</button>
        </div>
      </td>
    `;
    els.transactionTableBody.appendChild(row);
  });

  els.transactionTableBody.querySelectorAll("button[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const { action, id } = button.dataset;
      if (!isAdmin()) return;
      if (action === "edit") {
        const tx = state.transactions.find((item) => item.id === id);
        openModal(tx);
      } else if (action === "delete") {
        deleteTransaction(id);
      }
    });
  });
}

function renderCharts(transactions = getVisibleTransactions()) {
  drawTrendChart(transactions);
  drawCategoryChart(transactions);
}

function drawTrendChart(transactions) {
  const canvas = els.trendChart;
  const ctx = canvas.getContext("2d");
  const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  let running = 0;
  const points = sorted.map((item) => {
    running += item.type === "income" ? item.amount : -item.amount;
    return { label: shortDate(item.date), value: running };
  });

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!points.length) {
    els.trendEmpty.classList.remove("hidden");
    return;
  }

  els.trendEmpty.classList.add("hidden");

  const padding = { top: 28, right: 24, bottom: 40, left: 40 };
  const width = canvas.width - padding.left - padding.right;
  const height = canvas.height - padding.top - padding.bottom;
  const values = points.map((point) => point.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const range = max - min || 1;

  ctx.strokeStyle = getCssVar("--line");
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 4; i += 1) {
    const y = padding.top + (height / 4) * i;
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + width, y);
  }
  ctx.stroke();

  const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + height);
  gradient.addColorStop(0, hexToRgba(getCssVar("--primary"), 0.35));
  gradient.addColorStop(1, hexToRgba(getCssVar("--primary"), 0.02));

  ctx.beginPath();
  points.forEach((point, index) => {
    const x = padding.left + (width / Math.max(points.length - 1, 1)) * index;
    const y = padding.top + height - ((point.value - min) / range) * height;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(padding.left + width, padding.top + height);
  ctx.lineTo(padding.left, padding.top + height);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) => {
    const x = padding.left + (width / Math.max(points.length - 1, 1)) * index;
    const y = padding.top + height - ((point.value - min) / range) * height;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = getCssVar("--primary");
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = getCssVar("--text");
  ctx.font = "12px Manrope";
  points.forEach((point, index) => {
    if (index % Math.ceil(points.length / 5) !== 0 && index !== points.length - 1) return;
    const x = padding.left + (width / Math.max(points.length - 1, 1)) * index;
    ctx.fillText(point.label, x - 12, canvas.height - 12);
  });
}

function drawCategoryChart(transactions) {
  const canvas = els.categoryChart;
  const ctx = canvas.getContext("2d");
  const expenseGroups = Object.entries(groupByCategory(transactions.filter((item) => item.type === "expense")))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!expenseGroups.length) {
    els.categoryEmpty.classList.remove("hidden");
    return;
  }

  els.categoryEmpty.classList.add("hidden");

  const maxValue = Math.max(...expenseGroups.map((entry) => entry[1]), 1);
  const left = 120;
  const barHeight = 24;
  const gap = 18;
  const top = 26;
  const chartWidth = canvas.width - left - 40;
  const colors = ["#1f6f8b", "#d28b36", "#138a5b", "#c2410c", "#5b6cff", "#8b5cf6"];

  ctx.font = "13px Manrope";
  expenseGroups.forEach(([category, amount], index) => {
    const y = top + index * (barHeight + gap);
    const barWidth = (amount / maxValue) * chartWidth;

    ctx.fillStyle = getCssVar("--muted");
    ctx.fillText(category, 12, y + 16);

    ctx.fillStyle = hexToRgba(colors[index % colors.length], 0.18);
    roundRect(ctx, left, y, chartWidth, barHeight, 12);
    ctx.fill();

    ctx.fillStyle = colors[index % colors.length];
    roundRect(ctx, left, y, barWidth, barHeight, 12);
    ctx.fill();

    ctx.fillStyle = getCssVar("--text");
    ctx.fillText(formatCurrency(amount), left + Math.min(barWidth + 12, chartWidth - 48), y + 16);
  });
}

function populateCategoryFilter() {
  const categories = [...new Set(state.transactions.map((item) => item.category))].sort((a, b) => a.localeCompare(b));
  const currentValue = state.filters.category;
  els.categoryFilter.innerHTML = `<option value="all">All Categories</option>`;

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    els.categoryFilter.appendChild(option);
  });

  els.categoryFilter.value = categories.includes(currentValue) || currentValue === "all" ? currentValue : "all";
  state.filters.category = els.categoryFilter.value;
}

function getVisibleTransactions() {
  const filtered = state.transactions.filter((transaction) => {
    const matchesSearch =
      !state.filters.search ||
      transaction.category.toLowerCase().includes(state.filters.search) ||
      (transaction.note || "").toLowerCase().includes(state.filters.search);
    const matchesType = state.filters.type === "all" || transaction.type === state.filters.type;
    const matchesCategory = state.filters.category === "all" || transaction.category === state.filters.category;
    return matchesSearch && matchesType && matchesCategory;
  });

  return filtered.sort((a, b) => {
    switch (state.filters.sort) {
      case "date-asc":
        return new Date(a.date) - new Date(b.date);
      case "amount-desc":
        return b.amount - a.amount;
      case "amount-asc":
        return a.amount - b.amount;
      case "date-desc":
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });
}

function openModal(transaction = null) {
  state.editingId = transaction ? transaction.id : null;
  els.modalTitle.textContent = transaction ? "Edit Transaction" : "Add Transaction";
  els.transactionId.value = transaction?.id || "";
  els.transactionDate.value = transaction?.date || todayString();
  els.transactionAmount.value = transaction?.amount || "";
  els.transactionCategory.value = transaction?.category || "";
  els.transactionType.value = transaction?.type || "income";
  els.transactionNote.value = transaction?.note || "";
  els.modalOverlay.classList.remove("hidden");
}

function closeModal() {
  state.editingId = null;
  els.transactionForm.reset();
  els.modalOverlay.classList.add("hidden");
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!isAdmin()) return;

  const transaction = {
    id: state.editingId || createId(),
    date: els.transactionDate.value,
    amount: Number(els.transactionAmount.value),
    category: els.transactionCategory.value.trim(),
    type: els.transactionType.value,
    note: els.transactionNote.value.trim(),
  };

  if (!transaction.date || !transaction.category || !transaction.amount) return;

  if (state.editingId) {
    state.transactions = state.transactions.map((item) => (item.id === state.editingId ? transaction : item));
  } else {
    state.transactions = [transaction, ...state.transactions];
  }

  persistTransactions();
  closeModal();
  render();
}

function deleteTransaction(id) {
  const confirmed = window.confirm("Delete this transaction?");
  if (!confirmed) return;
  state.transactions = state.transactions.filter((item) => item.id !== id);
  persistTransactions();
  render();
}

function exportTransactions() {
  const blob = new Blob([JSON.stringify(state.transactions, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finpilot-transactions.json";
  link.click();
  URL.revokeObjectURL(url);
}

function resetTransactions() {
  state.transactions = sampleTransactions.map((item) => ({ ...item }));
  persistTransactions();
  render();
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  applyTheme();
  renderCharts();
}

function applyTheme() {
  document.body.classList.toggle("dark", state.theme === "dark");
}

function persistTransactions() {
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(state.transactions));
}

function loadTransactions() {
  const saved = localStorage.getItem(STORAGE_KEYS.transactions);
  if (!saved) return sampleTransactions.map((item) => ({ ...item }));
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : sampleTransactions.map((item) => ({ ...item }));
  } catch (error) {
    return sampleTransactions.map((item) => ({ ...item }));
  }
}

function getMonthlySummary(transactions) {
  const grouped = {};
  transactions.forEach((item) => {
    const key = item.date.slice(0, 7);
    if (!grouped[key]) grouped[key] = { income: 0, expense: 0 };
    grouped[key][item.type] += item.amount;
  });

  const months = Object.keys(grouped).sort();
  const currentKey = months[months.length - 1];
  const previousKey = months[months.length - 2];

  return {
    current: currentKey ? grouped[currentKey] : null,
    previous: previousKey ? grouped[previousKey] : null,
  };
}

function groupByCategory(items) {
  return items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {});
}

function totalOfObject(object) {
  return Object.values(object).reduce((sum, value) => sum + value, 0);
}

function isAdmin() {
  return state.role === "admin";
}

function renderTimestamp() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  els.lastUpdated.textContent = `Updated ${formatter.format(new Date())}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function shortDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function todayString() {
  return new Date().toISOString().split("T")[0];
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => fn(...args), delay);
  };
}

function getCssVar(name) {
  return getComputedStyle(document.body).getPropertyValue(name).trim();
}

function hexToRgba(hex, alpha) {
  if (hex.startsWith("rgb")) {
    return hex.replace("rgb", "rgba").replace(")", `, ${alpha})`);
  }

  const normalized = hex.replace("#", "");
  const full = normalized.length === 3 ? normalized.split("").map((char) => char + char).join("") : normalized;
  const bigint = parseInt(full, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
