"use strict";

const STORAGE_KEY = "budget-app:operations";
 
/** @typedef {{ id: string, label: string, amount: number, type: "revenu"|"depense", createdAt: number }} Operation */
 
/** @type {Operation[]} */
let operations = [];
 
// --- Références DOM -------------------------------------------------------
 
const form = document.getElementById("operation-form");
const labelInput = document.getElementById("label");
const amountInput = document.getElementById("amount");
const labelError = document.getElementById("label-error");
const amountError = document.getElementById("amount-error");
 
const ledgerList = document.getElementById("ledger-list");
const ledgerEmpty = document.getElementById("ledger-empty");
const template = document.getElementById("operation-template");
 
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceStamp = document.getElementById("balance-stamp");
const balanceValueEl = document.getElementById("balance-value");
 
const currencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XAF",
  currencyDisplay: "code",
});
 
const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
});
 
// --- Persistance ------------------------------------------------------------
 
function loadOperations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // On filtre pour ne garder que des entrées valides, au cas où le
    // contenu du localStorage aurait été altéré manuellement.
    return parsed.filter(
      (op) =>
        op &&
        typeof op.id === "string" &&
        typeof op.label === "string" &&
        typeof op.amount === "number" &&
        (op.type === "revenu" || op.type === "depense")
    );
  } catch (error) {
    console.error("Impossible de lire les opérations sauvegardées :", error);
    return [];
  }
}
 
function saveOperations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(operations));
  } catch (error) {
    console.error("Impossible de sauvegarder les opérations :", error);
  }
}
 
// --- Validation --------------------------------------------------------------
 
/**
 * Valide les champs du formulaire.
 * @returns {{ valid: boolean, label: string, amount: number }}
 */
function validateForm() {
  let valid = true;
 
  labelError.textContent = "";
  amountError.textContent = "";
  labelInput.removeAttribute("aria-invalid");
  amountInput.removeAttribute("aria-invalid");
 
  const rawLabel = labelInput.value.trim();
  const rawAmount = amountInput.value.trim();
  const amount = Number(rawAmount);
 
  if (rawLabel.length === 0) {
    labelError.textContent = "Le libellé ne peut pas être vide.";
    labelInput.setAttribute("aria-invalid", "true");
    valid = false;
  }
 
  if (rawAmount.length === 0 || Number.isNaN(amount)) {
    amountError.textContent = "Le montant doit être un nombre.";
    amountInput.setAttribute("aria-invalid", "true");
    valid = false;
  } else if (amount <= 0) {
    amountError.textContent = "Le montant doit être supérieur à 0.";
    amountInput.setAttribute("aria-invalid", "true");
    valid = false;
  }
 
  return { valid, label: rawLabel, amount };
}
 
// --- Rendu ---------------------------------------------------------------
 
function render() {
  renderLedger();
  renderSummary();
}
 
function renderLedger() {
  ledgerList.innerHTML = "";
 
  if (operations.length === 0) {
    ledgerEmpty.hidden = false;
    return;
  }
  ledgerEmpty.hidden = true;
 
  // Plus récente en premier.
  const sorted = [...operations].sort((a, b) => b.createdAt - a.createdAt);
 
  const fragment = document.createDocumentFragment();
 
  for (const op of sorted) {
    const node = template.content.cloneNode(true);
    const li = node.querySelector(".ledger-entry");
 
    li.dataset.id = op.id;
    li.dataset.type = op.type;
 
    node.querySelector(".ledger-entry__label").textContent = op.label;
    node.querySelector(".ledger-entry__date").textContent = dateFormatter.format(
      new Date(op.createdAt)
    );
 
    const amountEl = node.querySelector(".ledger-entry__amount");
    const sign = op.type === "revenu" ? "+" : "−";
    amountEl.textContent = `${sign} ${currencyFormatter.format(op.amount)}`;
 
    fragment.appendChild(node);
  }
 
  ledgerList.appendChild(fragment);
}
 
function renderSummary() {
  const totalIncome = operations
    .filter((op) => op.type === "revenu")
    .reduce((sum, op) => sum + op.amount, 0);
 
  const totalExpense = operations
    .filter((op) => op.type === "depense")
    .reduce((sum, op) => sum + op.amount, 0);
 
  const balance = totalIncome - totalExpense;
 
  totalIncomeEl.textContent = currencyFormatter.format(totalIncome);
  totalExpenseEl.textContent = currencyFormatter.format(totalExpense);
  balanceValueEl.textContent = currencyFormatter.format(balance);
 
  balanceStamp.classList.toggle("is-negative", balance < 0);
}
 
// --- Actions ---------------------------------------------------------------
 
function addOperation(label, amount, type) {
  /** @type {Operation} */
  const operation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    label,
    amount: Math.round(amount * 100) / 100,
    type,
    createdAt: Date.now(),
  };
 
  operations.push(operation);
  saveOperations();
  render();
}
 
function deleteOperation(id) {
  operations = operations.filter((op) => op.id !== id);
  saveOperations();
  render();
}
 
// --- Événements --------------------------------------------------------------
 
form.addEventListener("submit", (event) => {
  event.preventDefault();
 
  const { valid, label, amount } = validateForm();
  if (!valid) return;
 
  const type = form.querySelector('input[name="type"]:checked').value;
  addOperation(label, amount, type);
 
  form.reset();
  labelInput.focus();
});
 
// Efface l'erreur dès que l'utilisateur corrige le champ.
labelInput.addEventListener("input", () => {
  if (labelInput.value.trim().length > 0) {
    labelError.textContent = "";
    labelInput.removeAttribute("aria-invalid");
  }
});
 
amountInput.addEventListener("input", () => {
  const value = Number(amountInput.value);
  if (amountInput.value.trim().length > 0 && !Number.isNaN(value) && value > 0) {
    amountError.textContent = "";
    amountInput.removeAttribute("aria-invalid");
  }
});
 
// Délégation d'événement pour les boutons de suppression.
ledgerList.addEventListener("click", (event) => {
  const button = event.target.closest(".ledger-entry__delete");
  if (!button) return;
 
  const li = button.closest(".ledger-entry");
  const id = li?.dataset.id;
  if (id) deleteOperation(id);
});
 
// --- Initialisation ------------------------------------------------------
 
operations = loadOperations();
render();
