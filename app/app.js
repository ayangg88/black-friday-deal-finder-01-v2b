// TrueLow Ten — rendering, search, filters, sorting and the detail view.
// Routes: #/ (home: Top 10 + comparisons + full grid), #/grid (jump to the grid),
// #/deal/<id> (one deal, full evidence). All state lives in the URL hash and the
// filter controls; nothing is fetched over the network.

import { DEALS, COMPARISONS, CHECKED_ON } from './deals.js';
import { enrich, topTen, money, pctOf, savedOf, scoreOf, VERDICT_CLASS } from './ranking.js';
import { renderComparisons } from './compare.js';

const ALL = DEALS.map(enrich);
const CATEGORIES = [...new Set(ALL.map((d) => d.category))];
const STORES = [...new Set(ALL.map((d) => d.store))];

const state = { q: '', category: 'All', store: 'All', minPct: 0, sort: 'score' };

const $ = (sel) => document.querySelector(sel);

function badge(deal) {
  return `<span class="badge ${VERDICT_CLASS[deal.verdict]}">${deal.verdict}</span>`;
}

function dealCard(deal) {
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top"><span class="cat">${deal.category}</span>${badge(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${deal.product}</a></h3>
    <p class="store">${deal.store} · checked ${CHECKED_ON}</p>
    <div class="prices"><span class="sale">${money(deal.sale)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${deal.pct}%</span></div>
    <p class="save-line">You save ${money(deal.saved)} · Deal score <b>${deal.score}/100</b></p>
    <p class="evidence">${deal.evidence}</p>
    <a class="cta" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} →</a>
  </article>`;
}

function topRow(deal, rank) {
  return `<a class="top-row" href="#/deal/${deal.id}">
    <span class="rank">${rank}</span>
    <span class="top-main"><span class="top-name">${deal.product}</span>
      <span class="top-sub">${deal.store} · ${deal.evidence}</span></span>
    <span class="top-price"><span class="sale">${money(deal.sale)}</span>
      <span class="was">${money(deal.was)}</span></span>
    <span class="top-off">−${deal.pct}%</span>
    <span class="top-score"><b>${deal.score}</b><i>/100</i></span>
    ${badge(deal)}
  </a>`;
}

function renderTopTen() {
  $('#top10').innerHTML = topTen(ALL).map((d, i) => topRow(d, i + 1)).join('');
  $('#top10-count').textContent = '10 deals · ranked by deal score';
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = ALL.filter((d) =>
    (state.category === 'All' || d.category === state.category) &&
    (state.store === 'All' || d.store === state.store) &&
    d.pct >= state.minPct &&
    (!q || (d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)));
  const sorts = {
    score: (a, b) => b.score - a.score,
    pct: (a, b) => b.pct - a.pct,
    price: (a, b) => a.sale - b.sale,
    saved: (a, b) => b.saved - a.saved,
  };
  return list.sort(sorts[state.sort] || sorts.score);
}

function renderGrid() {
  const list = filtered();
  $('#grid').innerHTML = list.length
    ? list.map(dealCard).join('')
    : '<p class="empty">No deals match that search. Try clearing a filter.</p>';
  $('#result-count').textContent = `${list.length} of ${ALL.length} deals`;
}

function fillControls() {
  const cat = $('#f-category');
  cat.innerHTML = '<option>All</option>' + CATEGORIES.map((c) => `<option>${c}</option>`).join('');
  const store = $('#f-store');
  store.innerHTML = '<option>All</option>' + STORES.map((s) => `<option>${s}</option>`).join('');
  $('#f-search').addEventListener('input', (e) => { state.q = e.target.value; renderGrid(); });
  cat.addEventListener('change', (e) => { state.category = e.target.value; renderGrid(); });
  store.addEventListener('change', (e) => { state.store = e.target.value; renderGrid(); });
  $('#f-min').addEventListener('change', (e) => { state.minPct = Number(e.target.value); renderGrid(); });
  $('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
}

function renderDetail(id) {
  const deal = ALL.find((d) => d.id === id);
  const view = $('#detail-view');
  if (!deal) { view.hidden = true; $('#home-view').hidden = false; return; }
  const others = ALL.filter((d) => d.category === deal.category && d.id !== deal.id).slice(0, 3);
  view.innerHTML = `<p class="crumb"><a href="#/">← All deals</a> · ${deal.category}</p>
    <div class="detail">
      <div class="detail-head"><span class="cat">${deal.category}</span>${badge(deal)}
        <span class="score-chip">Deal score <b>${deal.score}/100</b></span></div>
      <h2>${deal.product}</h2>
      <p class="store">${deal.store}</p>
      <div class="detail-prices"><span class="sale big">${money(deal.sale)}</span>
        <span class="was big">${money(deal.was)}</span>
        <span class="off big">−${deal.pct}%</span></div>
      <p class="save-line">You save <b>${money(deal.saved)}</b> vs the usual price of ${money(deal.was)}.</p>
      <dl class="facts">
        <div><dt>Store</dt><dd>${deal.store}</dd></div>
        <div><dt>Checked</dt><dd>${CHECKED_ON}</dd></div>
        <div><dt>Source</dt><dd>${deal.source}</dd></div>
        <div><dt>Verdict</dt><dd>${deal.verdict} — ${deal.evidence}</dd></div>
        <div><dt>Condition</dt><dd>${deal.condition}</dd></div>
      </dl>
      <a class="cta big-cta" href="${deal.link}" target="_blank" rel="noopener">View at ${deal.store} →</a>
      <p class="fine">Price checked ${CHECKED_ON} from ${deal.source}. Prices change fast — confirm at the store before buying.</p>
      ${others.length ? `<h3>More in ${deal.category}</h3><div class="mini-grid">${others.map(dealCard).join('')}</div>` : ''}
    </div>`;
  view.hidden = false;
  $('#home-view').hidden = true;
  window.scrollTo(0, 0);
}

function route() {
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  document.body.classList.toggle('grid-first', hash === '#/grid');
  if (dealMatch) { renderDetail(dealMatch[1]); return; }
  $('#detail-view').hidden = true;
  $('#home-view').hidden = false;
  window.scrollTo(0, 0);
}

function stats() {
  const best = Math.max(...ALL.map((d) => d.pct));
  const total = ALL.reduce((s, d) => s + d.saved, 0);
  const lows = ALL.filter((d) => d.verdict === 'NEW LOW').length;
  $('#stat-deals').textContent = ALL.length;
  $('#stat-best').textContent = '−' + best + '%';
  $('#stat-saved').textContent = money(total);
  $('#stat-lows').textContent = lows;
}

renderTopTen();
renderComparisons(COMPARISONS, $('#compare-strip'));
fillControls();
renderGrid();
stats();
window.addEventListener('hashchange', route);
route();
