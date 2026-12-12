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
    drop.classList.toggle('is-open', open);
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
    if (e.key !== 'Escape' || document.querySelector('[data-modal][open]')) return;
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

// Табы: выбранная кнопка и панель связаны одинаковым data-значением.
function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach(block => {
    const tabs = [...block.querySelectorAll('[data-tab]')];
    const panels = [...block.querySelectorAll('[data-panel]')];
    function activate(tab) {
      tabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.panel !== tab.dataset.tab; });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', e => {
        const index = {ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1}[e.key];
        if (index === undefined) return;
        e.preventDefault(); activate(tabs[index]); tabs[index].focus();
      });
    });
  });
}

function initSlider() {
  document.querySelectorAll('[data-slider]').forEach(block => {
    const slides = [...block.querySelectorAll('[data-slide]')];
    if (!slides.length) return;
    let index = 0;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== index; });
      block.querySelector('[data-slider-counter]').textContent = `${index + 1} / ${slides.length}`;
    }
    block.querySelector('[data-slider-prev]').addEventListener('click', () => show(index - 1));
    block.querySelector('[data-slider-next]').addEventListener('click', () => show(index + 1));
    show(0);
  });
}

function initModal() {
  const modal = document.querySelector('[data-modal]');
  if (!modal) return;
  let opener;
  document.querySelectorAll('[data-modal-open]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    modal.showModal();
    document.body.classList.add('modal-open');
  }));
  modal.querySelector('[data-modal-close]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    const r = modal.getBoundingClientRect();
    if (e.target === modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) modal.close();
  });
  modal.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus(); });
}

function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const message = form.querySelector('[data-form-message]');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {name, email, agreement} = form.elements;
    const nameValue = name.value.trim();
    const emailValue = email.value.trim();
    const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue) || !email.validity.valid;
    const invalid = !nameValue ? name : badEmail ? email : !agreement.checked ? agreement : null;
    const feedback = !nameValue ? 'Enter your name.' : !emailValue ? 'Enter your email address.' : badEmail ? 'Enter a valid email address.' : 'Confirm the acknowledgement.';
    [name, email, agreement].forEach(field => field.setAttribute('aria-invalid', String(field === invalid)));
    message.classList.toggle('is-error', Boolean(invalid));
    message.classList.toggle('is-success', !invalid);
    if (invalid) {
      message.textContent = feedback;
      invalid.focus(); return;
    }
    message.textContent = `Thank you, ${name.value.trim()}! Demo validation passed; nothing was sent.`;
    form.reset();
  });
  // При повторном вводе убираю устаревшие сообщения и отметки ошибок.
  form.addEventListener('input', event => {
    event.target.removeAttribute('aria-invalid');
    message.textContent = '';
    message.classList.remove('is-error', 'is-success');
  });
}

function initCookie() {
  const banner = document.querySelector('[data-cookie]');
  if (!banner) return;
  const key = 'northline-notice-accepted';
  let accepted = false;
  try { accepted = localStorage.getItem(key) === 'yes'; } catch { /* Storage can be disabled. */ }
  banner.hidden = accepted;
  banner.querySelector('[data-cookie-accept]').addEventListener('click', () => {
    try { localStorage.setItem(key, 'yes'); } catch { /* Still close the notice. */ }
    banner.hidden = true;
    document.querySelector('.brand')?.focus();
  });
}

initMenu();
initFilter();
initAccordion();
initTabs();
initSlider();
initModal();
initForm();
initCookie();
