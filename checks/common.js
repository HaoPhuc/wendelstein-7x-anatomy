// common.js: helpers shared by the check scripts.
const A = window.__app;
const out = [];
const ok = (cond, msg) => { out.push(`${cond ? 'PASS' : 'FAIL'} ${msg}`); return !!cond; };
const warn = (msg) => out.push(`WARN ${msg}`);
const frames = (n = 1) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
async function settle(maxMs = 5000) {
  await frames(2);
  const t0 = performance.now();
  let calm = 0;
  while (performance.now() - t0 < maxMs) { await frames(1); calm = A.still() ? calm + 1 : 0; if (calm >= 3) return true; }
  out.push(`FAIL the view never settled in ${maxMs} ms`);
  return false;
}
function freeRect() {
  const c = document.querySelector('canvas').getBoundingClientRect(), ins = A.insets();
  return { left: c.left + ins.l, right: c.right - ins.r, top: c.top + ins.t, bottom: c.bottom - ins.b };
}
const inside = (r, f, slack = 2) => r.left >= f.left - slack && r.right <= f.right + slack && r.top >= f.top - slack && r.bottom <= f.bottom + slack;
const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const fmt = (r) => `[${[r.left, r.top, r.right, r.bottom].map((v) => Math.round(v)).join(', ')}]`;
function covers(r) {
  return [...document.querySelectorAll('header.top, #banner, #isobar, #inspPanel')]
    .filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed').filter((e) => meets(e.getBoundingClientRect(), r))
    .map((e) => e.id || e.tagName.toLowerCase());
}
const shown = (e) => !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
