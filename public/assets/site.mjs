import { calculate } from './calculator.mjs';

const languageKey = 'ihsan-preferred-language';
const languageLinks = document.querySelectorAll('[data-language]');
function remember(language) {
  try { localStorage.setItem(languageKey, language); } catch { /* best effort */ }
}

function alignLanguageLinks() {
  for (const link of languageLinks) {
    const url = new URL(link.dataset.target, location.href);
    if (location.hash && document.getElementById(decodeHash(location.hash))) {
      url.hash = location.hash;
    }
    link.href = url.href;
  }
}

function decodeHash(hash) {
  try { return decodeURIComponent(hash.slice(1)); } catch { return ''; }
}

for (const link of languageLinks) {
  link.addEventListener('click', () => remember(link.dataset.language));
}

if (document.body.hasAttribute('data-entry')) {
  let saved;
  try { saved = localStorage.getItem(languageKey); } catch { /* optional storage */ }
  const destination = [...languageLinks].find(link => link.dataset.language === (saved === 'en' ? 'en' : 'ms'));
  if (destination) location.replace(destination.href);
} else {
  alignLanguageLinks();
  addEventListener('hashchange', alignLanguageLinks);
}

for (const menu of document.querySelectorAll('[data-menu]')) {
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
}

for (const group of document.querySelectorAll('[data-filter-group]')) {
  const controls = group.querySelector('[data-controls]');
  const items = [...group.querySelectorAll('[data-item]')];
  const search = group.querySelector('[data-search]');
  const filter = group.querySelector('[data-filter]');
  const feedback = group.querySelector('[data-feedback]');
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase(document.documentElement.lang);
  function update() {
    const query = normalize(search?.value.trim() ?? '');
    const selected = filter.value;
    let count = 0;
    for (const item of items) {
      const matched = (!selected || item.dataset.item === selected) && (!query || normalize(item.textContent).includes(query));
      item.hidden = !matched;
      if (matched) count++;
    }
    feedback.textContent = count ? feedback.dataset.label + ': ' + count : feedback.dataset.empty;
  }
  controls.hidden = false;
  search?.addEventListener('input', update);
  filter.addEventListener('change', () => {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const transition = document.startViewTransition(update);
      transition.ready.catch(() => {});
    } else {
      update();
    }
  });
}

const calculator = document.getElementById('rezeki-calculator');
if (calculator) {
  const currency = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-MY' : 'ms-MY', {
    style: 'currency', currency: 'MYR',
  });
  const result = calculator.querySelector('[data-calculator-result]');
  const error = calculator.querySelector('[data-calculator-error]');
  const inputs = [...calculator.querySelectorAll('input')];
  function update(focusError) {
    const totals = calculate(Object.fromEntries(new FormData(calculator)));
    for (const input of inputs) {
      input.setAttribute('aria-invalid', String(totals.errors.includes(input.name)));
    }
    error.hidden = totals.errors.length === 0;
    result.hidden = totals.errors.length !== 0;
    if (totals.errors.length) {
      if (focusError) calculator.elements.namedItem(totals.errors[0]).focus();
      return;
    }
    for (const output of result.querySelectorAll('[data-output]')) {
      output.textContent = currency.format(totals[output.dataset.output] / 100);
    }
  }
  calculator.hidden = false;
  calculator.addEventListener('submit', event => {
    event.preventDefault();
    update(true);
  });
  calculator.addEventListener('reset', event => {
    event.preventDefault();
    for (const input of inputs) input.value = input.defaultValue;
    update(false);
  });
  update(false);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('[data-enter]').forEach(element => observer.observe(element));
}
