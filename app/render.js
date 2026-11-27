// Turns the deal data into the cards the shopper sees. Every fact on a card
// comes from deals.js: product, store, both prices, the discount worked out
// from them, the verdict with its evidence, the check date and the source.

import { CHECKED_DATE, VERDICT_LABELS } from './deals.js';
import { discountPercent, formatPrice, savingAmount } from './filters.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function dealCard(deal) {
  const pct = discountPercent(deal);
  const save = savingAmount(deal);
  const verdictLabel = VERDICT_LABELS[deal.verdict];
  const lines = [];
  lines.push(`<article class="deal-card" data-id="${escapeHtml(deal.id)}">`);
  lines.push(`  <p class="card-top"><span class="card-category">${escapeHtml(deal.category)}</span><span class="card-store">${escapeHtml(deal.store)}</span></p>`);
  lines.push(`  <h3 class="card-product">${escapeHtml(deal.product)}</h3>`);
  lines.push(`  <p class="card-verdict"><span class="badge badge-${escapeHtml(deal.verdict)}">${escapeHtml(verdictLabel)}</span></p>`);
  lines.push('  <p class="card-price">');
  lines.push(`    <span class="sale-price">${escapeHtml(formatPrice(deal.sale, deal.monthly))}</span>`);
  lines.push(`    <span class="usual-price"><s>${escapeHtml(formatPrice(deal.usual, deal.monthly))}</s></span>`);
  lines.push(`    <span class="discount-badge">&minus;${pct}%</span>`);
  lines.push('  </p>');
  lines.push(`  <p class="card-saving">You save ${escapeHtml(formatPrice(save, deal.monthly))}</p>`);
  lines.push(`  <p class="card-evidence">${escapeHtml(deal.evidence)}</p>`);
  if (deal.alsoAt) lines.push(`  <p class="card-also">${escapeHtml(deal.alsoAt)}</p>`);
  if (deal.condition) lines.push(`  <p class="card-condition">Note: ${escapeHtml(deal.condition)}</p>`);
  lines.push(`  <p class="card-checked">Checked ${escapeHtml(CHECKED_DATE)} &middot; Source: ${escapeHtml(deal.source)}</p>`);
  lines.push(
    `  <a class="card-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>`,
  );
  lines.push('</article>');
  return lines.join('\n');
}

export function renderDeals(container, deals) {
  container.innerHTML = deals.map(dealCard).join('\n');
}
