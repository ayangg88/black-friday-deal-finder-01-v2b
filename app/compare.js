// Cross-store comparison strip: same product at 2-4 stores, cheapest highlighted.
// Prices are the published Black Friday prices from COMPARISONS in deals.js.

import { money } from './ranking.js';

export function renderComparisons(list, mount) {
  mount.innerHTML = list.map((c) => {
    const cheapest = Math.min(...c.prices.map((p) => p.price));
    const rows = c.prices
      .slice()
      .sort((a, b) => a.price - b.price)
      .map((p) => {
        const best = p.price === cheapest;
        return `<li class="${best ? 'best' : ''}"><span class="cmp-store">${p.store}</span>` +
          `<span class="cmp-price">${money(p.price)}</span>` +
          (best ? '<span class="cmp-tag">CHEAPEST</span>' : '') + '</li>';
      })
      .join('');
    return `<article class="cmp-card"><h3>${c.product}</h3><ul>${rows}</ul><p>${c.note}</p></article>`;
  }).join('');
}
