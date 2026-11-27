// Wiring for Deal Beacon: reads the filter state from the page and the URL
// hash, re-renders the deal list on every change, and keeps the hash in step
// so a filtered view can be shared or screenshotted.

import { CATEGORIES, DEALS, STORES } from './deals.js';
import { countByVerdict, filterDeals, sortDeals, totalSavings } from './filters.js';
import { renderDeals } from './render.js';

const $ = (id) => document.getElementById(id);

const searchInput = $('search');
const sortSelect = $('sort');
const storeSelect = $('store');
const minDiscountSelect = $('min-discount');
const verdictSelect = $('verdict');
const categoryRow = $('categories');
const clearButton = $('clear-filters');
const dealsContainer = $('deals');
const resultCount = $('result-count');
const emptyNote = $('empty');

function readHashState() {
  const hash = window.location.hash.replace(/^#\/?\?/, '');
  const params = new URLSearchParams(hash);
  return {
    q: params.get('q') || '',
    category: params.get('cat') || '',
    store: params.get('store') || '',
    minDiscount: params.get('min') || '0',
    verdict: params.get('verdict') || '',
    sort: params.get('sort') || 'best',
  };
}

function writeHashState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('cat', state.category);
  if (state.store) params.set('store', state.store);
  if (state.minDiscount && state.minDiscount !== '0') params.set('min', state.minDiscount);
  if (state.verdict) params.set('verdict', state.verdict);
  if (state.sort && state.sort !== 'best') params.set('sort', state.sort);
  const query = params.toString();
  history.replaceState(null, '', query ? '#/?' + query : '#/');
}

function readState() {
  return {
    q: searchInput.value,
    category: categoryRow.querySelector('.chip[aria-pressed="true"]')?.dataset.category || '',
    store: storeSelect.value,
    minDiscount: minDiscountSelect.value,
    verdict: verdictSelect.value,
    sort: sortSelect.value,
  };
}

function applyStateToControls(state) {
  searchInput.value = state.q;
  sortSelect.value = state.sort;
  storeSelect.value = state.store;
  minDiscountSelect.value = state.minDiscount;
  verdictSelect.value = state.verdict;
  for (const chip of categoryRow.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', chip.dataset.category === state.category ? 'true' : 'false');
  }
}

function render() {
  const state = readState();
  const visible = sortDeals(filterDeals(DEALS, state), state.sort);
  renderDeals(dealsContainer, visible);
  const total = DEALS.length;
  resultCount.textContent =
    visible.length === total
      ? `Showing all ${total} deals, best first.`
      : `Showing ${visible.length} of ${total} deals.`;
  emptyNote.hidden = visible.length !== 0;
  writeHashState(state);
}

function buildCategoryChips(activeCategory) {
  const chips = [{ label: 'All categories', value: '' }, ...CATEGORIES.map((c) => ({ label: c, value: c }))];
  categoryRow.innerHTML = chips
    .map(
      (chip) =>
        `<button type="button" class="chip" data-category="${chip.value}" aria-pressed="${chip.value === activeCategory}">${chip.label}</button>`,
    )
    .join('');
}

function buildStoreOptions() {
  for (const store of STORES) {
    const option = document.createElement('option');
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

function fillStats() {
  $('stat-deals').textContent = String(DEALS.length);
  $('stat-lows').textContent = String(countByVerdict(DEALS, 'new-low'));
  $('stat-strong').textContent = String(countByVerdict(DEALS, 'strong'));
  $('stat-savings').textContent =
    '$' + Math.round(totalSavings(DEALS)).toLocaleString('en-US');
}

categoryRow.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;
  for (const other of categoryRow.querySelectorAll('.chip')) {
    other.setAttribute('aria-pressed', other === chip ? 'true' : 'false');
  }
  render();
});

for (const control of [searchInput, sortSelect, storeSelect, minDiscountSelect, verdictSelect]) {
  control.addEventListener('input', render);
  control.addEventListener('change', render);
}

clearButton.addEventListener('click', () => {
  applyStateToControls({ q: '', category: '', store: '', minDiscount: '0', verdict: '', sort: 'best' });
  render();
});

window.addEventListener('hashchange', () => {
  applyStateToControls(readHashState());
  render();
});

buildStoreOptions();
const initialState = readHashState();
buildCategoryChips(initialState.category);
applyStateToControls(initialState);
fillStats();
render();
