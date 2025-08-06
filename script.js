// ============ State ============ //
let transactions = getTransactionsFromCookies() || [];
let currentMode = "all"; // "all", "income", or "expense"

// ============ DOM Elements ============ //
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const transactionList = document.getElementById("transaction-list");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");
const filterButtons = document.querySelectorAll(".filters button");

// ============ Event Listeners ============ //
form.addEventListener("submit", addTransaction);

filterButtons.forEach(btn =>
  btn.addEventListener("click", () => {
    currentMode = btn.dataset.filter;
    updateActiveFilterButton();
    renderTransactions(getFilteredTransactions());
  })
);

// ============ Functions ============ //
function addTransaction(e) {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  let amount = parseFloat(amountInput.value);

  if (!description || isNaN(amount)) return;

  // Apply mode behavior
  if (currentMode === "income") {
    amount = Math.abs(amount); // Ensure positive
  } else if (currentMode === "expense") {
    amount = -Math.abs(amount); // Ensure negative
  }

  const newTransaction = {
    id: Date.now(),
    description,
    amount
  };

  transactions.push(newTransaction);
  saveTransactionsToCookies();
  renderTransactions(getFilteredTransactions());
  form.reset();
}

function removeTransaction(id) {
  transactions = transactions.filter(tx => tx.id !== id);
  saveTransactionsToCookies();
  renderTransactions(getFilteredTransactions());
}

function renderTransactions(data) {
  transactionList.innerHTML = "";
  let income = 0,
    expense = 0;

  data.forEach(tx => {
    const li = document.createElement("li");
    li.className = `transaction ${tx.amount >= 0 ? "income" : "expense"}`;
    li.innerHTML = `
      ${tx.description}: $${Math.abs(tx.amount).toFixed(2)}
      <button onclick="removeTransaction(${tx.id})">x</button>
    `;
    transactionList.appendChild(li);

    if (tx.amount >= 0) {
      income += tx.amount;
    } else {
      expense += Math.abs(tx.amount);
    }
  });

  totalIncomeEl.textContent = income.toFixed(2);
  totalExpenseEl.textContent = expense.toFixed(2);
  balanceEl.textContent = (income - expense).toFixed(2);
}

function getFilteredTransactions() {
  if (currentMode === "income") {
    return transactions.filter(tx => tx.amount >= 0);
  } else if (currentMode === "expense") {
    return transactions.filter(tx => tx.amount < 0);
  } else {
    return transactions;
  }
}

function updateActiveFilterButton() {
  filterButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === currentMode);
  });

  // Change placeholder or appearance for clarity
  if (currentMode === "income") {
    amountInput.placeholder = "Amount (Income)";
  } else if (currentMode === "expense") {
    amountInput.placeholder = "Amount (Expense)";
  } else {
    amountInput.placeholder = "Amount (+ for income, - for expense)";
  }
}

// ============ Cookies ============ //
function saveTransactionsToCookies() {
  document.cookie = `transactions=${encodeURIComponent(
    JSON.stringify(transactions)
  )}; path=/; max-age=31536000`;
}

function getTransactionsFromCookies() {
  const cookie = document.cookie
    .split("; ")
    .find(row => row.startsWith("transactions="));
  if (cookie) {
    try {
      return JSON.parse(decodeURIComponent(cookie.split("=")[1]));
    } catch {
      return [];
    }
  }
  return [];
}

// ============ Init ============ //
renderTransactions(getFilteredTransactions());
updateActiveFilterButton();
