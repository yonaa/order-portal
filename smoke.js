// jsdom smoke test: node smoke.js  (jsdom from the TB project's node_modules)
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');
const html = require('fs').readFileSync(__dirname + '/demo/index.html', 'utf8');
const KEY = 'kal-orders-v1';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const boot = (pre) => new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/', pretendToBeVisual: true,
  beforeParse(w) { if (pre) w.localStorage.setItem(KEY, pre); w.matchMedia = () => ({ matches: false, addEventListener() { } }); w.scrollTo = () => { }; w.Element.prototype.scrollIntoView = () => { }; w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; } });
const sleep = () => new Promise(r => setTimeout(r, 15));

(async () => {
// old / broken states must not blank the page
for (const pre of ['{"v":1,"lang":"id"}', 'not json', '{"v":1,"orders":[],"invs":[]}', '{"v":1,"orders":[{"id":"x"}],"invs":[],"rets":[],"custs":[{}],"stock":{},"carts":{},"ent":{"lines":[]},"chk":{}}', 'null', '[]']) {
  const x = boot(pre), e2 = []; x.window.addEventListener('error', e => e2.push(e.message)); await sleep();
  ok(x.window.document.querySelector('#view').textContent.length > 200 && !e2.length && !/Error:/.test(x.window.document.querySelector('#view').textContent), 'old state ' + pre + ' ' + e2.join());
}
const dom = boot();
const w = dom.window, d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
const errs = []; w.addEventListener('error', e => errs.push(e.message));
const click = async el => { if (!el) throw new Error('no element ' + new Error().stack.split('\n')[2]); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); await sleep(); };
const nav = async h => { w.location.hash = h; await sleep(); };
const txt = () => $('#view').textContent;
const btnT = s => $$('#view button, #view a').find(b => b.textContent.includes(s));
const submit = async f => { if (!f) throw new Error('no form ' + new Error().stack.split('\n')[2]); f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(); };
const type = async (el, v) => { el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(); };
const key = async (el, k) => { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); await sleep(); };
const st = () => JSON.parse(w.localStorage.getItem(KEY));
const dl = async () => { await submit($('#dlg form')); };
const calc = w.eval('calc'), rp = n => 'Rp ' + n.toLocaleString('en-US');
await sleep();

// i18n completeness: every t('...') literal, label table and data string has an Indonesian entry
const ID = w.eval('ID'), keys = require('./keys.js')(w), miss = keys.filter(k => !(k in ID));
ok(keys.length > 500 && !miss.length, 'ID missing: ' + miss.slice(0, 20).join(' | '));
ok($('title').textContent === 'Kalandra orders' && $('meta[name="claude:search"]').content.length > 100, 'title + search meta');

// PPN math: DPP = round(net*11/12), PPN = round(DPP*12%), total = net + PPN
const m1 = calc([{ q: 1, list: 1000000, pr: 1000000 }]); ok(m1.dpp === 916667 && m1.ppn === 110000 && m1.total === 1110000, 'PPN 1jt ' + JSON.stringify(m1));
const m2 = calc([{ q: 7, list: 89000, pr: 86300 }, { q: 3, list: 285000, pr: 276500 }]); ok(m2.net === 1433600 && m2.dpp === Math.round(1433600 * 11 / 12) && m2.total === m2.net + m2.ppn && m2.disc === 7 * 2700 + 3 * 8500, 'PPN mixed ' + JSON.stringify(m2));

