// Filtering and sorting for the deal list. Pure functions over the deal data:
// no DOM here, so the rules are easy to test and to read.

import { VERDICT_LABELS } from './deals.js';

export function discountPercent(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savingAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function formatPrice(value, monthly) {
  const text = '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return monthly ? text + '/mo' : text;
}

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function sortDeals(deals, sortKey) {
  const list = [...deals];
  switch (sortKey) {
    case 'discount':
      return list.sort((a, b) => discountPercent(b) - discountPercent(a) || savingAmount(b) - savingAmount(a));
    case 'savings':
      return list.sort((a, b) => savingAmount(b) - savingAmount(a));
    case 'price-asc':
      return list.sort((a, b) => a.sale - b.sale);
    case 'price-desc':
      return list.sort((a, b) => b.sale - a.sale);
    case 'name':
      return list.sort((a, b) => a.product.localeCompare(b.product));
    case 'best':
    default:
      return list.sort(
        (a, b) =>
          VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
          discountPercent(b) - discountPercent(a) ||
          savingAmount(b) - savingAmount(a),
      );
  }
}

// state: { q, category, store, minDiscount, verdict, sort }
export function filterDeals(deals, state) {
  const query = (state.q || '').trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (state.verdict && deal.verdict !== state.verdict) return false;
    if (state.minDiscount && discountPercent(deal) < Number(state.minDiscount)) return false;
    if (query) {
      const haystack = `${deal.product} ${deal.store} ${deal.category} ${VERDICT_LABELS[deal.verdict]}`.toLowerCase();
      if (!query.split(/\s+/).every((word) => haystack.includes(word))) return false;
    }
    return true;
  });
}

export function countByVerdict(deals, verdict) {
  return deals.filter((d) => d.verdict === verdict).length;
}

export function totalSavings(deals) {
  // Subscriptions are priced per month, so they stay out of this one-off total.
  return deals.filter((d) => !d.monthly).reduce((sum, d) => sum + savingAmount(d), 0);
}
