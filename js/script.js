"use strict";

// В ПР № 3 проверяем только подключение скрипта и разметку компонентов.
const components = document.querySelectorAll("[data-js]");
const statusLine = document.querySelector("[data-js-status]");

console.log(`Подготовлено компонентов: ${components.length}`);
if (statusLine) {
  statusLine.textContent = `JavaScript подключен, найдено компонентов: ${components.length}`;
  statusLine.classList.add("status--ready");
}
