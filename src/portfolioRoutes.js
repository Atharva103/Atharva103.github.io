// Keep section fragments and the existing React transitions; give each portfolio
// a real path so the standard Cloudflare beacon can distinguish its page views.
const base = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
const paths = { launch: base, tech: `${base}tech/`, life: `${base}life/` };
export const PORTFOLIO_ROUTE_EVENT = 'atharva:routechange';

export function portfolioPage() {
  const { pathname, hash } = window.location;
  if (hash.startsWith('#life')) return 'life';
  const path = pathname.replace(/\/?$/, '/');
  if (path === paths.life) return 'life';
  return path === paths.tech ? 'tech' : 'launch';
}

export function navigatePortfolio(page, { replace = false, hash = page === 'life' ? '#life' : page === 'tech' ? '#home' : '', notify = true } = {}) {
  if (!Object.hasOwn(paths, page)) throw new Error('Unknown portfolio page');
  const { pathname, search, hash: currentHash } = window.location;
  if (pathname === paths[page] && currentHash === hash) return;
  window.history[replace ? 'replaceState' : 'pushState'](window.history.state, '', `${paths[page]}${search}${hash}`);
  if (notify) window.dispatchEvent(new Event(PORTFOLIO_ROUTE_EVENT));
}

export function initializePortfolioRoutes() {
  const hash = window.location.hash;
  let page = portfolioPage();
  // Existing shared /#life and /#projects links continue to open the same view.
  if (page === 'launch' && hash && hash !== '#home') page = 'tech';
  if (page !== 'launch') navigatePortfolio(page, { replace: true, hash: page === 'life' && !hash.startsWith('#life') ? '#life' : hash, notify: false });
}
