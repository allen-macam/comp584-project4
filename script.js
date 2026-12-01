"use strict";

const display = document.querySelector(".calculator-display");
const buttons = document.querySelector(".calculator-buttons");

let currentValue = "0";
let previousValue = null;
let currentOperator = null;
let waitingForOperand = false;

function render() {
  display.textContent = currentValue;
}

function inputDigit(digit) {
  if (waitingForOperand) {
    currentValue = digit;
    waitingForOperand = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else {
    currentValue += digit;
  }
  render();
}

function inputDecimal() {
  if (waitingForOperand) {
    currentValue = "0.";
    waitingForOperand = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  render();
}

function performCalculation(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? null : left / right;
    default:
      return right;
  }
}

function formatResult(result) {
  if (result === null || !Number.isFinite(result)) {
    return "Error";
  }
  return String(Number(result.toPrecision(12)));
}

function chooseOperator(operator) {
  const inputValue = Number(currentValue);

  if (currentOperator && !waitingForOperand) {
    const result = performCalculation(previousValue, inputValue, currentOperator);
    currentValue = formatResult(result);
    if (currentValue === "Error") {
      previousValue = null;
      currentOperator = null;
      waitingForOperand = true;
      render();
      return;
    }
    previousValue = Number(currentValue);
  } else {
    previousValue = inputValue;
  }

  currentOperator = operator;
  waitingForOperand = true;
  render();
}

function calculate() {
  if (!currentOperator || previousValue === null) {
    return;
  }

  currentValue = formatResult(
    performCalculation(previousValue, Number(currentValue), currentOperator)
  );
  previousValue = null;
  currentOperator = null;
  waitingForOperand = true;
  render();
}

function clearCalculator() {
  currentValue = "0";
  previousValue = null;
  currentOperator = null;
  waitingForOperand = false;
  render();
}

function deleteDigit() {
  if (waitingForOperand || currentValue === "Error") {
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  if (currentValue === "-") {
    currentValue = "0";
  }
  render();
}

buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.number !== undefined) {
    inputDigit(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "equals") {
    calculate();
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "delete") {
    deleteDigit();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    inputDigit(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    deleteDigit();
  } else if (event.key === "Escape") {
    clearCalculator();
  }
});