// customer home (Senandika Coffee, everyday reorder)
ok(txt().includes('Welcome back, Laras') && txt().includes('Quick reorder') && txt().includes('Demo data. Fictional company'), 'customer home');
ok(!$('.note.d') && w.document.querySelectorAll('.cm .cseg i').length === 48 && [...w.document.querySelectorAll('.cmr')].length > 0, 'no overdue banner, credit bar with its parts');
ok((html.match(/\.sg\{/g) || []).length === 1, 'switch class .sg is styled once, nothing else reuses it');

// catalog
await nav('shop'); const n0 = $$('.pc').length; ok(n0 === w.eval('PRODUCTS.length') && n0 >= 40, 'catalog cards ' + n0);
await click($('[data-cat=dai]')); ok($$('.pc').length === 7, 'dairy filter ' + $$('.pc').length);
ok($$('.pc').find(c => c.textContent.includes('Almond milk')).querySelector('button[disabled]'), 'out of stock disabled');
ok(txt().includes('Low stock') && txt().includes('In stock') && !/\d+ (cartons|units) left/.test(txt()), 'stock indication without numbers');
await click($('[data-cat=""]')); await type($('#ps'), 'cocoa'); ok($$('.pc').length === 1, 'search');
const nc = st().carts.c1.lines.length; await click($('[data-add=B05]')); ok(st().carts.c1.lines.length === nc + 1 && st().carts.c1.lines.find(l => l.p === 'B05').q === 2, 'add to cart at MOQ');
await click($('[data-inc=B05]')); ok(st().carts.c1.lines.find(l => l.p === 'B05').q === 3, 'stepper +');
await click($('[data-dec=B05]')); await click($('[data-dec=B05]')); ok(!st().carts.c1.lines.find(l => l.p === 'B05'), 'stepper below MOQ removes');
ok($('.sbar') && $('.sbar').textContent.includes('View cart'), 'sticky cart bar');
await type($('#ps'), '');

// cart / checkout (prefilled)
await nav('cart'); ok(txt().includes('Cart & checkout') && $$('#cof .ln').length === 5 && $('#f-po').value === 'PO/SND/2612/044', 'cart prefilled');
const dates = $$('input[name=date]').map(x => x.value); ok(dates[0] === '2026-12-28' && !dates.includes('2026-12-24') && !dates.includes('2026-12-31') && dates.every(x => [1, 4].includes(new Date(x).getDay())), 'route days Mon/Thu, holidays skipped ' + dates.join());
ok(txt().includes('Christmas Eve') && txt().includes("New Year's Eve"), 'skipped holidays explained');
ok($('input[name=date]:checked')?.value === '2026-12-28', 'first valid date preselected');
const c1 = w.eval(`(${'() => { const c = CUSTOMERS[0]; return [["C01",12],["D02",10],["S01",12],["S02",6],["P02",2]].map(([p,q]) => mkLine(c, p, q)); }'})()`), x1 = calc(c1);
ok($('.tot').textContent.includes(rp(x1.total)) && $('.tot').textContent.includes(rp(x1.ppn)) && $('.tot').textContent.includes(rp(x1.dpp)) && x1.total === x1.net + x1.ppn, 'cart totals reconcile ' + x1.total);
await submit($('#cof')); const o1 = st().orders.at(-1);
ok(w.location.hash === '#my-' + o1.id && o1.st === 'placed' && !o1.hold && o1.date === '2026-12-28' && o1.by === 'portal' && o1.po === 'PO/SND/2612/044', 'order placed ' + w.location.hash + ' ' + o1.st);
ok($('#toast').textContent.includes('Order placed') && txt().includes('Order received') && st().carts.c1.lines.length === 0, 'order detail after submit');
await click($('[data-reorder]')); ok(w.location.hash === '#cart' && st().carts.c1.lines.length === 5, 'reorder fills cart');

// customer cancel before confirmation + undo
await nav('my-' + o1.id); await click($('[data-ccancel]')); await dl(); ok(st().orders.find(o => o.id === o1.id).st === 'cancelled' && txt().includes('Cancelled'), 'customer cancel');
await click($('#undo')); ok(st().orders.find(o => o.id === o1.id).st === 'placed', 'undo cancel');

// switch viewing-as: near credit limit (Hotel Sagara) -> credit block note -> placed on credit review
await click($('[data-pop=as]')); ok($$('.pop [data-as]').length === 6, 'viewing-as menu');
await click($('[data-as=c2]')); ok(txt().includes('Hotel Sagara') || txt().includes('Bonifasius'), 'as c2');
await nav('cart'); ok(txt().includes('Over your credit limit by'), 'credit limit warning');
ok($$('input[name=date]').every(x => [2, 5].includes(new Date(x.value).getDay())) && !$$('input[name=date]').some(x => x.value === '2026-12-25'), 'Tue/Fri route, 25 Dec skipped');
await type($('#f-po'), ''); await submit($('#cof')); ok(txt().includes('Your company requires a PO number') && w.location.hash === '#cart', 'PO required for hotel');
await type($('#f-po'), 'PO/HSM/2612/0912'); await submit($('#cof')); const o2 = st().orders.at(-1);
ok(o2.cust === 'c2' && o2.hold?.why === 'limit' && txt().includes('Credit review'), 'credit hold on over-limit order');

// overdue customer: banner + hold
await click($('[data-pop=as]')); await click($('[data-as=c3]')); ok($('.note.d') && txt().includes('days overdue'), 'overdue banner');
await nav('cart'); ok(txt().includes('Credit review needed'), 'overdue credit review');
const d3 = $$('input[name=date]').map(x => x.value); ok(d3[0] === '2026-12-23' && $('.dates label small').textContent.includes('15:00 today'), 'Wed route: tomorrow allowed before 15:00 cut-off ' + d3[0]);

// minimum order (Kedai Lereng, COD)
await click($('[data-pop=as]')); await click($('[data-as=c4]')); await nav('cart');
await click($('[data-rm=D01]')); await click($('[data-rm=S02]')); await type($('#cq-C03'), '9'); await submit($('#cof'));
ok(txt().includes('Minimum order is') && w.location.hash === '#cart', 'minimum order blocks');
ok(txt().includes('Pay the driver on delivery'), 'COD terms shown');
// public check order: hit + miss
await nav('check'); await submit($('#chk')); ok(txt().includes('On the way') && txt().includes('B 9142 KCX') && $$('.tl li').length === 5, 'check order hit');
await type($('#f-cid'), 'someone@else.id'); await submit($('#chk')); ok(txt().includes('No order matches'), 'check order miss');
await type($('#f-cid'), 'dimas@kedailereng.contoh.id'); await submit($('#chk')); ok(txt().includes('On the way'), 'check order by email');
// prepaid: upload transfer proof
await click($('[data-pop=as]')); await click($('[data-as=c6]')); const op = st().orders.find(o => o.cust === 'c6' && o.st === 'confirmed');
await nav('my-' + op.id); ok(txt().includes('Please transfer the total'), 'prepaid transfer prompt');
await click($('[data-proof]')); await dl(); ok(st().orders.find(o => o.id === op.id).pay.proof && txt().includes('Transfer proof received'), 'proof uploaded');
// return request on a partly delivered order
await click($('[data-pop=as]')); await click($('[data-as=c1]')); const pp = st().orders.find(o => o.cust === 'c1' && o.st === 'partial');
await nav('my-' + pp.id); ok($$('th').some(th => th.textContent === 'Delivered') && txt().includes('Some items were short'), 'ordered vs delivered');
await click($('[data-ret]')); await dl(); ok(st().rets.some(r => r.order === pp.id && r.st === 'requested') && txt().includes('Waiting for review'), 'return request');

// ---------- internal ----------
await click($('[data-role=int]')); ok($$('.kpi').length === 6 && txt().includes('Needs attention'), 'dashboard');
ok(['Credit hold', 'Proof to verify', 'Past delivery date', 'Return requested', 'Partly delivered, not invoiced', 'Short stock'].every(s => txt().includes(s)), 'attention items');
ok($$('.bars').length === 4 && txt().includes('Low stock blocking orders') && $$('.bar').some(b => b.textContent.includes('Oat milk')), 'bars incl. blocking stock');
await click($('a.kpi[href="#ords-hold"]')); ok($$('#view tbody tr').length >= 3 && $$('#view tbody tr').every(r => r.textContent.includes('Credit hold')), 'kpi -> credit holds list ' + $$('#view tbody tr').map(r => r.textContent.slice(0, 80)).join(' || '));
await click($('[data-pop=fr]')); ok($('.pop'), 'route popover'); await key(d.body, 'Escape'); ok(!$('.pop'), 'Esc closes popover');
await click($('[data-pop=fr]')); await click($('body')); ok(!$('.pop'), 'outside click closes');

// fast order entry (prefilled key account)
await nav('new'); ok(txt().includes('Grand Laguna') && $$('#nef tbody tr').length === 3 && txt().includes('Contract'), 'entry prefilled');
await type($('#sq'), 'D02'); ok($$('[data-addp]').length === 1 && $('[data-addp]').textContent.includes('Cikarang'), 'sku search shows stock per warehouse');
await key($('#sq'), 'Enter'); ok($$('#nef tbody tr').length === 4 && $('#sq').value === '' && d.activeElement.id === 'sq', 'Enter adds line, focus back');
await type($('#eq-3'), '10'); ok(st().ent.lines[3].q === 10 && $('.cm'), 'qty edit + live credit');
await submit($('#nef')); const oe = st().orders.at(-1); ok(w.location.hash === '#ord-' + oe.id && oe.st === 'placed' && oe.by === 'a1' && oe.lines.length === 4, 'entry placed ' + oe.st + w.location.hash + oe.id + oe.by + oe.lines.length + txt().slice(0, 300));
await nav('new'); await type($('#cq'), 'palma'); ok($$('[data-pickc]').length === 1, 'customer search'); await key($('#cq'), 'Enter'); ok(txt().includes('Hotel Palma') && txt().includes('overdue'), 'Enter picks customer, overdue warning');

// confirm with stock reservation + partial (Arunika, oat milk short in Surabaya)
const oa = st().orders.find(o => o.cust === 'c5' && o.st === 'placed'); await nav('ord-' + oa.id);
ok(txt().includes('Not enough stock in Surabaya'), 'short stock note');
const sbyBefore = st().orders.filter(o => ['confirmed', 'paid', 'packed'].includes(o.st) && o.wh === 'SBY').flatMap(o => o.lines).filter(l => l.p === 'D03').reduce((a, l) => a + l.res, 0);
await click(btnT('Confirm & reserve stock')); ok($('#dlg').open && $$('#dlg input[name=mode]').length === 2, 'confirm dialog with partial/backorder choice');
await click($('#dlg [data-cwh=CKR]')); ok($('#dlg [data-cwh=CKR][aria-pressed=true]'), 'switch warehouse in dialog'); await click($('#dlg [data-cwh=SBY]'));
$('#dlg input[value=partial]').checked = true; await dl();
const oa2 = st().orders.find(o => o.id === oa.id), oat = oa2.lines.find(l => l.p === 'D03');
ok(oa2.st === 'confirmed' && oat.res === 10 && oat.cut === 6 && !oa2.bo, 'partial: reserved 10, cut 6');
await nav('prod-D03'); ok($$('#view tbody tr')[1].textContent.includes(String(sbyBefore + 10)), 'product page shows reserved');
await nav('ord-' + oa.id); ok(txt().includes('Cut 6'), 'cut shown on line');
// backorder mode (Seduh Pagi: matcha out in Cikarang)
const ob = st().orders.find(o => o.cust === 'c23' && o.st === 'placed'); await nav('ord-' + ob.id); await click(btnT('Confirm & reserve stock')); await dl();
const ob2 = st().orders.find(o => o.id === ob.id), bo = st().orders.find(o => o.id === ob2.bo); ok(ob2.st === 'confirmed' && bo && bo.st === 'placed' && bo.parent === ob.id && bo.lines.some(l => l.p === 'C08' && l.q === 2), 'backorder created');

// credit override needs finance approval
const oh = st().orders.find(o => o.cust === 'c13' && o.st === 'placed'); await nav('ord-' + oh.id);
ok(btnT('Confirm & reserve stock').disabled && txt().includes('Override needs finance approval'), 'confirm blocked on hold');
await click(btnT('Approve as Sekar')); ok(st().orders.find(o => o.id === oh.id).hold.ok?.who === 'f1' && !btnT('Confirm & reserve stock').disabled, 'finance approval releases hold');

// ship -> partial deliver -> invoice -> payment (Arunika packed order for today's Bali run)
const os = st().orders.find(o => o.cust === 'c5' && o.st === 'packed'); await nav('ord-' + os.id);
const stk0 = st().stock.C01.SBY; await click(btnT('Ship')); await dl();
const os2 = st().orders.find(o => o.id === os.id); ok(os2.st === 'shipped' && os2.ship.drv && os2.ship.plate && st().stock.C01.SBY === stk0 - 20, 'shipped, stock deducted');
await click(btnT('Record delivery')); $('#dq-0').value = '25'; await dl(); ok($('#dqerr') && !$('#dqerr').hidden, 'delivery qty validated');
$('#dq-0').value = '18'; await dl(); const os3 = st().orders.find(o => o.id === os.id);
ok(os3.st === 'partial' && os3.lines[0].dl === 18 && st().stock.C01.SBY === stk0 - 18 && os3.pod.by, 'partial delivery, refused back to stock');
await click(btnT('Create invoice')); const iv = st().invs.at(-1), os4 = st().orders.find(o => o.id === os.id);
ok(iv.order === os.id && iv.amt === calc(os4.lines, l => l.dl ?? 0).total && iv.due === '2027-01-21' && /^INV-2612-\d{4}$/.test(iv.no) && iv.fp.length === 17, 'invoice on delivered qty ' + iv.amt);
await nav('inv-' + iv.id); ok(txt().includes('Tax invoice no.') && txt().includes(iv.fp) && $('.inv') && txt().includes(rp(iv.amt)), 'invoice view');
await click(btnT('Record payment')); await dl(); ok($('#muterr') && !$('#muterr').hidden, 'payment needs mutation match');
$('#mut').checked = true; await dl(); ok(st().invs.find(v => v.id === iv.id).paid && st().orders.find(o => o.id === os.id).st === 'completed', 'paid -> completed');

// verify transfer proof (Dua Bunga, prepaid)
const ov = st().orders.find(o => o.cust === 'c12' && o.st === 'confirmed'); await nav('ord-' + ov.id);
ok(btnT('Mark picked & packed').disabled, 'packing blocked until paid');
await click(btnT('Verify transfer')); $('#mut').checked = true; await dl(); ok(st().orders.find(o => o.id === ov.id).st === 'paid' && !btnT('Mark picked & packed').disabled, 'transfer verified -> paid');
await click(btnT('Mark picked & packed')); ok(st().orders.find(o => o.id === ov.id).st === 'packed', 'packed');

// cancel + undo (internal)
const oc = st().orders.find(o => o.cust === 'c16' && o.st === 'placed'); await nav('ord-' + oc.id);
await click(btnT('Cancel order')); $('#f-cw').value = 'Duplicate order'; await dl(); ok(st().orders.find(o => o.id === oc.id).st === 'cancelled' && txt().includes('Duplicate order'), 'cancelled with reason');
await click($('#undo')); ok(st().orders.find(o => o.id === oc.id).st === 'placed', 'undo restores');

// return approval -> credit note on invoice
const rr = st().rets.find(r => r.st === 'requested' && st().orders.find(o => o.id === r.order).cust === 'c8'); await nav('ord-' + rr.order);
const ivr = st().invs.find(v => v.order === rr.order), due0 = ivr.amt - ivr.cn; await click(btnT('Approve return and credit'));
const ivr2 = st().invs.find(v => v.id === ivr.id); ok(st().rets.find(r => r.id === rr.id).st === 'approved' && ivr2.cn > 0 && ivr2.amt - ivr2.cn < due0, 'return credit note');

// orders list: bulk confirm
await nav('ords-confirm'); const selN = $$('[data-sel]').length; ok(selN >= 2, 'confirmable rows ' + selN);
$('#selall').checked = true; $('#selall').dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(); await click($('#bulk')); ok($('#toast').textContent.includes('confirmed'), 'bulk confirm ' + $('#toast').textContent);
await type($('#oq'), 'Sagara'); ok($$('#view tbody tr').every(r => r.textContent.includes('Sagara')), 'orders search');

// AR aging
await nav('ar'); const S0 = st(), open = S0.invs.filter(v => !v.paid);
ok($$('.bars .bar').length === 5 && $$('.kpi').length === 4, 'aging bars + kpis');
await click($('[data-arf=b4]')); ok($$('#view tbody tr').length >= 1 && txt().includes('Kafe Buku'), '>90 bucket');
await click($('[data-arf=b3]')); ok(txt().includes('Sate Nusantara'), '61-90 bucket');
await click($('[data-arf=b2]')); ok(txt().includes('Dapur Tiga Saudara'), '31-60 bucket');
await nav('cust-c3'); ok($$('.bars .bar').length === 5 && txt().includes('Receivables aging') && txt().includes('Tiga Saudara Puri'), 'customer detail aging + outlets');
await nav('prods'); await click($('[data-gf=short]')); ok($$('#view tbody tr').length >= 1, 'blocking filter');

// Indonesian
await click($('[data-lang=id]')); await nav('dash'); ok(txt().includes('Perlu perhatian') && txt().includes('Order hari ini') && d.documentElement.lang === 'id', 'Bahasa Indonesia');
ok(![...$('#nav').querySelectorAll('span')].some(s => s.textContent === 'AR') && $('#nav a[href="#ar"] .ls').textContent === 'Piutang', 'phone tab says Piutang'); ok(!/Short stock|Partly delivered/.test(txt()), 'attention labels translated'); await nav('ar'); ok(!/All open/.test(txt()), 'filter translated'); await nav('dash');
await nav('ar'); ok(/Rp \d{1,3}(\.\d{3})+/.test(txt()) || /Rp \d+,\d jt/.test(txt()), 'ID money format');
await nav('ord-' + os.id); ok(/Rp \d{1,3}(\.\d{3})+/.test(txt()) && !/Rp \d{1,3}(,\d{3})+/.test(txt()), 'ID rupiah grouping');
await click($('[data-role=cust]')); ok(txt().includes('Selamat datang kembali'), 'ID customer home');
await click($('[data-lang=en]'));

// theme follows host data-theme
d.documentElement.dataset.theme = 'light'; await sleep(); ok(d.body.classList.contains('light'), 'light theme from host');
d.documentElement.dataset.theme = 'dark'; await sleep(); ok(!d.body.classList.contains('light'), 'dark theme from host');
await click($('[data-pop=more]')); await click($('.pop [data-theme=light]')); ok(d.body.classList.contains('light'), 'theme override');

// reset + reload keeps working
await click($('[data-pop=more]')); await click($('#reset')); ok(st().orders.length === w.eval('ORDERS.length') && st().theme === 'light', 'reset demo data');
const again = boot(w.localStorage.getItem(KEY)); await sleep(); ok(again.window.document.querySelector('#view').textContent.length > 200, 'reload from saved state');

ok(!errs.length, 'no JS errors: ' + errs.join(' | '));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e.message); console.log(`${pass} passed, ${fail + 1} failed`); process.exit(1); });
