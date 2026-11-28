// Deal scoring — every number on the page comes from sale and was prices only.
// pct: (was - sale) / was, rounded to the nearest whole percent.
// saved: was - sale, in dollars.
// score (0-100): rewards a deep cut, a big cash saving, and a verified new low.
//   score = round(min(100, pct * 0.7 + min(30, saved / 20) + (NEW LOW ? 8 : 0)))
// The TrueLow Ten is simply the 10 highest scores; nothing is hand-ranked.

export function pctOf(deal) {
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

export function scoreOf(deal) {
  const pct = pctOf(deal);
  const cash = Math.min(30, savedOf(deal) / 20);
  const bonus = deal.verdict === 'NEW LOW' ? 8 : 0;
  return Math.min(100, Math.round(pct * 0.7 + cash + bonus));
}

export function enrich(deal) {
  return { ...deal, pct: pctOf(deal), saved: savedOf(deal), score: scoreOf(deal) };
}

export function topTen(deals) {
  return deals.map(enrich).sort((a, b) => b.score - a.score || b.saved - a.saved).slice(0, 10);
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, '');
}

export const VERDICT_CLASS = { 'NEW LOW': 'v-new', 'STRONG': 'v-strong', 'ROUTINE': 'v-routine' };
