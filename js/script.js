"use strict";

// Меню: отдельное состояние для мобильной навигации и выпадающего списка.
function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const drop = document.querySelector('[data-dropdown]');
  if (!toggle || !menu || !drop) return;
  const panel = document.getElementById(drop.getAttribute('aria-controls'));
  function dropdown(open) {
    panel.hidden = !open;
    drop.setAttribute('aria-expanded', String(open));
  }
  function mobile(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close ×' : 'Menu ☰';
    if (!open) dropdown(false);
  }
  toggle.addEventListener('click', () => mobile(toggle.getAttribute('aria-expanded') !== 'true'));
  drop.addEventListener('click', () => dropdown(panel.hidden));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => mobile(false)));
  document.addEventListener('click', e => { if (!e.target.closest('.dropdown')) dropdown(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!panel.hidden) { dropdown(false); drop.focus(); }
    else if (menu.classList.contains('is-open')) { mobile(false); toggle.focus(); }
  });
  window.matchMedia('(max-width: 760px)').addEventListener('change', () => mobile(false));
}

// Фильтр: оставляю только карточки выбранного цвета.
function initFilter() {
  const block = document.querySelector('[data-js="filter"]');
  if (!block) return;
  const toggle = block.querySelector('[data-filter-toggle]');
  const panel = block.querySelector('.filters');
  const buttons = [...panel.querySelectorAll('[data-filter]')];
  const cards = [...block.querySelectorAll('[data-color]')];
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    panel.classList.toggle('is-open', !panel.hidden);
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    toggle.textContent = panel.hidden ? 'Filters +' : 'Filters −';
  });
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(item => {
      item.classList.toggle('is-active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.color !== button.dataset.filter; });
    const count = cards.filter(card => !card.hidden).length;
    block.querySelector('[data-count]').textContent = `${count} ${count === 1 ? 'model' : 'models'}`;
  }));
}

function initAccordion() {
  document.querySelectorAll('[data-accordion]').forEach(block => {
    const buttons = [...block.querySelectorAll('[data-accordion-button]')];
    buttons.forEach(button => button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      buttons.forEach(item => {
        const active = item === button && open;
        item.setAttribute('aria-expanded', String(active));
        item.closest('.note').classList.toggle('is-open', active);
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
      });
    }));
  });
}

initMenu();
initFilter();
initAccordion();
