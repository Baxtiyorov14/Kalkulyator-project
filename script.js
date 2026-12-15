const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");
const keys = document.querySelector(".keys");

let current = "0";        // hozir kiritilayotgan son
let previous = null;      // oldingi son
let operator = null;      // tanlangan amal
let justCalculated = false;

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function updateDisplay() {
  resultEl.textContent = current;
  historyEl.textContent =
    previous !== null && operator ? `${previous} ${symbols[operator]}` : "";
  resultEl.style.fontSize = current.length > 12 ? "28px" : current.length > 8 ? "36px" : "44px";
}

function inputNumber(n) {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
  }
  if (current === "0") current = n;
  else if (current.length < 16) current += n;
}

function inputDecimal() {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
  }
  if (!current.includes(".")) current += ".";
}

function calculate(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let r;
  switch (op) {
    case "+": r = a + b; break;
    case "-": r = a - b; break;
    case "*": r = a * b; break;
    case "/":
      if (b === 0) return "Xato: 0 ga bo'lish";
      r = a / b;
      break;
  }
  // suzuvchi nuqta xatolarini yo'qotish (0.1 + 0.2 kabi)
  return String(parseFloat(r.toPrecision(12)));
}

function chooseOperator(op) {
  if (operator && !justCalculated && previous !== null) {
    const r = calculate(previous, current, operator);
    if (r.startsWith("Xato")) return showError(r);
    previous = r;
  } else {
    previous = current;
  }
  operator = op;
  current = "0";
  justCalculated = false;
}

function equals() {
  if (operator === null || previous === null) return;
  const expression = `${previous} ${symbols[operator]} ${current} =`;
  const r = calculate(previous, current, operator);
  if (r.startsWith("Xato")) return showError(r);
  current = r;
  previous = null;
  operator = null;
  justCalculated = true;
  updateDisplay();
  historyEl.textContent = expression;
}

function showError(msg) {
  current = msg;
  previous = null;
  operator = null;
  justCalculated = true;
  updateDisplay();
  resultEl.style.fontSize = "22px";
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justCalculated = false;
}

function deleteLast() {
  if (justCalculated) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
}

function percent() {
  current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
}

function toggleSign() {
  if (current === "0") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
}

function highlightOperator() {
  document.querySelectorAll(".btn.op").forEach((b) => {
    b.classList.toggle(
      "active",
      b.dataset.value === operator && current === "0" && previous !== null
    );
  });
}

function handle(action, value) {
  if (current.startsWith("Xato") && action !== "clear") clearAll();
  switch (action) {
    case "number": inputNumber(value); break;
    case "decimal": inputDecimal(); break;
    case "operator": chooseOperator(value); break;
    case "equals": equals(); break;
    case "clear": clearAll(); break;
    case "delete": deleteLast(); break;
    case "percent": percent(); break;
    case "sign": toggleSign(); break;
  }
  if (action !== "equals") updateDisplay();
  highlightOperator();
}

// Sichqoncha bilan bosish
keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  handle(btn.dataset.action, btn.dataset.value);
});

// Klaviatura bilan ishlash
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") handle("number", e.key);
  else if (e.key === ".") handle("decimal");
  else if (["+", "-", "*", "/"].includes(e.key)) handle("operator", e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handle("equals"); }
  else if (e.key === "Backspace") handle("delete");
  else if (e.key === "Escape" || e.key.toLowerCase() === "c") handle("clear");
  else if (e.key === "%") handle("percent");
});

updateDisplay();
