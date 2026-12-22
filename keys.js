// lists every string that must have an Indonesian entry: t('...') literals in app.js + data strings shown through t()
const fs = require('fs'), src = fs.readFileSync(__dirname + '/src/app.js', 'utf8');
const lit = [...src.matchAll(/\bt\('((?:[^'\\]|\\.)*)'\)/g)].map(m => m[1].replace(/\\'/g, "'"));
[...src.matchAll(/\bt\(([^()]*\?[^()]*)\)/g)].forEach(m => [...m[1].matchAll(/'([^']+)'/g)].forEach(x => /[A-Z]/.test(x[1][0]) && lit.push(x[1])));
[...src.matchAll(/\blog\(\w+, '([^']+)'(?:, '([^']+)')?/g)].forEach(m => { lit.push(m[1]); if (m[2]) lit.push(m[2]); });
lit.push('Order cut-off passed');
// label tables passed to t() through variables: take capitalised or multi-word literals from their definition lines
const TABLES = ['ST', 'CST', 'CSTEPS', 'NAV', 'ASL', 'OF', 'OFX', 'BUCKETS', 'GF', 'LVL', 'CANCELW', 'RETW', 'SHORTW', 'routeDates'];
src.split('\n').filter(l => TABLES.some(n => l.startsWith(`const ${n} = `))).forEach(l => [...l.matchAll(/'([^']+)'/g)].map(m => m[1]).filter(x => /^[A-Z1-9]/.test(x) && /[a-z]/.test(x) && !/^c\d/.test(x)).forEach(x => lit.push(x)));
module.exports = (w) => {
  const data = w.eval(`[...CATS.map(c => c[1]), ...Object.values(TIERS).map(x => x.n), ...Object.values(TERMS).flatMap(x => [x.n, x.x]), ...ROUTES.map(r => r.n), ...STAFF.map(s => s.role), ...Object.values(HOLIDAYS),
    ...PRODUCTS.map(p => p.n), ...new Set(PRODUCTS.map(p => p.unit)), ...CUSTOMERS.flatMap(c => [c.type, ...c.pic.map(p => p.role), 'Accounts payable']), 'Main kitchen', 'Banquet kitchen',
    ...ORDERS.flatMap(o => o.log.flatMap(e => [e.a, ...(/^[A-Z][a-z]+ [a-z]/.test(e.x) ? [e.x] : [])])), ...RETURNS.map(r => r.why), 'System']`);
  return [...new Set([...lit, ...data])];
};
if (require.main === module) {
  const { JSDOM } = require('/Users/y444t0f6lp/Claude/Dari Scratchpad/timeblocking-test/node_modules/jsdom');
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const d = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/', beforeParse(w) { w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.scrollTo = () => {}; } });
  const ID = d.window.eval('ID'), ks = module.exports(d.window), miss = ks.filter(k => !(k in ID));
  console.log(ks.length, 'keys,', miss.length, 'missing'); if (process.argv[2]) console.log(JSON.stringify(miss));
}
