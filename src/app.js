{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let S;
const t = s => S.lang === 'id' ? (ID[s] ?? s) : s;
const loc = () => S.lang === 'id' ? 'id-ID' : 'en-GB';
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TD = iso(TODAY);
const fD = s => s ? pd(s).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fW = s => s ? pd(s).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' }) : '—';
const dTo = s => Math.round((pd(s) - TODAY) / 864e5);
const grp = n => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, S.lang === 'id' ? '.' : ',');
const rp = n => (n < 0 ? '−' : '') + 'Rp ' + grp(n);
const nf = n => (n < 0 ? '−' : '') + grp(n);
const jt = n => { const v = (n / 1e6).toFixed(1); return 'Rp ' + (S.lang === 'id' ? v.replace('.', ',') + ' jt' : v + ' M'); };
const ini = n => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const dayN = s => { const n = dTo(s); return n === 0 ? t('today') : n === 1 ? t('tomorrow') : n === -1 ? t('yesterday') : fW(s); };

const I = {
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
  ok: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l5 5L20 7"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/></svg>',
  truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h11v10H3zM14 9h4l3 4v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>',
  more: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  file: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg>',
};

/* ---------- state helpers ---------- */
const KEY = 'kal-orders-v1';
const O = id => S.orders.find(o => o.id === id), CU = id => S.custs.find(c => c.id === id), INV = id => S.invs.find(v => v.id === id);
const staff = id => STAFF.find(s => s.id === id), who = w => staff(w)?.name || t(w);
const pn = id => t(P(id).n);
const catN = id => t(CATS.find(c => c[0] === id)?.[1] || id);
const rN = id => t(ROUTES.find(r => r.id === id)?.n || id);
const outN = (c, i) => t(c.outlets[i]?.n || c.outlets[0].n);
const eq = l => l.dl ?? (l.q - (l.cut || 0));
const ST = {
  draft: { n: 'Draft', h: 'grey' }, placed: { n: 'Placed', h: 'blue' }, confirmed: { n: 'Confirmed', h: 'indigo' }, paid: { n: 'Paid', h: 'purple' }, packed: { n: 'Packed', h: 'purple' },
  shipped: { n: 'Shipped', h: 'orange' }, partial: { n: 'Partially delivered', h: 'orange' }, delivered: { n: 'Delivered', h: 'green' }, completed: { n: 'Completed', h: 'green' },
  cancelled: { n: 'Cancelled', h: 'red' }, returned: { n: 'Returned', h: 'red' },
};
const CST = { draft: 'Draft', placed: 'Received', confirmed: 'Being prepared', paid: 'Being prepared', packed: 'Being prepared', shipped: 'On the way', partial: 'Partly delivered', delivered: 'Delivered', completed: 'Delivered', cancelled: 'Cancelled', returned: 'Returned' };
const holdOn = o => o.hold && !o.hold.ok && o.st === 'placed';
const stB = (o, cust) => `<span class="badge st-${ST[o.st].h}"><i></i>${esc(t(cust ? CST[o.st] : ST[o.st].n))}</span>${holdOn(o) ? ` <span class="badge st-red"><i></i>${t(cust ? 'Credit review' : 'Credit hold')}</span>` : ''}${!cust && proofWait(o) ? ` <span class="badge st-purple"><i></i>${t('Proof to verify')}</span>` : ''}`;
const badge = (h, l) => `<span class="badge st-${h}"><i></i>${esc(l)}</span>`;
const proofWait = o => o.pay?.proof && !o.pay.ok && !['cancelled'].includes(o.st);
const live = o => !['draft', 'cancelled'].includes(o.st);
let undoSnap = null, pop = null;
const snap = () => undoSnap = JSON.stringify({ orders: S.orders, invs: S.invs, rets: S.rets, stock: S.stock, carts: S.carts, ent: S.ent, seq: S.seq, iseq: S.iseq });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const log = (o, a, x = '', by = ME) => o.log.push({ t: TD, tm: hm(NOW_MIN), who: by, a, x });

/* ---------- stock: reserved at Confirmed, deducted at Shipped ---------- */
const RES_ST = ['confirmed', 'paid', 'packed'];
const resv = (pid, wh) => S.orders.reduce((a, o) => a + (RES_ST.includes(o.st) && o.wh === wh ? o.lines.filter(l => l.p === pid).reduce((x, l) => x + (l.res || 0), 0) : 0), 0);
const onH = (pid, wh) => S.stock[pid]?.[wh] ?? 0;
const avail = (pid, wh) => onH(pid, wh) - resv(pid, wh);
const waitQ = (pid, wh) => S.orders.reduce((a, o) => a + (o.st === 'placed' && o.wh === wh ? o.lines.filter(l => l.p === pid).reduce((x, l) => x + l.q, 0) : 0), 0);
const lvl = (pid, wh) => { const a = avail(pid, wh); return a <= 0 ? 'out' : a < P(pid).lo ? 'low' : 'in'; };
const LVL = { in: ['green', 'In stock'], low: ['orange', 'Low stock'], out: ['red', 'Out of stock'] };
const lvB = (pid, wh) => { const [h, l] = LVL[lvl(pid, wh)]; return badge(h, t(l)); };

/* ---------- credit ---------- */
const odInv = cid => S.invs.filter(v => v.cust === cid && invDue(v) > 0 && v.due < TD);
const odDays = v => -dTo(v.due);
const credit = (c, add = 0) => {
  const od = odInv(c.id), maxD = Math.max(0, ...od.map(odDays));
  if (!TERMS[c.terms].days) return { na: 1, od, maxD, hold: null };
  const used = expo(c.id, S.orders, S.invs), after = used + add;
  return { used, lim: c.limit, after, rem: c.limit - after, od, maxD, hold: maxD > 14 ? 'overdue' : after > c.limit ? 'limit' : null };
};
let cmO = false; // the breakdown stays open while you change the order
document.addEventListener('toggle', e => { if (e.target.dataset?.cm != null) cmO = e.target.open; }, true);
const crBar = (c, add = 0) => {
  const cr = credit(c, add);
  if (cr.na) return `<div class="note a">${I.info}<div><div class="strong">${esc(t(TERMS[c.terms].n))}</div><div class="s">${esc(t(TERMS[c.terms].x))}</div></div></div>`;
  // One straight bar of 48 blocks: each block belongs to whatever uses that part of the limit. Open it to see the amounts.
  const mine = S.invs.filter(v => v.cust === c.id && invDue(v) > 0), sum = L => L.reduce((a, v) => a + invDue(v), 0), late = sum(cr.od), inv = sum(mine) - late;
  const U = [['od', 'Overdue invoices', late], ['inv', 'Unpaid invoices', inv], ['ord', 'Open orders', cr.used - late - inv], ['add', 'This order', add]].filter(u => u[2] > 0);
  const N = 48, over = cr.rem < 0, at = i => { let a = 0; return U.find(u => (a += u[2]) / cr.lim > (i + .5) / N)?.[0] || ''; };
  return `<details class="cm" data-cm ${cmO ? 'open' : ''}><summary><span class="row" style="justify-content:space-between"><span class="s muted">${t('Credit used')}${add ? ' + ' + t('this order') : ''}</span><span class="num s strong">${jt(cr.after)} / ${jt(cr.lim)}</span></span>
  <span class="cseg" role="img" aria-label="${t('Credit used')} ${Math.round(cr.after / cr.lim * 100)}%">${Array.from({ length: N }, (_, i) => `<i data-k="${at(i)}"></i>`).join('')}</span>
  <span class="row s" style="justify-content:space-between"><span class="muted">${esc(t(TERMS[c.terms].n))}</span><span class="cme ${over ? 'd-t strong' : ''}">${over ? t('Over limit by') + ' ' + rp(-cr.rem) : t('Remaining') + ' ' + rp(cr.rem)}${I.chev}</span></span></summary>
  <div class="cml">${U.map(([k, n, v]) => `<div class="cmr" data-k="${k}" tabindex="0"><i></i><span class="grow">${t(n)}</span><span class="s muted">${Math.round(v / cr.lim * 100)}%</span><b class="num">${rp(v)}</b></div>`).join('') || `<p class="s muted">${t('Nothing uses the limit yet.')}</p>`}</div></details>`;
};

/* ---------- delivery days: route weekdays, cut-off 15:00 the working day before, no weekends or holidays ---------- */
const isWD = d => { const w = d.getDay(); return w > 0 && w < 6 && !HOLIDAYS[iso(d)]; };
const prevWD = d => { let x = addD(d, -1); while (!isWD(x)) x = addD(x, -1); return x; };
const cutOK = d => { const p = iso(prevWD(d)); return p > TD || (p === TD && NOW_MIN < CUTOFF); };
const routeDates = (c, n = 6) => {
  const r = routeOf(c), ok = [], skip = [];
  for (let k = 1; k <= 60 && ok.length < n; k++) { const d = addD(TODAY, k), s = iso(d); if (!r.days.includes(d.getDay())) continue; if (HOLIDAYS[s]) skip.push([s, HOLIDAYS[s]]); else if (!cutOK(d)) skip.push([s, 'Order cut-off passed']); else ok.push({ d: s, cut: iso(prevWD(d)) }); }
  return { ok, skip };
};
const dayNames = c => routeOf(c).days.map(w => addD(new Date(2026, 11, 20), w).toLocaleDateString(loc(), { weekday: 'long' })).join(' & ');
const datePick = (c, cur, name) => {
  const { ok, skip } = routeDates(c);
  return `<div class="dates" role="radiogroup" aria-label="${t('Delivery date')}">${ok.map(x => `<label><input type="radio" name="${name}" data-k="date" value="${x.d}" ${x.d === cur ? 'checked' : ''}>${fW(x.d)}<small>${x.cut === TD ? t('Order by 15:00 today') : t('Order by') + ' ' + fW(x.cut) + ' 15:00'}</small></label>`).join('')}</div>
  <p class="s muted">${t('Route')} ${esc(rN(c.route))}: ${esc(dayNames(c))}. ${skip.length ? t('Skipped') + ': ' + skip.map(([d, w]) => `${fW(d)} (${esc(t(w))})`).join(', ') + '.' : ''}</p>`;
};

/* ---------- shared UI ---------- */
const kpiBox = (v, l, x, href) => `<a class="kpi" href="#${href}"><span class="v ${String(v).startsWith('Rp') ? 'm' : ''}">${v}</span><span class="l">${esc(l)}</span>${x ? `<span class="x">${x}</span>` : ''}</a>`;
const barRows = (rows, max, fmt = v => v) => `<div class="bars">${rows.map(r => `<a class="bar" href="#${r.href}" style="--c:${r.c || 'var(--accent-g)'}"><span class="s"><span class="strong">${esc(r.l)}</span>${r.x ? `<br><span class="muted">${r.x}</span>` : ''}</span><span><span class="b" style="display:block;width:${max ? Math.max(2, r.n / max * 100) : 0}%"></span></span><span class="n">${fmt(r.n)}</span></a>`).join('')}</div>`;
const ddw = (k, label, items, cls = '') => `<div class="ddw"><button type="button" class="dd" data-pop="${k}" aria-haspopup="true" aria-expanded="${pop === k}">${label} ${I.chev}</button>${pop === k ? `<div class="pop ${cls}" role="menu">${items}</div>` : ''}</div>`;
const fld = (key, label, val, o = {}) => {
  const id = 'f-' + key, at = o.attr || 'data-k';
  const inner = o.select ? `<select id="${id}" ${at}="${key}">${o.blank ? '<option value="">—</option>' : ''}${o.select.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`
    : o.area ? `<textarea id="${id}" ${at}="${key}">${esc(val)}</textarea>` : `<input id="${id}" ${at}="${key}" value="${esc(val)}" ${o.im ? `inputmode="${o.im}"` : ''} autocomplete="off">`;
  return `<label class="field ${o.err ? 'err' : ''}" for="${id}"><span class="${o.req ? 'req' : ''}">${esc(label)}${o.opt ? ` <span class="hint">(${t('optional')})</span>` : ''}</span>${o.hint ? `<span class="hint">${esc(o.hint)}</span>` : ''}${inner}${o.err ? `<span class="em">${esc(o.err)}</span>` : ''}</label>`;
};
const totals = (lines, qf = eq) => { const x = calc(lines, qf); return `<div class="tot"><span>${t('Subtotal at list price')}</span><span>${rp(x.gross)}</span>${x.disc ? `<span>${t('Tier & contract discount')}</span><span>−${rp(x.disc)}</span>` : ''}<span>${t('Price before tax')}</span><span>${rp(x.net)}</span><span class="muted">${t('DPP (11/12 of price)')}</span><span class="muted">${rp(x.dpp)}</span><span>${t('PPN 12% of DPP')}</span><span>${rp(x.ppn)}</span><span class="g">${t('Total')}</span><span>${rp(x.total)}</span></div><p class="s muted">${t('PPN is 12% of DPP, which is 11/12 of the price after discount (11% effective). Each step is rounded to the nearest rupiah.')}</p>`; };
const toastEl = () => $('#toast');
let tT;
const toast = (msg, undo) => {
  const el = toastEl(); el.hidden = false;
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button class="link" id="undo">${t('Undo')}</button>` : ''}`;
  if (undo) $('#undo').onclick = () => { if (undoSnap) Object.assign(S, JSON.parse(undoSnap)); undoSnap = null; save(); el.hidden = true; reR(); };
  clearTimeout(tT); tT = setTimeout(() => el.hidden = true, 6000);
};
const dlg = (html, onOk, onClick) => {
  const d = $('#dlg'); d.innerHTML = `<form method="dialog">${html}</form>`;
  const f = d.querySelector('form');
  f.onsubmit = e => { e.preventDefault(); if (onOk(f) !== false) d.close(); };
  f.onclick = e => { const b = e.target.closest('button'); if (b?.hasAttribute('data-x')) { e.preventDefault(); d.close(); } else if (b && onClick) onClick(b, f, e); };
  if (!d.open) d.showModal();
  (f.querySelector('input:not([type=radio]):not([type=checkbox]):not([type=file]),textarea,select') || f.querySelector('button:not([type=button])'))?.focus();
};
const dlgBtns = (ok, cls = '') => `<div class="row wrap"><button class="btn ${cls}">${esc(ok)}</button><button type="button" class="btn q" data-x>${t('Cancel')}</button></div>`;
const applyTheme = () => { const a = document.documentElement.dataset.theme; const th = S.theme || a || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); document.body.classList.toggle('light', th === 'light'); };
const demoNote = () => `<p class="demo">${t('Demo data. Fictional company, people and customers.')}</p>`;
const back = (href, l) => `<a class="link s noprint" href="#${href}">← ${esc(l)}</a>`;

/* ---------- order timeline ---------- */
const CSTEPS = [['placed', 'Order received', ['Order placed']], ['confirmed', 'Confirmed', ['Confirmed, stock reserved']], ['packed', 'Packed', ['Picked and packed']], ['shipped', 'On the way', ['Shipped']], ['delivered', 'Delivered', ['Delivered', 'Partially delivered']]];
const LV = { draft: -1, placed: 0, confirmed: 1, paid: 1, packed: 2, shipped: 3, partial: 4, delivered: 4, completed: 4, returned: 4, cancelled: -2 };
const otl = o => {
  const cur = LV[o.st], at = as => o.log.filter(e => as.includes(e.a)).at(-1);
  if (o.st === 'cancelled') { const e = at(['Cancelled']); return `<ol class="tl">${CSTEPS.filter((s, i) => o.log.some(e2 => s[2].includes(e2.a))).map(s => tli(t(s[1]), at(s[2]), 'done')).join('')}${tli(t('Cancelled'), e, 'bad', e?.x ? t(e.x) : '')}</ol>`; }
  return `<ol class="tl">${CSTEPS.map((s, i) => { const e = at(s[2]), c = i < cur || (i === cur && i === 4) ? 'done' : i === cur ? (holdOn(o) ? 'hold' : 'cur') : ''; return tli(t(i === 4 && o.st === 'partial' ? 'Partly delivered' : s[1]), c ? e : null, c, i === 0 && holdOn(o) ? t('Waiting for credit approval') : i === 3 && o.ship && cur === 3 ? `${esc(o.ship.drv)} · ${esc(o.ship.plate)} · ${t('ETA')} ${esc(o.ship.eta)}` : ''); }).join('')}</ol>`;
};
const tli = (n, e, c, x = '') => `<li class="${c}"><span class="dt"></span><div><div class="strong">${esc(n)}</div>${e ? `<div class="s muted">${fD(e.t)} · <span class="num">${e.tm}</span></div>` : ''}${x ? `<div class="s">${x}</div>` : ''}</div></li>`;
const logList = o => `<ol class="tl">${[...o.log].reverse().map(e => `<li class="done"><span class="dt"></span><div><div class="strong">${esc(t(e.a))}${e.x ? ` <span class="muted" style="font-weight:500">· ${esc(t(e.x))}</span>` : ''}</div><div class="s muted">${fD(e.t)} · <span class="num">${e.tm}</span> · ${esc(who(e.who))}</div></div></li>`).join('')}</ol>`;

/* ---------- customer portal ---------- */
const me = () => CU(S.as) || S.custs[0];
const cart = (cid = S.as) => S.carts[cid] ||= { lines: [], outlet: 0, date: '', po: '', notes: '', tried: 0 };
const cLines = (c, lines) => lines.map(x => mkLine(c, x.p, x.q));
const inCart = pid => cart().lines.find(l => l.p === pid);
const setQ = (pid, q) => { const k = cart(), l = k.lines.find(x => x.p === pid); q = Math.max(0, Math.floor(q || 0)); if (!q) k.lines = k.lines.filter(x => x.p !== pid); else if (l) l.q = q; else k.lines.push({ p: pid, q }); };
const myOrders = () => S.orders.filter(o => o.cust === S.as && o.st !== 'draft').sort((a, b) => (b.created + b.tm).localeCompare(a.created + a.tm));
const favs = c => { const n = {}; S.orders.filter(o => o.cust === c.id && live(o)).forEach(o => o.lines.forEach(l => n[l.p] = (n[l.p] || 0) + 1)); return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]); };
const ocard = (o, cust) => `<a class="oc" href="#${cust ? 'my' : 'ord'}-${o.id}"><span class="strong num">${esc(o.no)}</span><span>${stB(o, cust)}</span><span class="s muted">${t('Delivery')} ${dayN(o.date)} · ${esc(outN(CU(o.cust), o.outlet))}</span><span class="num s strong">${rp(ordVal(o))}</span></a>`;
const invStat = v => { const d = invDue(v); if (!d) return badge('green', t('Paid')); const n = dTo(v.due); return n < 0 ? badge('red', `${t('Overdue')} ${-n} ${t('d')}`) : badge('blue', n === 0 ? t('Due today') : `${t('Due in')} ${n} ${t('d')}`); };

const home = () => {
  const c = me(), cr = credit(c), open = myOrders().filter(o => LV[o.st] >= 0 && LV[o.st] < 4 || o.st === 'partial'), last = myOrders().find(o => live(o));
  const unpaid = S.invs.filter(v => v.cust === c.id && invDue(v)), k = cart(), fv = favs(c), rd = routeDates(c, 3).ok;
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${esc(t(c.type))} · ${esc(rN(c.route))}</span><h1>${t('Welcome back')}, ${esc(c.pic[0].n.split(' ')[0])}</h1><span class="muted">${esc(c.name)} · <span class="num">${esc(c.code)}</span> · ${esc(t(TIERS[c.tier].n))}</span></div>${demoNote()}</div>
  ${cr.od.length ? `<div class="note d">${I.warn}<div class="grow"><div class="strong">${cr.od.length > 1 ? cr.od.length + ' ' + t('invoices are overdue') : t('An invoice is overdue')}: ${rp(cr.od.reduce((a, v) => a + invDue(v), 0))}</div><div class="s">${cr.od.map(v => `<a class="link" href="#inv-${v.id}">${esc(v.no)}</a> · ${odDays(v)} ${t('days overdue')}`).join('<br>')}</div>${cr.maxD > 14 ? `<div class="s">${t('New orders wait on credit review until it is paid.')}</div>` : ''}</div></div>` : ''}
  <div class="g2" style="align-items:start"><div class="col" style="gap:15px">
  <section class="card"><div class="head"><h2>${t('Open orders')} <span class="num muted">${open.length}</span></h2><a class="link s" href="#orders">${t('All orders')}</a></div>${open.length ? `<div class="col">${open.map(o => ocard(o, 1)).join('')}</div>` : `<p class="muted">${t('No open orders.')}</p>`}</section>
  <section class="card"><div class="head"><h2>${t('Quick reorder')}</h2>${last ? `<a class="link s" href="#my-${last.id}">${esc(last.no)}</a>` : ''}</div>${last ? `<p class="s muted">${t('Your last order')} · ${fD(last.created)} · ${last.lines.length} ${t('items')} · ${rp(ordVal(last))}</p><p class="s">${last.lines.map(l => `${esc(pn(l.p))} <span class="num muted">× ${l.q}</span>`).join(' · ')}</p><button class="btn" data-reorder="${last.id}">${t('Reorder these items')}</button>` : `<p class="muted">${t('No orders yet.')}</p>`}</section>
  <section class="card"><h2>${t('Your usual items')}</h2><div class="lines">${fv.map(p => { const x = P(p), l = inCart(p); return `<div class="ln"><span><span class="strong">${esc(pn(p))}</span><br><span class="s muted">${esc(x.pack)} · <span class="num">${rp(priceFor(x, c))}</span> / ${esc(t(x.unit))}</span></span><span>${lvl(p, routeOf(c).wh) === 'out' ? badge('red', t('Out of stock')) : l ? `<span class="s ok-t strong">${I.ok} ${t('In cart')} · <span class="num">${l.q}</span></span>` : `<button class="btn sm" data-add="${p}">${I.plus} ${t('Add')}</button>`}</span></div>`; }).join('')}</div></section></div>
  <div class="col" style="gap:15px"><section class="card"><h2>${t('Credit & terms')}</h2>${crBar(c)}${unpaid.length ? `<div class="lines">${unpaid.map(v => `<div class="ln"><span><a class="lk num" href="#inv-${v.id}">${esc(v.no)}</a><br><span class="s muted">${t('Due')} ${fD(v.due)}</span></span><span style="text-align:right"><span class="num strong">${rp(invDue(v))}</span><br>${invStat(v)}</span></div>`).join('')}</div>` : `<p class="s muted">${t('No unpaid invoices.')}</p>`}</section>
  <section class="card"><h2>${t('Next delivery days')}</h2><p class="s muted">${t('Route')} ${esc(rN(c.route))} · ${esc(dayNames(c))}</p><div class="lines">${rd.map(x => `<div class="ln"><span class="strong">${fW(x.d)}</span><span class="s muted">${x.cut === TD ? t('Order by 15:00 today') : t('Order by') + ' ' + fW(x.cut) + ' 15:00'}</span></div>`).join('')}</div></section>
  ${k.lines.length ? `<section class="card"><h2>${t('Cart')}</h2><p>${k.lines.length} ${t('items')} · <span class="num strong">${rp(calc(cLines(c, k.lines)).net)}</span> <span class="s muted">${t('before tax')}</span></p><a class="btn" href="#cart">${t('Go to checkout')}</a></section>` : ''}</div></div>`;
};

let pcat = '', pq = '';
const shop = () => {
  const c = me(), wh = routeOf(c).wh, q = pq.toLowerCase();
  const rows = PRODUCTS.filter(p => (!pcat || p.cat === pcat) && (!q || (pn(p.id) + ' ' + p.n + ' ' + p.sku + ' ' + catN(p.cat)).toLowerCase().includes(q)));
  const k = cart(), kc = calc(cLines(c, k.lines));
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${esc(c.name)} · ${esc(t(TIERS[c.tier].n))} ${t('prices')}</span><h1>${t('Catalog')}</h1></div><input class="search" id="ps" type="search" placeholder="${t('Search products or SKU')}" aria-label="${t('Search products or SKU')}" value="${esc(pq)}"></div>
  <div class="chips">${[['', t('All')], ...CATS.map(([id, n]) => [id, t(n)])].map(([id, n]) => `<button class="chip" data-cat="${id}" aria-pressed="${pcat === id}">${esc(n)}<span class="n">${PRODUCTS.filter(p => !id || p.cat === id).length}</span></button>`).join('')}</div>
  <p class="s muted">${t('Prices exclude PPN. Stock shown for the')} ${esc(WH[wh])} ${t('warehouse that serves your route.')}</p>
  ${rows.length ? `<div class="pg">${rows.map(p => pcard(p, c, wh)).join('')}</div>` : `<div class="empty card"><p>${t('No products match.')}</p><button class="btn sm q" id="pclr">${t('Clear filters')}</button></div>`}
  ${k.lines.length ? `<div class="sbar"><div class="grow"><div class="s muted">${k.lines.length} ${t('items')} · ${t('before tax')}</div><div class="big num">${rp(kc.net)}</div></div><a class="btn" href="#cart">${t('View cart')}</a></div>` : ''}`;
};
const pcard = (p, c, wh) => {
  const pr = priceFor(p, c), l = inCart(p.id), lv = lvl(p.id, wh), con = c.contract[p.id] != null;
  return `<article class="pc"><div class="ph">${esc(p.sku)}</div><span class="over">${esc(catN(p.cat))}</span><h3>${esc(pn(p.id))}</h3>
  <span class="s muted">${esc(p.pack)} · ${t('per')} ${esc(t(p.unit))} · ${t('MOQ')} <span class="num">${p.moq}</span></span>
  <span class="pr">${rp(pr)}${pr < p.price ? `<s>${rp(p.price)}</s>` : ''}</span>
  <span class="row wrap" style="gap:6px">${lvB(p.id, wh)}${con ? badge('purple', t('Contract price')) : ''}</span>
  <footer>${lv === 'out' ? `<button class="btn q" disabled style="width:100%">${t('Out of stock')}</button>` : l ? qStep(p.id, l.q, 'q') : `<button class="btn" data-add="${p.id}" style="width:100%">${I.plus} ${t('Add')}</button>`}</footer></article>`;
};
const qStep = (pid, q, pre) => `<span class="qs"><button type="button" data-dec="${pid}" aria-label="${t('Less')}">−</button><input id="${pre}-${pid}" data-cq="${pid}" value="${q}" inputmode="numeric" aria-label="${t('Quantity')}"><button type="button" data-inc="${pid}" aria-label="${t('More')}">+</button></span>`;

const valCart = (c, k) => {
  const E = {}, lines = cLines(c, k.lines), x = calc(lines), wh = routeOf(c).wh, ds = routeDates(c).ok.map(d => d.d);
  if (!k.lines.length) E.lines = t('Your cart is empty');
  k.lines.forEach(l => { const p = P(l.p); if (l.q < p.moq) E['q' + l.p] = `${t('Minimum order quantity is')} ${p.moq}`; else if (avail(l.p, wh) <= 0) E['q' + l.p] = t('Out of stock. Remove it to continue.'); });
  if (k.lines.length && x.net < MIN_ORDER) E.min = `${t('Minimum order is')} ${rp(MIN_ORDER)} ${t('before tax. Add')} ${rp(MIN_ORDER - x.net)} ${t('more.')}`;
  if (!ds.includes(k.date)) E.date = t('Pick a delivery day on your route');
  if (c.poReq && !k.po.trim()) E.po = t('Your company requires a PO number');
  return E;
};
const checkout = () => {
  const c = me(), k = cart(), ds = routeDates(c).ok;
  if (!ds.some(d => d.d === k.date)) k.date = ds[0]?.d || '';
  if (!k.lines.length) return `<div class="title"><h1>${t('Cart')}</h1></div><div class="empty card"><p>${t('Your cart is empty')}</p><div class="row wrap"><a class="btn" href="#shop">${t('Browse the catalog')}</a>${myOrders().find(live) ? `<button class="btn q" data-reorder="${myOrders().find(live).id}">${t('Reorder last order')}</button>` : ''}</div></div>`;
  const lines = cLines(c, k.lines), x = calc(lines), E = k.tried ? valCart(c, k) : {}, cr = credit(c, x.total), wh = routeOf(c).wh;
  const credNote = cr.hold === 'overdue' ? `<div class="note d">${I.warn}<div><div class="strong">${t('Credit review needed')}</div><div class="s">${t('You have an invoice')} ${cr.maxD} ${t('days overdue. You can place this order; it waits on credit review until the invoice is paid or finance approves.')}</div></div></div>`
    : cr.hold === 'limit' ? `<div class="note d">${I.warn}<div><div class="strong">${t('Over your credit limit by')} ${rp(-cr.rem)}</div><div class="s">${t('You can place this order; it waits on credit review until finance approves (usually within 2 working hours).')}</div></div></div>`
    : cr.od?.length ? `<div class="note w">${I.warn}<div class="s">${t('You have an overdue invoice. Please pay it soon to avoid credit review.')}</div></div>` : '';
  const errs = Object.values(E);
  return `<div class="title"><div class="col" style="gap:6px">${back('shop', t('Continue shopping'))}<h1>${t('Cart & checkout')}</h1></div></div>
  <form id="cof" class="rv" novalidate><div class="col" style="gap:15px">
  <section class="card"><div class="head"><h2>${t('Items')} <span class="num muted">${k.lines.length}</span></h2>${E.lines ? `<span class="em d-t">${esc(E.lines)}</span>` : ''}</div><div class="lines">${k.lines.map(l => { const p = P(l.p), pr = priceFor(p, c), lv = lvl(l.p, wh), e = E['q' + l.p]; return `<div class="ln cl"><span><span class="strong">${esc(pn(l.p))}</span><br><span class="s muted">${esc(p.sku)} · ${esc(p.pack)} · <span class="num">${rp(pr)}</span> / ${esc(t(p.unit))} · ${t('MOQ')} ${p.moq}</span>${lv !== 'in' ? `<br>${lvB(l.p, wh)}${lv === 'low' && l.q > avail(l.p, wh) ? ` <span class="s w-t">${t('Limited stock: part may follow on a later delivery.')}</span>` : ''}` : ''}${e ? `<br><span class="s d-t strong">${esc(e)}</span>` : ''}</span>
    <span class="col" style="align-items:flex-end;gap:6px"><span class="num strong">${rp(pr * l.q)}</span><span class="row" style="gap:4px">${qStep(l.p, l.q, 'cq')}<button type="button" class="ghost" data-rm="${l.p}" aria-label="${t('Remove')}">${I.x}</button></span></span></div>`; }).join('')}</div></section>
  <section class="card"><h2>${t('Delivery')}</h2><div class="field"><span>${t('Deliver to')}</span><div class="opt" role="radiogroup">${c.outlets.map((o, i) => `<label><input type="radio" name="outlet" data-k="outlet" value="${i}" ${+k.outlet === i ? 'checked' : ''}><span class="strong">${esc(t(o.n))}</span><small>${esc(o.a)}</small></label>`).join('')}</div></div>
  <div class="field ${E.date ? 'err' : ''}"><span class="req">${t('Delivery date')}</span>${datePick(c, k.date, 'date')}${E.date ? `<span class="em">${esc(E.date)}</span>` : ''}</div></section>
  <section class="card"><h2>${t('Reference')}</h2><div class="g2">${fld('po', t('Your PO number'), k.po, { req: c.poReq, opt: !c.poReq, err: E.po, hint: c.poReq ? t('Printed on the invoice and tax invoice') : '' })}${fld('notes', t('Notes for the driver or warehouse'), k.notes, { area: 1, opt: 1 })}</div></section></div>
  <aside><section class="card"><h2>${t('Summary')}</h2>${totals(lines, l => l.q)}${E.min ? `<div class="note d">${I.warn}<span class="s">${esc(E.min)}</span></div>` : x.net < MIN_ORDER ? `<p class="s muted">${t('Minimum order is')} ${rp(MIN_ORDER)} ${t('before tax.')}</p>` : ''}
  ${crBar(c, x.total)}${credNote}${errs.length ? `<div class="note d">${I.warn}<span class="s">${t('Please fix')} ${errs.length} ${t('things above.')}</span></div>` : ''}
  <button class="btn dsk">${t('Place order')} · <span class="num">${rp(x.total)}</span></button><p class="s muted">${esc(t(TERMS[c.terms].x))}.</p></section></aside>
  <div class="sbar mob" style="grid-column:1/-1"><div class="grow"><div class="s muted">${t('Total incl. PPN')}</div><div class="big num">${rp(x.total)}</div></div><button class="btn">${t('Place order')}</button></div></form>`;
};
const placeCart = () => {
  const c = me(), k = cart(); k.tried = 1; const E = valCart(c, k);
  if (Object.keys(E).length) { save(); reR(); $('.field.err input, .em')?.scrollIntoView?.({ block: 'center' }); return; }
  snap();
  const o = newOrder(c, cLines(c, k.lines), { outlet: +k.outlet, date: k.date, po: k.po.trim(), notes: k.notes.trim(), by: 'portal' });
  S.carts[c.id] = { lines: [], outlet: k.outlet, date: '', po: '', notes: '', tried: 0 };
  save(); go('my-' + o.id); toast(`${t('Order placed')} · ${o.no}${o.hold ? ' · ' + t('waiting for credit review') : ''}`, 1);
};
const newOrder = (c, lines, x, st = 'placed') => {
  const id = 'o' + (++S.seq), o = { id, no: 'ORD-2612-' + String(S.seq).padStart(4, '0'), cust: c.id, outlet: x.outlet || 0, created: TD, tm: hm(NOW_MIN), by: x.by, wh: routeOf(c).wh, date: x.date, st, lines, notes: x.notes || '', po: x.po || '', hold: null, pay: {}, ship: null, pod: null, inv: null, cancel: null, log: [] };
  log(o, st === 'draft' ? 'Draft saved' : 'Order placed', x.by === 'portal' ? 'Customer portal' : 'Entered by sales', x.by === 'portal' ? c.pic[0].n : ME);
  S.orders.push(o);
  if (st === 'placed') holdCheck(o);
  return o;
};
const holdCheck = o => { const c = CU(o.cust), cr = credit(c); if (cr.hold) { o.hold = { why: cr.hold, ok: null }; log(o, cr.hold === 'limit' ? 'Credit hold: over credit limit' : 'Credit hold: overdue invoice', '', 'System'); } };

const ordersMine = () => {
  const c = me(), os = myOrders(), vs = S.invs.filter(v => v.cust === c.id).sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${esc(c.name)}</span><h1>${t('My orders')}</h1></div></div>
  <section class="card"><table class="tbl stk"><thead><tr><th>${t('Order')}</th><th>${t('Placed')}</th><th>${t('Delivery')}</th><th>${t('Your PO')}</th><th>${t('Status')}</th><th class="r">${t('Total')}</th></tr></thead><tbody>${os.map(o => `<tr class="hov" data-go="my-${o.id}"><td data-l="${t('Order')}"><a class="lk num" href="#my-${o.id}">${esc(o.no)}</a></td><td data-l="${t('Placed')}">${fD(o.created)}</td><td data-l="${t('Delivery')}">${fW(o.date)}<div class="s muted">${esc(outN(c, o.outlet))}</div></td><td data-l="${t('Your PO')}" class="num s">${esc(o.po || '—')}</td><td data-l="${t('Status')}">${stB(o, 1)}</td><td data-l="${t('Total')}" class="num r">${rp(ordVal(o))}</td></tr>`).join('')}</tbody></table></section>
  <section class="card"><h2>${t('Invoices')}</h2>${vs.length ? `<table class="tbl stk"><thead><tr><th>${t('Invoice')}</th><th>${t('Issued')}</th><th>${t('Due')}</th><th>${t('Status')}</th><th class="r">${t('Amount')}</th></tr></thead><tbody>${vs.map(v => `<tr class="hov" data-go="inv-${v.id}"><td data-l="${t('Invoice')}"><a class="lk num" href="#inv-${v.id}">${esc(v.no)}</a></td><td data-l="${t('Issued')}">${fD(v.date)}</td><td data-l="${t('Due')}">${fD(v.due)}</td><td data-l="${t('Status')}">${invStat(v)}</td><td data-l="${t('Amount')}" class="num r">${rp(v.amt - v.cn)}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${t('No invoices yet.')}</p>`}</section>`;
};
const lineTable = (o, cust) => {
  const delivered = o.lines.some(l => l.dl != null), c = CU(o.cust), placed = o.st === 'placed' || o.st === 'draft';
  return `<table class="tbl stk"><thead><tr><th>${t('Product')}</th><th class="r">${t('Ordered')}</th>${!cust && placed ? `<th class="r">${t('Available')} ${esc(WH[o.wh])}</th>` : ''}${delivered ? `<th class="r">${t('Delivered')}</th>` : ''}<th class="r">${t('Unit price')}</th><th class="r">${t('Amount')}</th></tr></thead><tbody>${o.lines.map(l => { const p = P(l.p), short = l.dl != null && l.dl < l.q - (l.cut || 0), av = avail(l.p, o.wh); return `<tr><td data-l="${t('Product')}">${cust ? `<span class="strong">${esc(pn(l.p))}</span>` : `<a class="lk" href="#prod-${l.p}">${esc(pn(l.p))}</a>`}<div class="s muted">${esc(p.sku)} · ${esc(p.pack)}${l.cut ? ` · <span class="w-t strong">${l.bo ? `${t('Moved to backorder')} ${l.cut}` : `${t('Cut')} ${l.cut} (${t('no stock')})`}</span>` : ''}</div></td><td data-l="${t('Ordered')}" class="num r">${l.q} ${esc(t(p.unit))}</td>${!cust && placed ? `<td data-l="${t('Available')}" class="num r ${av < l.q ? 'd-t strong' : ''}">${nf(av)}</td>` : ''}${delivered ? `<td data-l="${t('Delivered')}" class="num r ${short ? 'w-t strong' : ''}">${l.dl ?? '—'}</td>` : ''}<td data-l="${t('Unit price')}" class="num r">${rp(l.pr)}${l.pr < l.list ? `<div class="s muted"><s>${rp(l.list)}</s></div>` : ''}</td><td data-l="${t('Amount')}" class="num r strong">${rp(l.pr * eq(l))}</td></tr>`; }).join('')}</tbody></table>`;
};
const retCard = (o, cust) => { const rs = S.rets.filter(r => r.order === o.id); return rs.map(r => `<section class="card"><div class="head"><h2>${t('Return request')}</h2>${badge(r.st === 'approved' ? 'green' : r.st === 'rejected' ? 'red' : 'orange', t(r.st === 'approved' ? 'Approved' : r.st === 'rejected' ? 'Rejected' : 'Waiting for review'))}</div>
  <p>${r.lines.map(l => `${esc(pn(l.p))} <span class="num">× ${l.q}</span>`).join(' · ')}</p><p class="s muted">${esc(t(r.why))}${r.note ? ' · ' + esc(r.note) : ''}${r.photo ? ' · ' + esc(r.photo) : ''} · ${fD(r.t)}</p>
  ${r.st === 'approved' ? `<p class="s">${t('Credit note')} <span class="num strong">${rp(r.cn)}</span> ${t('deducted from the invoice.')}</p>` : ''}${!cust && r.st === 'requested' ? `<div class="row wrap"><button class="btn" data-act="retok" data-r="${r.id}">${t('Approve return and credit')}</button><button class="btn q" data-act="retno" data-r="${r.id}">${t('Reject')}</button></div>` : ''}</section>`).join(''); };

const myOrder = id => {
  const o = O(id), c = me();
  if (!o || o.cust !== c.id) return `<div class="empty card"><p>${t('This order is not on your account.')}</p><a class="btn" href="#orders">${t('My orders')}</a></div>`;
  const v = o.inv && INV(o.inv), canRet = ['partial', 'delivered', 'completed'].includes(o.st) && !S.rets.some(r => r.order === o.id && r.st === 'requested');
  const needProof = c.terms === 'PRE' && !o.pay?.ok && ['placed', 'confirmed'].includes(o.st);
  return `<div class="title"><div class="col" style="gap:6px">${back('orders', t('My orders'))}<span class="over">${o.po ? t('Your PO') + ' ' + esc(o.po) : t('Order')}</span><h1 class="num">${esc(o.no)}</h1><span class="row wrap">${stB(o, 1)}</span></div>
  <div class="row wrap"><button class="btn" data-reorder="${o.id}">${t('Reorder')}</button>${o.st === 'placed' ? `<button class="btn dg" data-ccancel="${o.id}">${t('Cancel order')}</button>` : ''}${canRet ? `<button class="btn q" data-ret="${o.id}">${t('Report a problem')}</button>` : ''}</div></div>
  ${needProof ? `<div class="note ${o.pay?.proof ? 'a' : 'w'}">${I.info}<div class="grow"><div class="strong">${o.pay?.proof ? t('Transfer proof received. Finance is matching it with our bank statement.') : t('Please transfer the total so we can pack your order.')}</div><div class="s">${CO.bank} · <span class="num strong">${rp(ordVal(o))}</span> · ${t('reference')} <span class="num">${esc(o.no)}</span></div></div>${o.pay?.proof ? '' : `<button class="btn sm" data-proof="${o.id}">${I.up} ${t('Upload transfer proof')}</button>`}</div>` : ''}
  ${o.st === 'shipped' ? `<div class="note a">${I.truck}<div><div class="strong">${t('On the way')} · ${t('arrives')} ${dayN(o.date)} ${esc(o.ship.eta)}</div><div class="s">${t('Driver')} ${esc(o.ship.drv)} · ${esc(o.ship.plate)} · ${t('left the warehouse at')} <span class="num">${esc(o.ship.tm)}</span></div></div></div>` : ''}
  <div class="rv"><div class="col" style="gap:15px"><section class="card"><h2>${t('Status')}</h2>${otl(o)}</section>
  <section class="card"><h2>${t('Items')}</h2>${lineTable(o, 1)}${o.st === 'partial' ? `<p class="s w-t strong">${t('Some items were short on delivery. You are only invoiced for what you received.')}</p>` : ''}</section>${retCard(o, 1)}</div>
  <aside><section class="card"><h3>${t('Delivery')}</h3><dl class="dl s"><dt>${t('Outlet')}</dt><dd>${esc(outN(c, o.outlet))}<div class="muted">${esc(c.outlets[o.outlet]?.a)}</div></dd><dt>${t('Date')}</dt><dd>${fW(o.date)}</dd>${o.ship ? `<dt>${t('Driver')}</dt><dd>${esc(o.ship.drv)} · ${esc(o.ship.plate)}</dd><dt>${t('ETA')}</dt><dd class="num">${esc(o.ship.eta)}</dd>` : ''}${o.pod ? `<dt>${t('Received by')}</dt><dd>${esc(o.pod.by)} · <span class="num">${esc(o.pod.tm)}</span></dd>` : ''}${o.notes ? `<dt>${t('Notes')}</dt><dd>${esc(o.notes)}</dd>` : ''}</dl></section>
  <section class="card"><h3>${t('Payment')}</h3><dl class="dl s"><dt>${t('Terms')}</dt><dd>${esc(t(TERMS[c.terms].n))}</dd>${v ? `<dt>${t('Invoice')}</dt><dd><a class="link num" href="#inv-${v.id}">${esc(v.no)}</a> ${invStat(v)}</dd>` : ''}${o.pay?.proof ? `<dt>${t('Transfer proof')}</dt><dd>${esc(o.pay.proof.name)} ${o.pay.ok ? badge('green', t('Verified')) : badge('purple', t('Checking'))}</dd>` : ''}</dl></section>
  <section class="card"><h3>${t('Total')}</h3>${totals(o.lines)}</section></aside></div>`;
};

/* ---------- public check order (no login) ---------- */
const digitsOf = s => String(s).replace(/\D/g, '').replace(/^62/, '0');
const checkPage = () => {
  const k = S.chk, o = k.res && k.res !== 'miss' ? O(k.res) : null, c = o && CU(o.cust);
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${t('No login needed')}</span><h1>${t('Check an order')}</h1></div></div>
  <div class="rv"><div class="col" style="gap:15px"><form id="chk" class="card" novalidate><p class="muted">${t('Enter the order number and the phone number or email on the account.')}</p>
  <div class="g2">${fld('cno', t('Order number'), k.no, { attr: 'data-ck', req: 1 })}${fld('cid', t('Phone or email'), k.id, { attr: 'data-ck', req: 1 })}</div>
  <div class="row wrap"><button class="btn">${t('Check order')}</button><span class="s muted">${t('Demo: prefilled with an order that is on the way.')}</span></div></form>
  ${k.res === 'miss' ? `<div class="note d">${I.warn}<span>${t('No order matches that number and contact. Check both and try again, or call us.')}</span></div>` : ''}
  ${o ? `<section class="card"><div class="head"><div><span class="over">${esc(c.name)} · ${esc(outN(c, o.outlet))}</span><h2 class="num">${esc(o.no)}</h2></div>${stB(o, 1)}</div>
  ${o.st === 'shipped' ? `<div class="note a">${I.truck}<div><div class="strong">${t('Arrives')} ${dayN(o.date)} ${esc(o.ship.eta)}</div><div class="s">${t('Driver')} ${esc(o.ship.drv.split(' ')[0])} · ${esc(o.ship.plate)}</div></div></div>` : `<p class="s muted">${t('Delivery')} ${fW(o.date)}</p>`}
  ${otl(o)}<p class="s">${o.lines.length} ${t('items')} · <span class="num strong">${rp(ordVal(o))}</span></p></section>` : ''}</div>
  <aside><section class="card"><h3>${t('Need help?')}</h3><p class="s">${t('Call or WhatsApp customer service, Monday to Friday 08:00–17:00.')}</p><p class="num strong">${CO.phone}</p><p class="s muted">${t('Orders placed before 15:00 ship on the next delivery day of your route.')}</p></section></aside></div>`;
};

/* ---------- invoice (print-friendly on-screen view) ---------- */
const invView = id => {
  const v = INV(id), o = v && O(v.order), c = v && CU(v.cust);
  if (!v || (S.role === 'cust' && v.cust !== S.as)) return `<div class="empty card"><p>${t('Invoice not found.')}</p></div>`;
  const x = calc(o.lines, l => l.dl ?? 0), cust = S.role === 'cust';
  return `<div class="title noprint"><div class="col" style="gap:6px">${back(cust ? 'my-' + o.id : 'ord-' + o.id, o.no)}<h1 class="num">${esc(v.no)}</h1></div><div class="row wrap">${invStat(v)}${!cust && invDue(v) ? `<button class="btn" data-act="pay" data-v="${v.id}">${t('Record payment')}</button>` : ''}</div></div>
  <article class="inv"><div class="head" style="align-items:flex-start"><div class="col" style="gap:4px"><div class="logo"><b></b><span>Kalandra</span></div><span class="s">${CO.name}</span><span class="s muted">${CO.addr}</span><span class="s muted">NPWP ${CO.npwp}</span></div>
  <div class="col" style="gap:4px;text-align:right"><span class="over">${t('Invoice')}</span><span class="big num">${esc(v.no)}</span><span class="s">${t('Issued')} ${fD(v.date)} · ${t('Due')} ${fD(v.due)}</span><span class="s muted">${t('Tax invoice no.')} <span class="num">${esc(v.fp)}</span></span></div></div>
  <div class="g2"><div class="col" style="gap:4px"><span class="over">${t('Bill to')}</span><a class="lk" href="#${cust ? 'home' : 'cust-' + c.id}">${esc(c.name)}</a><span class="s muted">NPWP ${esc(c.npwp)}</span><span class="s">${esc(outN(c, o.outlet))} · ${esc(c.outlets[o.outlet]?.a)}</span></div>
  <dl class="dl s"><dt>${t('Order')}</dt><dd><a class="link num" href="#${cust ? 'my' : 'ord'}-${o.id}">${esc(o.no)}</a></dd><dt>${t('Your PO')}</dt><dd class="num">${esc(o.po || '—')}</dd><dt>${t('Delivered')}</dt><dd>${fD(o.pod?.t || o.date)}</dd><dt>${t('Terms')}</dt><dd>${esc(t(TERMS[c.terms].n))}</dd></dl></div>
  <table class="tbl stk"><thead><tr><th>${t('Product')}</th><th class="r">${t('Qty delivered')}</th><th class="r">${t('Unit price')}</th><th class="r">${t('Amount')}</th></tr></thead><tbody>${o.lines.filter(l => l.dl).map(l => `<tr><td data-l="${t('Product')}">${esc(pn(l.p))}<div class="s muted">${esc(P(l.p).sku)}</div></td><td data-l="${t('Qty delivered')}" class="num r">${l.dl} ${esc(t(P(l.p).unit))}</td><td data-l="${t('Unit price')}" class="num r">${rp(l.pr)}</td><td data-l="${t('Amount')}" class="num r">${rp(l.pr * l.dl)}</td></tr>`).join('')}</tbody></table>
  <div class="g2"><div class="col s" style="gap:6px"><span class="over">${t('Payment')}</span><span>${t('Transfer to')} ${CO.bank}</span><span class="muted">${t('Use the invoice number as the transfer reference.')}</span>${v.paid ? `<span class="ok-t strong">${I.ok} ${t('Paid')} ${fD(v.paid.t)} · ${esc(v.paid.ref)}</span>` : ''}</div>
  <div>${totals(o.lines, l => l.dl ?? 0)}${v.cn ? `<div class="tot"><span>${t('Credit note (return)')}</span><span>−${rp(v.cn)}</span><span class="g">${t('Amount due')}</span><span>${rp(invDue(v))}</span></div>` : ''}</div></div>
  <p class="s muted">${t('Demo document. Not a real tax invoice.')}</p></article>`;
};

/* ---------- internal: dashboard ---------- */
const late = o => ['confirmed', 'paid', 'packed', 'shipped'].includes(o.st) && o.date < TD;
const shortLines = o => o.lines.filter(l => l.q > avail(l.p, o.wh));
const attention = () => {
  const out = [];
  S.orders.forEach(o => {
    const c = CU(o.cust);
    if (holdOn(o)) out.push({ o, k: 'Credit hold', c: 'red', x: `${t(o.hold.why === 'limit' ? 'Over credit limit' : 'Overdue invoice')} · ${rp(ordVal(o))}` });
    if (proofWait(o)) out.push({ o, k: 'Proof to verify', c: 'purple', x: `${esc(o.pay.proof.name)} · ${rp(ordVal(o))}` });
    if (late(o)) out.push({ o, k: 'Past delivery date', c: 'orange', x: `${t('Due')} ${fW(o.date)} · ${t(ST[o.st].n)}` });
    if (o.st === 'partial' && !o.inv) out.push({ o, k: 'Partly delivered, not invoiced', c: 'blue', x: `${t('Delivered')} ${fW(o.date)}` });
    if (o.st === 'placed' && !holdOn(o) && shortLines(o).length) out.push({ o, k: 'Short stock', c: 'red', x: shortLines(o).map(l => esc(pn(l.p))).join(', ') });
  });
  S.rets.filter(r => r.st === 'requested').forEach(r => out.push({ o: O(r.order), k: 'Return requested', c: 'orange', x: `${esc(t(r.why))} · ${r.lines.map(l => esc(pn(l.p)) + ' × ' + l.q).join(', ')}` }));
  return out;
};
const dash = () => {
  const os = S.orders, today = os.filter(o => o.created === TD && live(o)), toConf = os.filter(o => o.st === 'placed'), ship = os.filter(o => o.date === TD && ['confirmed', 'paid', 'packed'].includes(o.st));
  const odAmt = S.invs.filter(v => invDue(v) && v.due < TD).reduce((a, v) => a + invDue(v), 0), holds = os.filter(holdOn), att = attention();
  const wk = []; for (let k = 0; wk.length < 6 && k < 20; k++) { const d = addD(TODAY, k); if (isWD(d)) wk.push(iso(d)); }
  const openD = o => ['placed', 'confirmed', 'paid', 'packed', 'shipped'].includes(o.st);
  const byDay = wk.map(d => { const xs = os.filter(o => openD(o) && o.date === d); return { l: fW(d), n: xs.length, href: 'ords-d' + d, x: [...new Set(xs.map(o => CU(o.cust).route))].map(r => rN(r)).join(', ') }; });
  const byRoute = ROUTES.map(r => { const xs = os.filter(o => openD(o) && CU(o.cust).route === r.id && o.date <= wk.at(-1)); return { l: t(r.n), n: xs.length, href: 'ords-r' + r.id, x: `${dayNames({ route: r.id })} · ${jt(xs.reduce((a, o) => a + ordVal(o), 0))}` }; }).sort((a, b) => b.n - a.n);
  const since = iso(addD(TODAY, -60)), top = S.custs.map(c => ({ c, v: os.filter(o => o.cust === c.id && live(o) && o.created >= since).reduce((a, o) => a + ordVal(o), 0) })).sort((a, b) => b.v - a.v).slice(0, 6).map(x => ({ l: x.c.name, n: x.v, href: 'cust-' + x.c.id, x: `${t(TIERS[x.c.tier].n)} · ${rN(x.c.route)}` }));
  const blk = []; PRODUCTS.forEach(p => Object.keys(WH).forEach(wh => { const need = waitQ(p.id, wh), av = Math.max(0, avail(p.id, wh)); if (need > av) blk.push({ l: pn(p.id), n: need - av, href: 'prod-' + p.id, c: 'var(--h-red)', x: `${WH[wh]} · ${t('waiting')} ${need} · ${t('available')} ${av}` }); }));
  const me_ = staff(ME);
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${fW(TD)} · <span class="num">${hm(NOW_MIN)}</span> · ${t('cut-off 15:00')}</span><h1>${t('Good morning')}, ${esc(me_.name.split(' ')[0])}</h1></div>${demoNote()}</div>
  <div class="kpis">${kpiBox(today.length, t('Orders today'), '', 'ords-today')}${kpiBox(jt(today.reduce((a, o) => a + ordVal(o), 0)), t('Value today'), t('incl. PPN'), 'ords-today')}${kpiBox(toConf.length, t('To confirm'), holds.length ? `${holds.length} ${t('on credit hold')}` : '', 'ords-confirm')}${kpiBox(ship.length, t('To ship today'), '', 'ords-shiptoday')}${kpiBox(jt(odAmt), t('Overdue receivables'), `${S.invs.filter(v => invDue(v) && v.due < TD).length} ${t('invoices')}`, 'ar-over')}${kpiBox(holds.length, t('Credit holds'), '', 'ords-hold')}</div>
  <div class="g2" style="align-items:start"><section class="card"><div class="head"><h2>${t('Needs attention')}</h2><span class="num muted">${att.length}</span></div>${att.length ? `<div class="col" style="gap:0">${att.map(x => `<a class="bar att" style="grid-template-columns:220px minmax(0,1fr);min-height:52px" href="#ord-${x.o.id}"><span><span class="badge st-${x.c}"><i></i>${esc(t(x.k))}</span></span><span><span class="strong">${esc(CU(x.o.cust).name)}</span> <span class="num s muted">${esc(x.o.no)}</span><br><span class="s muted">${x.x}</span></span></a>`).join('')}</div>` : `<div class="empty"><span class="ok-t">${I.ok}</span>${t('Nothing waiting.')}</div>`}</section>
  <div class="col" style="gap:15px"><section class="card"><div class="head"><h2>${t('Deliveries by day')}</h2><span class="s muted">${t('Open orders, next 6 working days')}</span></div>${barRows(byDay, Math.max(1, ...byDay.map(r => r.n)))}</section>
  <section class="card"><div class="head"><h2>${t('Deliveries by route')}</h2><span class="s muted">${t('Same window')}</span></div>${barRows(byRoute, Math.max(1, ...byRoute.map(r => r.n)))}</section>
  <section class="card"><div class="head"><h2>${t('Low stock blocking orders')}</h2><span class="s muted">${t('Short quantity')}</span></div>${blk.length ? barRows(blk, Math.max(...blk.map(r => r.n))) : `<p class="muted">${t('No placed order is short.')}</p>`}</section>
  <section class="card"><div class="head"><h2>${t('Top customers')}</h2><span class="s muted">${t('Last 60 days, incl. PPN')}</span></div>${barRows(top, Math.max(1, ...top.map(r => r.n)), jt)}</section></div></div>`;
};

/* ---------- internal: orders list ---------- */
let of = 'open', oq = '', ofr = '', ofp = '', sel = new Set();
const OF = () => [['open', 'Open', o => ['placed', 'confirmed', 'paid', 'packed', 'shipped', 'partial'].includes(o.st)], ['confirm', 'To confirm', o => o.st === 'placed'], ['hold', 'Credit hold', holdOn], ['pack', 'To pack', o => ['confirmed', 'paid'].includes(o.st)], ['ship', 'To ship', o => o.st === 'packed'], ['transit', 'On the way', o => o.st === 'shipped'], ['inv', 'To invoice', o => ['partial', 'delivered'].includes(o.st) && !o.inv], ['done', 'Delivered & completed', o => ['delivered', 'completed'].includes(o.st)], ['closed', 'Cancelled & returned', o => ['cancelled', 'returned'].includes(o.st)], ['draft', 'Drafts', o => o.st === 'draft'], ['all', 'All', () => 1]];
const OFX = { today: ['Placed today', o => o.created === TD && live(o)], shiptoday: ['Ships today', o => o.date === TD && ['confirmed', 'paid', 'packed'].includes(o.st)], late: ['Past delivery date', late] };
const isDay = () => /^d\d{4}-/.test(of);
const ofFn = () => { const f = OF().find(x => x[0] === of); if (f) return f[2]; if (OFX[of]) return OFX[of][1]; if (isDay()) return o => o.date === of.slice(1) && ['placed', 'confirmed', 'paid', 'packed', 'shipped'].includes(o.st); return OF()[0][2]; };
const ords = () => {
  const q = oq.toLowerCase(), fn = ofFn();
  const rows = S.orders.filter(o => fn(o) && (!ofr || CU(o.cust).route === ofr) && (!ofp || CU(o.cust).rep === ofp) && (!q || (o.no + ' ' + CU(o.cust).name + ' ' + o.po).toLowerCase().includes(q))).sort((a, b) => (b.created + b.tm).localeCompare(a.created + a.tm));
  const conf = rows.filter(o => o.st === 'placed' && !holdOn(o)); [...sel].forEach(id => { if (!conf.some(o => o.id === id)) sel.delete(id); });
  const extra = OFX[of] ? t(OFX[of][0]) : isDay() ? `${t('Delivery')} ${fW(of.slice(1))}` : '';
  const reps = STAFF.filter(s => s.id.startsWith('s') && s.id !== 's1');
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${S.orders.length} ${t('orders')}</span><h1>${t('Orders')}</h1></div><div class="row wrap"><input class="search" id="oq" type="search" placeholder="${t('Order, customer or PO')}" aria-label="${t('Order, customer or PO')}" value="${esc(oq)}"><a class="btn" href="#new">${I.plus} ${t('New order')}</a></div></div>
  <div class="chips">${OF().map(([k, l, f]) => `<button class="chip" data-of="${k}" aria-pressed="${of === k}">${esc(t(l))}<span class="n">${S.orders.filter(f).length}</span></button>`).join('')}${extra ? `<button class="chip" aria-pressed="true" data-of="open">${esc(extra)} ${I.x}</button>` : ''}</div>
  <div class="fbar">${ddw('fr', `<span class="lbl muted s">${t('Route')}</span> <span>${esc(ofr ? rN(ofr) : t('All'))}</span>`, [['', t('All routes')], ...ROUTES.map(r => [r.id, t(r.n)])].map(([v, l]) => `<button type="button" role="menuitemradio" aria-checked="${ofr === v}" data-ofr="${v}"><span class="strong">${esc(l)}</span>${v ? `<small>${esc(dayNames({ route: v }))}</small>` : ''}</button>`).join(''), 'l')}
  ${ddw('fp', `<span class="lbl muted s">${t('Sales rep')}</span> <span>${esc(ofp ? who(ofp) : t('All'))}</span>`, [['', t('All reps')], ...reps.map(s => [s.id, s.name])].map(([v, l]) => `<button type="button" role="menuitemradio" aria-checked="${ofp === v}" data-ofp="${v}"><span class="strong">${esc(l)}</span>${v ? `<small>${esc(t(staff(v).role))}</small>` : ''}</button>`).join(''), 'l')}
  ${ofr || ofp || oq ? `<button class="btn sm q" id="oclr">${t('Clear filters')}</button>` : ''}<span class="sp"></span>${conf.length ? `<label class="chk"><input type="checkbox" id="selall" ${conf.length && conf.every(o => sel.has(o.id)) ? 'checked' : ''}> ${t('Select all to confirm')}</label>` : ''}</div>
  ${sel.size ? `<div class="note a"><span class="grow strong">${sel.size} ${t('selected')}</span><button class="btn sm" id="bulk">${t('Confirm selected')}</button><button class="btn sm q" id="selclr">${t('Clear')}</button></div>` : ''}
  <section class="card">${rows.length ? `<table class="tbl stk"><thead><tr><th></th><th>${t('Order')}</th><th>${t('Customer')}</th><th>${t('Delivery')}</th><th>${t('Status')}</th><th class="r">${t('Value')}</th></tr></thead><tbody>${rows.map(o => { const c = CU(o.cust), can = o.st === 'placed' && !holdOn(o); return `<tr class="hov" data-go="ord-${o.id}"><td data-l="">${can ? `<input type="checkbox" class="sel" data-sel="${o.id}" ${sel.has(o.id) ? 'checked' : ''} aria-label="${t('Select')} ${esc(o.no)}" style="width:20px;height:20px;accent-color:var(--accent-g)">` : ''}</td><td data-l="${t('Order')}"><a class="lk num" href="#ord-${o.id}">${esc(o.no)}</a><div class="s muted">${fD(o.created)} · ${o.by === 'portal' ? t('Portal') : esc(who(o.by))}</div></td><td data-l="${t('Customer')}"><a class="lk" href="#cust-${c.id}">${esc(c.name)}</a><div class="s muted">${esc(outN(c, o.outlet))}</div></td><td data-l="${t('Delivery')}"><span class="${late(o) ? 'd-t strong' : ''}">${fW(o.date)}</span><div class="s muted">${esc(rN(c.route))}</div></td><td data-l="${t('Status')}">${stB(o)}</td><td data-l="${t('Value')}" class="num r">${rp(ordVal(o))}</td></tr>`; }).join('')}</tbody></table>` : `<div class="empty"><p>${t('No orders match.')}</p><button class="btn sm q" id="oclr">${t('Clear filters')}</button></div>`}</section>`;
};

/* ---------- internal: order detail + actions ---------- */
const nextBtns = o => {
  const c = CU(o.cust), b = [], prepaidWait = c.terms === 'PRE' && !o.pay?.ok;
  if (o.st === 'draft') b.push(`<button class="btn" data-act="place">${t('Place order')}</button>`);
  if (o.st === 'placed') b.push(`<button class="btn" data-act="confirm" ${holdOn(o) ? 'disabled' : ''}>${t('Confirm & reserve stock')}</button>`);
  if (proofWait(o)) b.push(`<button class="btn ${o.st === 'placed' ? 'q' : ''}" data-act="verify">${t('Verify transfer')}</button>`);
  if (['confirmed', 'paid'].includes(o.st)) { b.push(`<button class="btn ${proofWait(o) ? 'q' : ''}" data-act="pack" ${prepaidWait ? 'disabled' : ''}>${t('Mark picked & packed')}</button>`); }
  if (o.st === 'packed') b.push(`<button class="btn" data-act="ship">${t('Ship')}</button>`);
  if (o.st === 'shipped') b.push(`<button class="btn" data-act="deliver">${t('Record delivery')}</button>`);
  if (['partial', 'delivered'].includes(o.st) && !o.inv) b.push(`<button class="btn" data-act="invoice">${t('Create invoice')}</button>`);
  if (o.inv && invDue(INV(o.inv))) b.push(`<button class="btn" data-act="pay" data-v="${o.inv}">${t('Record payment')}</button>`);
  if (['draft', 'placed', 'confirmed', 'paid', 'packed'].includes(o.st)) b.push(`<button class="btn dg" data-act="cancel">${t('Cancel order')}</button>`);
  return b.join('');
};
const ordView = id => {
  const o = O(id); if (!o) return `<div class="empty card"><p>${t('Order not found.')}</p><a class="btn" href="#ords">${t('Orders')}</a></div>`;
  const c = CU(o.cust), v = o.inv && INV(o.inv), cr = credit(c), sl = o.st === 'placed' ? shortLines(o) : [], bo = o.bo && O(o.bo), par = o.parent && O(o.parent);
  return `<div class="title"><div class="col" style="gap:6px">${back('ords', t('Orders'))}<span class="over"><a class="lk" href="#cust-${c.id}">${esc(c.name)}</a>${o.po ? ' · PO ' + esc(o.po) : ''}</span><h1 class="num">${esc(o.no)}</h1><span class="row wrap">${stB(o)}</span></div><div class="row wrap">${nextBtns(o)}</div></div>
  ${holdOn(o) ? `<div class="note d">${I.warn}<div class="grow"><div class="strong">${t('Credit hold')}: ${t(o.hold.why === 'limit' ? 'Over credit limit' : 'Overdue invoice')}</div><div class="s">${o.hold.why === 'limit' ? `${t('Exposure after this order')} ${rp(cr.used)} / ${t('limit')} ${rp(cr.lim)}` : cr.od.map(x => `<a class="link" href="#inv-${x.id}">${esc(x.no)}</a> ${odDays(x)} ${t('days overdue')}`).join(', ')}. ${t('Override needs finance approval.')}</div></div><button class="btn sm" data-act="approve">${t('Approve as')} ${esc(who(FIN))} (${t('Demo')})</button></div>` : o.hold?.ok ? `<div class="note ok">${I.ok}<span class="s">${t('Credit hold released by')} ${esc(who(o.hold.ok.who))} · ${fD(o.hold.ok.t)}</span></div>` : ''}
  ${sl.length ? `<div class="note w">${I.warn}<span class="s">${t('Not enough stock in')} ${esc(WH[o.wh])} ${t('for')} ${sl.map(l => esc(pn(l.p))).join(', ')}. ${t('Confirming lets you ship part and cut or backorder the rest, or take stock from the other warehouse.')}</span></div>` : ''}
  ${proofWait(o) ? `<div class="note a">${I.file}<div class="grow"><div class="strong">${t('Transfer proof uploaded by the customer')}</div><div class="s">${esc(o.pay.proof.name)} · ${fD(o.pay.proof.t)} · ${t('expected')} <span class="num">${rp(ordVal(o))}</span>. ${t('Match it with the bank mutation before packing.')}</div></div></div>` : c.terms === 'PRE' && !o.pay?.ok && ['confirmed', 'placed'].includes(o.st) ? `<div class="note w">${I.info}<span class="s">${t('Prepaid customer: waiting for the transfer before packing.')}</span></div>` : ''}
  ${bo ? `<div class="note a">${I.info}<span class="s">${t('Backorder for the missing quantity')}: <a class="link num" href="#ord-${bo.id}">${esc(bo.no)}</a></span></div>` : ''}${par ? `<div class="note a">${I.info}<span class="s">${t('Backorder of')} <a class="link num" href="#ord-${par.id}">${esc(par.no)}</a></span></div>` : ''}
  ${o.st === 'cancelled' ? `<div class="note d">${I.x}<span class="s">${t('Cancelled')}: ${esc(t(o.cancel?.why || ''))}${o.cancel?.note ? ' · ' + esc(o.cancel.note) : ''}</span></div>` : ''}
  <div class="rv"><div class="col" style="gap:15px"><section class="card"><div class="head"><h2>${t('Lines')}</h2><span class="s muted">${t('Warehouse')} ${esc(WH[o.wh])}</span></div>${lineTable(o)}</section>${retCard(o)}
  <section class="card"><h2>${t('Activity')}</h2>${logList(o)}</section></div>
  <aside><section class="card"><h3>${t('Customer')}</h3><a class="lk" href="#cust-${c.id}">${esc(c.name)}</a><span class="s muted">${esc(t(TIERS[c.tier].n))} · ${esc(t(TERMS[c.terms].n))} · ${t('Rep')} ${esc(who(c.rep))}</span>${crBar(c)}<span class="s">${esc(c.pic[0].n)} · ${esc(t(c.pic[0].role))} · <span class="num">${esc(c.pic[0].phone)}</span></span></section>
  <section class="card"><h3>${t('Delivery')}</h3><dl class="dl s"><dt>${t('Outlet')}</dt><dd>${esc(outN(c, o.outlet))}<div class="muted">${esc(c.outlets[o.outlet]?.a)}</div></dd><dt>${t('Date')}</dt><dd class="${late(o) ? 'd-t strong' : ''}">${fW(o.date)}</dd><dt>${t('Route')}</dt><dd>${esc(rN(c.route))}</dd>${o.ship ? `<dt>${t('Driver')}</dt><dd>${esc(o.ship.drv)} · ${esc(o.ship.plate)}</dd><dt>${t('ETA')}</dt><dd class="num">${esc(o.ship.eta)}</dd>` : ''}${o.pod ? `<dt>${t('Proof of delivery')}</dt><dd>${esc(o.pod.by)} · ${fD(o.pod.t)} <span class="num">${esc(o.pod.tm)}</span><div class="muted">${esc(o.pod.photo)}</div></dd>` : ''}${o.notes ? `<dt>${t('Notes')}</dt><dd>${esc(o.notes)}</dd>` : ''}</dl></section>
  <section class="card"><h3>${t('Totals')}</h3>${totals(o.lines)}${v ? `<div class="row" style="justify-content:space-between"><a class="link num" href="#inv-${v.id}">${esc(v.no)}</a>${invStat(v)}</div>` : ''}</section></aside></div>`;
};
const confirmDlg = (o, wh = o.wh, mode = 'bo') => {
  const rows = o.lines.map(l => { const av = Math.max(0, avail(l.p, wh)); return { l, av, res: Math.min(l.q, av) }; }), short = rows.some(r => r.res < r.l.q), none = rows.every(r => !r.res);
  dlg(`<h2>${t('Confirm')} <span class="num">${esc(o.no)}</span></h2><div class="field"><span>${t('Reserve stock from')}</span><div class="sg">${Object.entries(WH).map(([k, n]) => `<button type="button" data-cwh="${k}" aria-pressed="${wh === k}">${esc(n)}</button>`).join('')}</div></div>
  <table class="tbl"><thead><tr><th>${t('Product')}</th><th class="r">${t('Ordered')}</th><th class="r">${t('Available')}</th><th class="r">${t('Reserve')}</th></tr></thead><tbody>${rows.map(r => `<tr><td class="s">${esc(pn(r.l.p))}</td><td class="num r">${r.l.q}</td><td class="num r">${r.av}</td><td class="num r ${r.res < r.l.q ? 'd-t strong' : ''}">${r.res}</td></tr>`).join('')}</tbody></table>
  ${none ? `<div class="note d">${I.warn}<span class="s">${t('Nothing is available in this warehouse. Pick the other warehouse or wait for stock.')}</span></div>` : short ? `<div class="opt" role="radiogroup"><label><input type="radio" name="mode" value="bo" ${mode === 'bo' ? 'checked' : ''}><span class="strong">${t('Backorder the rest')}</span><small>${t('Ship what is available now; the missing quantity becomes a new order that ships when stock arrives.')}</small></label><label><input type="radio" name="mode" value="partial" ${mode === 'partial' ? 'checked' : ''}><span class="strong">${t('Partial: cut the rest')}</span><small>${t('Ship what is available and remove the missing quantity. The customer is told on the order page.')}</small></label></div>` : `<p class="s ok-t strong">${I.ok} ${t('All lines are in stock.')}</p>`}
  ${dlgBtns(t('Confirm & reserve'))}`, f => {
    if (none) return false;
    const m = f.querySelector('input[name=mode]:checked')?.value || 'bo'; snap(); doConfirm(o, wh, m); save(); toast(`${o.no} ${t('confirmed')} · ${t('stock reserved from')} ${WH[wh]}`, 1); reR();
  }, b => { if (b.dataset.cwh) confirmDlg(o, b.dataset.cwh, $('#dlg input[name=mode]:checked')?.value || mode); });
};
const doConfirm = (o, wh, m) => {
  const miss = [];
  o.lines.forEach(l => { const av = Math.max(0, avail(l.p, wh)), r = Math.min(l.q, av); if (r < l.q) { l.cut = l.q - r; if (m === 'bo') { l.bo = 1; miss.push([l.p, l.cut]); } } l.res = r; });
  o.wh = wh; o.st = 'confirmed'; log(o, 'Confirmed, stock reserved', WH[wh]);
  if (miss.length) {
    if (m === 'bo') { const c = CU(o.cust), b = newOrder(c, miss.map(([p, q]) => ({ ...o.lines.find(l => l.p === p), q, res: 0, dl: null, cut: 0, bo: 0 })), { outlet: o.outlet, date: routeDates(c).ok[1]?.d || o.date, po: o.po, by: ME }); b.parent = o.id; b.wh = wh; o.bo = b.id; log(b, 'Backorder created', o.no); log(o, 'Backorder created', b.no); }
  }
  if (m === 'partial' && o.lines.some(l => l.cut)) log(o, 'Short lines cut', o.lines.filter(l => l.cut).map(l => P(l.p).sku).join(', '));
};
const shipDlg = o => {
  const ds = DRIVERS.filter(d => d.wh === o.wh);
  dlg(`<h2>${t('Ship')} <span class="num">${esc(o.no)}</span></h2>${fld('drv', t('Driver and vehicle'), 0, { select: ds.map((d, i) => [i, `${d.n} · ${d.plate}`]) })}${fld('eta', t('Arrival window'), ETAS[2], { select: ETAS.map(e => [e, e]) })}<p class="s muted">${t('Stock leaves')} ${esc(WH[o.wh])} ${t('now; the reservation becomes a shipment.')}</p>${dlgBtns(t('Ship now'))}`,
    f => { const d = ds[+f.querySelector('#f-drv').value]; snap(); o.ship = { drv: d.n, plate: d.plate, eta: f.querySelector('#f-eta').value, t: TD, tm: hm(NOW_MIN) }; o.lines.forEach(l => S.stock[l.p][o.wh] -= l.res || 0); o.st = 'shipped'; log(o, 'Shipped', `${d.n} · ${d.plate}`, o.wh === 'CKR' ? 'w1' : 'w2'); save(); toast(`${o.no} ${t('shipped')} · ${d.n}`, 1); reR(); });
};
const SHORTW = ['Damaged in delivery', 'Refused by customer', 'Loaded short'];
const deliverDlg = o => {
  const c = CU(o.cust);
  dlg(`<h2>${t('Record delivery')}</h2><p class="s muted">${t('Enter what the customer accepted. Refused items go back to stock.')}</p>
  <table class="tbl"><thead><tr><th>${t('Product')}</th><th class="r">${t('Shipped')}</th><th class="r">${t('Accepted')}</th></tr></thead><tbody>${o.lines.map((l, i) => `<tr><td class="s">${esc(pn(l.p))}</td><td class="num r">${l.res}</td><td class="r"><input class="q" id="dq-${i}" inputmode="numeric" value="${l.res}" aria-label="${t('Accepted')} ${esc(pn(l.p))}"></td></tr>`).join('')}</tbody></table>
  ${fld('why', t('Reason if short'), SHORTW[0], { select: SHORTW.map(x => [x, t(x)]) })}${fld('rcv', t('Received by'), c.pic[0].n)}<p class="s muted">${t('Proof of delivery photo')}: POD_${esc(o.no)}.jpg (${t('Demo')})</p>
  ${c.terms === 'COD' ? `<label class="chk"><input type="checkbox" id="codok" checked> ${t('Driver collected the COD payment')}</label>` : ''}<p class="em d-t s" id="dqerr" hidden>${t('Accepted quantity must be between 0 and the shipped quantity.')}</p>${dlgBtns(t('Save delivery'))}`, f => {
    const q = o.lines.map((l, i) => f.querySelector('#dq-' + i).value.trim());
    if (q.some((v, i) => !/^\d+$/.test(v) || +v > o.lines[i].res)) { f.querySelector('#dqerr').hidden = false; return false; }
    snap(); o.lines.forEach((l, i) => { l.dl = +q[i]; S.stock[l.p][o.wh] += l.res - l.dl; });
    const part = o.lines.some(l => l.dl < l.q - (l.cut || 0)), rcv = f.querySelector('#f-rcv').value.trim() || c.pic[0].n;
    o.pod = { by: rcv, t: TD, tm: hm(NOW_MIN), photo: `POD_${o.no}.jpg` }; o.st = part ? 'partial' : 'delivered';
    log(o, part ? 'Partially delivered' : 'Delivered', rcv, o.ship?.drv || ME); if (part) log(o, 'Short on delivery', f.querySelector('#f-why').value);
    if (f.querySelector('#codok')?.checked) { o.pay = { ...o.pay, cod: 1, ok: { who: o.ship.drv, t: TD } }; log(o, 'COD payment collected', '', o.ship.drv); }
    save(); toast(`${o.no} · ${t(part ? 'Partially delivered' : 'Delivered')}`, 1); reR();
  });
};
const makeInvoice = o => {
  const c = CU(o.cust), k = ++S.iseq, paid = o.pay?.ok;
  const v = { id: 'i' + k, no: 'INV-2612-' + String(k).padStart(4, '0'), order: o.id, cust: c.id, date: TD, due: iso(addD(TODAY, TERMS[c.terms].days)), amt: calc(o.lines, l => l.dl ?? 0).total, cn: 0, paid: paid ? { t: TD, ref: c.terms === 'COD' ? 'COD ' + o.ship?.drv : 'TRF ' + o.no, who: 'f2' } : null, fp: '0400226' + '00' + String(119000 + k).padStart(8, '0') };
  S.invs.push(v); o.inv = v.id; log(o, 'Invoice issued', v.no, 'f2'); if (paid) o.st = 'completed';
  return v;
};
const payDlg = v => {
  const o = O(v.order), c = CU(v.cust);
  dlg(`<h2>${t('Record payment')}</h2><p><span class="num strong">${esc(v.no)}</span> · ${esc(c.name)}</p><p class="big num">${rp(invDue(v))}</p>${fld('ref', t('Bank reference'), `TRF BCA ${TD.slice(8)}/12 ${c.code}`)}
  <label class="chk"><input type="checkbox" id="mut"> ${t('Amount and reference match the bank mutation')}</label><p class="em d-t s" id="muterr" hidden>${t('Tick after matching with the bank mutation.')}</p>${dlgBtns(t('Mark as paid'))}`, f => {
    if (!f.querySelector('#mut').checked) { f.querySelector('#muterr').hidden = false; return false; }
    snap(); v.paid = { t: TD, ref: f.querySelector('#f-ref').value.trim(), who: 'f2' }; log(o, 'Payment received', v.no, 'f2'); if (!['returned'].includes(o.st)) o.st = 'completed'; save(); toast(`${v.no} ${t('marked as paid')}`, 1); reR();
  });
};
const verifyDlg = o => dlg(`<h2>${t('Verify transfer')}</h2><div class="note a">${I.file}<span class="s">${esc(o.pay.proof.name)} · ${fD(o.pay.proof.t)} <span class="num">${esc(o.pay.proof.tm)}</span></span></div><p>${t('Expected')} <span class="num strong">${rp(ordVal(o))}</span> · ${t('reference')} <span class="num">${esc(o.no)}</span></p>
  <label class="chk"><input type="checkbox" id="mut"> ${t('Found in the bank mutation with the same amount')}</label><p class="em d-t s" id="muterr" hidden>${t('Tick after matching with the bank mutation.')}</p>${dlgBtns(t('Mark as paid'))}`, f => {
  if (!f.querySelector('#mut').checked) { f.querySelector('#muterr').hidden = false; return false; }
  snap(); o.pay.ok = { who: 'f2', t: TD }; if (o.st === 'confirmed') o.st = 'paid'; log(o, 'Payment verified against bank mutation', '', 'f2'); save(); toast(`${o.no} · ${t('Paid')}`, 1); reR();
});
const CANCELW = ['Customer request', 'Duplicate order', 'Credit not approved', 'Out of stock', 'Other'];
const cancelDlg = (o, cust) => dlg(`<h2>${t('Cancel order')} <span class="num">${esc(o.no)}</span></h2>${fld('cw', t('Reason'), CANCELW[0], { select: CANCELW.map(x => [x, t(x)]) })}${fld('cn', t('Note'), '', { opt: 1 })}${['confirmed', 'paid', 'packed'].includes(o.st) ? `<p class="s muted">${t('Reserved stock goes back to available.')}</p>` : ''}${o.pay?.ok && !o.pay.cod ? `<div class="note w">${I.warn}<span class="s">${t('The customer already paid. Arrange a refund with finance.')}</span></div>` : ''}${dlgBtns(t('Cancel order'), 'dg')}`, f => {
  snap(); const why = f.querySelector('#f-cw').value; o.st = 'cancelled'; o.cancel = { why, note: f.querySelector('#f-cn').value.trim(), who: cust ? CU(o.cust).pic[0].n : ME, t: TD }; log(o, 'Cancelled', why, o.cancel.who); save(); toast(`${o.no} ${t('cancelled')}`, 1); reR();
});
const RETW = ['Damaged in delivery', 'Wrong item', 'Expired or near expiry', 'Quality issue'];
const retDlg = o => dlg(`<h2>${t('Report a problem')}</h2><p class="s muted">${t('Tell us which items and how many. We reply within one working day.')}</p>
  <table class="tbl"><thead><tr><th>${t('Product')}</th><th class="r">${t('Received')}</th><th class="r">${t('Problem qty')}</th></tr></thead><tbody>${o.lines.map((l, i) => `<tr><td class="s">${esc(pn(l.p))}</td><td class="num r">${l.dl ?? 0}</td><td class="r"><input class="q" id="rq-${i}" inputmode="numeric" value="${i ? 0 : Math.min(1, l.dl || 0)}" aria-label="${t('Problem qty')} ${esc(pn(l.p))}"></td></tr>`).join('')}</tbody></table>
  ${fld('rw', t('What happened'), RETW[0], { select: RETW.map(x => [x, t(x)]) })}${fld('rn', t('Details'), t('One carton arrived dented and leaking.'), { area: 1 })}<p class="s muted">${t('Photo')}: damaged_item.jpg (${t('Demo')})</p><p class="em d-t s" id="rqerr" hidden>${t('Enter at least one item, up to the received quantity.')}</p>${dlgBtns(t('Send request'))}`, f => {
  const ls = o.lines.map((l, i) => ({ p: l.p, q: +f.querySelector('#rq-' + i).value || 0, max: l.dl || 0 }));
  if (!ls.some(x => x.q > 0) || ls.some(x => x.q < 0 || x.q > x.max)) { f.querySelector('#rqerr').hidden = false; return false; }
  snap(); S.rets.push({ id: 'r' + (S.rets.length + 10), order: o.id, lines: ls.filter(x => x.q).map(({ p, q }) => ({ p, q })), why: f.querySelector('#f-rw').value, note: f.querySelector('#f-rn').value.trim(), st: 'requested', t: TD, photo: 'damaged_item.jpg' });
  log(o, 'Return requested', '', CU(o.cust).pic[0].n); save(); toast(t('Return request sent'), 1); reR();
});
const proofDlg = o => dlg(`<h2>${t('Upload transfer proof')}</h2><p>${t('Amount')} <span class="num strong">${rp(ordVal(o))}</span> · ${t('reference')} <span class="num">${esc(o.no)}</span></p>
  <div class="up has">${I.file}<div class="grow"><div class="strong" id="pfn">transfer_${esc(o.no)}.jpg</div><div class="s muted">${t('Sample file (Demo)')}</div></div><label class="btn sm q" for="pfile">${t('Choose file')}<input type="file" id="pfile" accept=".pdf,.jpg,.jpeg,.png" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>${dlgBtns(t('Send proof'))}`, f => {
  snap(); o.pay = { ...o.pay, proof: { name: f.querySelector('#pfn').textContent, t: TD, tm: hm(NOW_MIN) } }; log(o, 'Transfer proof uploaded', '', CU(o.cust).pic[0].n); save(); toast(t('Transfer proof sent. Finance will verify it.'), 1); reR();
});

/* ---------- internal: fast order entry ---------- */
let sq = '', cq = '';
const entC = () => CU(S.ent.cust);
const entry = () => {
  const e = S.ent, c = entC();
  if (!c) { const q = cq.toLowerCase(), ms = S.custs.filter(x => !q || (x.name + ' ' + x.code + ' ' + x.pic[0].n).toLowerCase().includes(q)).slice(0, 8);
    return `<div class="title"><div class="col" style="gap:6px"><span class="over">${t('On behalf of a customer')}</span><h1>${t('New order')}</h1></div></div><section class="card"><label class="field" for="cq"><span>${t('Customer')}</span><input id="cq" class="search" style="width:100%" value="${esc(cq)}" placeholder="${t('Type a name or code, Enter picks the first')}" autocomplete="off"></label>
    <div class="res">${ms.map((x, i) => `<button type="button" data-pickc="${x.id}" class="${i ? '' : 'hi'}"><span class="strong">${esc(x.name)}</span><span class="num s muted">${esc(x.code)}</span><span class="s muted">${esc(t(TIERS[x.tier].n))} · ${esc(t(TERMS[x.terms].n))} · ${esc(rN(x.route))}</span><span class="s">${credit(x).hold ? badge('red', t('Would go on credit hold')) : ''}</span></button>`).join('')}</div></section>`; }
  const rds = routeDates(c).ok; if (!rds.some(d => d.d === e.date)) e.date = rds[0]?.d || '';
  const wh = routeOf(c).wh, lines = cLines(c, e.lines), x = calc(lines), E = e.tried ? valEntry() : {}, q = sq.toLowerCase();
  const ms = q ? PRODUCTS.filter(p => (p.sku + ' ' + p.n + ' ' + pn(p.id)).toLowerCase().includes(q)).slice(0, 6) : [];
  const cr = credit(c, x.total);
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${t('On behalf of a customer')}</span><h1>${t('New order')}</h1></div><p class="s muted dsk"><span class="kbd">Enter</span> ${t('adds the first match')} · <span class="kbd">/</span> ${t('jumps to product search')}</p></div>
  <form id="nef" class="rv" novalidate><div class="col" style="gap:15px">
  <section class="card"><div class="head"><div><a class="lk" href="#cust-${c.id}" style="font-size:18px">${esc(c.name)}</a><div class="s muted">${esc(c.code)} · ${esc(t(TIERS[c.tier].n))} · ${esc(t(TERMS[c.terms].n))} · ${esc(rN(c.route))} · ${t('ships from')} ${esc(WH[wh])}</div></div><button type="button" class="btn sm q" id="chc">${t('Change customer')}</button></div></section>
  <section class="card"><label class="field" for="sq"><span>${t('Add product')}</span><input id="sq" class="search" style="width:100%" value="${esc(sq)}" placeholder="${t('SKU or name, e.g. milk or D02')}" autocomplete="off"></label>
  ${ms.length ? `<div class="res">${ms.map((p, i) => `<button type="button" data-addp="${p.id}" class="${i ? '' : 'hi'}"><span><span class="strong">${esc(pn(p.id))}</span> <span class="num s muted">${esc(p.sku)}</span></span><span class="num strong">${rp(priceFor(p, c))}</span><span class="s muted">${esc(p.pack)} · ${t('MOQ')} ${p.moq} · ${t('Cikarang')} <span class="num">${nf(avail(p.id, 'CKR'))}</span> · ${t('Surabaya')} <span class="num">${nf(avail(p.id, 'SBY'))}</span></span><span>${lvB(p.id, wh)}</span></button>`).join('')}</div>` : q ? `<p class="s muted">${t('No products match.')}</p>` : ''}
  ${e.lines.length ? `<table class="tbl stk"><thead><tr><th>${t('Product')}</th><th class="r">${t('Qty')}</th><th class="r">${t('Unit price')}</th><th class="r">${t('Available')} ${esc(WH[wh])}</th><th class="r">${t('Amount')}</th><th></th></tr></thead><tbody>${lines.map((l, i) => { const p = P(l.p), av = avail(l.p, wh), err = E['q' + i]; return `<tr><td data-l="${t('Product')}"><a class="lk" href="#prod-${l.p}">${esc(pn(l.p))}</a><div class="s muted">${esc(p.sku)} · ${esc(p.pack)} · ${t('MOQ')} ${p.moq}</div>${err ? `<div class="s d-t strong">${esc(err)}</div>` : ''}</td><td data-l="${t('Qty')}" class="r"><input class="q" id="eq-${i}" data-eq="${i}" inputmode="numeric" value="${l.q}" aria-label="${t('Quantity')} ${esc(pn(l.p))}"></td><td data-l="${t('Unit price')}" class="num r">${rp(l.pr)}${c.contract[l.p] != null ? `<div class="s" style="color:var(--h-purple)">${t('Contract')}</div>` : l.pr < l.list ? `<div class="s muted"><s>${rp(l.list)}</s></div>` : ''}</td><td data-l="${t('Available')}" class="num r ${av < l.q ? 'd-t strong' : ''}">${nf(av)}</td><td data-l="${t('Amount')}" class="num r strong">${rp(l.pr * l.q)}</td><td data-l=""><button type="button" class="ghost" data-erm="${i}" aria-label="${t('Remove')}">${I.x}</button></td></tr>`; }).join('')}</tbody></table>` : `<p class="muted">${t('No lines yet. Search above and press Enter.')}</p>`}
  ${E.lines ? `<span class="em d-t s strong">${esc(E.lines)}</span>` : ''}</section>
  <section class="card"><h2>${t('Delivery')}</h2>${fld('outlet', t('Outlet'), e.outlet, { attr: 'data-e', select: c.outlets.map((o, i) => [i, `${t(o.n)} · ${o.a}`]) })}<div class="field ${E.date ? 'err' : ''}"><span class="req">${t('Delivery date')}</span>${datePick(c, e.date, 'edate')}${E.date ? `<span class="em">${esc(E.date)}</span>` : ''}</div>
  <div class="g2">${fld('po', t('Customer PO number'), e.po, { attr: 'data-e', req: c.poReq, opt: !c.poReq, err: E.po })}${fld('notes', t('Notes'), e.notes, { attr: 'data-e', opt: 1 })}</div></section></div>
  <aside><section class="card"><h2>${t('Summary')}</h2>${totals(lines, l => l.q)}${E.min ? `<div class="note d">${I.warn}<span class="s">${esc(E.min)}</span></div>` : ''}${crBar(c, x.total)}
  ${cr.hold ? `<div class="note d">${I.warn}<span class="s">${t(cr.hold === 'limit' ? 'Over credit limit' : 'Overdue invoice')}: ${t('the order will be placed on credit hold and needs finance approval.')}</span></div>` : cr.od.length ? `<div class="note w">${I.warn}<span class="s">${t('Customer has an overdue invoice')} (${cr.maxD} ${t('d')}).</span></div>` : ''}
  <button class="btn dsk">${t('Place order')} · <span class="num">${rp(x.total)}</span></button><button type="button" class="btn q" id="edraft">${t('Save as draft')}</button></section></aside>
  <div class="sbar mob" style="grid-column:1/-1"><div class="grow"><div class="s muted">${t('Total incl. PPN')}</div><div class="big num">${rp(x.total)}</div></div><button class="btn">${t('Place order')}</button></div></form>`;
};
const valEntry = () => {
  const e = S.ent, c = entC(), E = {}, x = calc(cLines(c, e.lines), l => l.q);
  if (!e.lines.length) E.lines = t('Add at least one product');
  e.lines.forEach((l, i) => { if (!(l.q >= P(l.p).moq)) E['q' + i] = `${t('Minimum order quantity is')} ${P(l.p).moq}`; });
  if (e.lines.length && x.net < MIN_ORDER) E.min = `${t('Minimum order is')} ${rp(MIN_ORDER)} ${t('before tax. Add')} ${rp(MIN_ORDER - x.net)} ${t('more.')}`;
  if (!routeDates(c).ok.some(d => d.d === e.date)) E.date = t('Pick a delivery day on the route');
  if (c.poReq && !e.po.trim()) E.po = t('This customer requires a PO number');
  return E;
};
const addEntry = pid => { const e = S.ent, l = e.lines.find(x => x.p === pid); if (l) l.q += P(pid).moq; else e.lines.push({ p: pid, q: P(pid).moq }); sq = ''; save(); reR(); $('#sq')?.focus(); };
const placeEntry = draft => {
  const e = S.ent, c = entC(); e.tried = 1; const E = valEntry();
  if (!draft && Object.keys(E).length) { save(); reR(); return; }
  snap(); const o = newOrder(c, cLines(c, e.lines), { outlet: +e.outlet, date: e.date || routeDates(c).ok[0].d, po: e.po.trim(), notes: e.notes.trim(), by: ME }, draft ? 'draft' : 'placed');
  S.ent = { cust: '', outlet: 0, date: '', po: '', notes: '', lines: [], tried: 0 }; save(); go('ord-' + o.id);
  toast(`${o.no} ${draft ? t('saved as draft') : t('placed')}${o.hold ? ' · ' + t('Credit hold') : ''}`, 1);
};

/* ---------- internal: customers ---------- */
let kq = '', kt = '';
const BUCKETS = [['nd', 'Not due', v => dTo(v.due) >= 0], ['b1', '1–30 days', v => odDays(v) >= 1 && odDays(v) <= 30], ['b2', '31–60 days', v => odDays(v) > 30 && odDays(v) <= 60], ['b3', '61–90 days', v => odDays(v) > 60 && odDays(v) <= 90], ['b4', 'Over 90 days', v => odDays(v) > 90]];
const BC = { nd: 'var(--accent-g)', b1: 'var(--h-orange)', b2: 'var(--h-orange)', b3: 'var(--h-red)', b4: 'var(--h-red)' };
const aging = vs => BUCKETS.map(([k, l, f]) => { const xs = vs.filter(v => invDue(v) && f(v)); return { k, l: t(l), n: xs.reduce((a, v) => a + invDue(v), 0), cnt: xs.length, href: 'ar-' + k, c: BC[k], x: `${xs.length} ${t('invoices')}` }; });
const custs = () => {
  const q = kq.toLowerCase(), rows = S.custs.filter(c => (!kt || c.tier === kt) && (!q || (c.name + ' ' + c.code + ' ' + c.pic[0].n + ' ' + t(c.type)).toLowerCase().includes(q)));
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${S.custs.length} ${t('customers')}</span><h1>${t('Customers')}</h1></div><input class="search" id="kq" type="search" placeholder="${t('Search customers')}" aria-label="${t('Search customers')}" value="${esc(kq)}"></div>
  <div class="chips">${[['', 'All'], ...Object.entries(TIERS).map(([k, v]) => [k, v.n])].map(([k, l]) => `<button class="chip" data-kt="${k}" aria-pressed="${kt === k}">${esc(t(l))}<span class="n">${S.custs.filter(c => !k || c.tier === k).length}</span></button>`).join('')}</div>
  <section class="card"><table class="tbl stk"><thead><tr><th>${t('Customer')}</th><th>${t('Tier & terms')}</th><th>${t('Route')}</th><th>${t('Credit used')}</th><th class="r">${t('Overdue')}</th><th>${t('Rep')}</th></tr></thead><tbody>${rows.map(c => { const cr = credit(c), od = cr.od.reduce((a, v) => a + invDue(v), 0); return `<tr class="hov" data-go="cust-${c.id}"><td data-l="${t('Customer')}"><a class="lk" href="#cust-${c.id}">${esc(c.name)}</a><div class="s muted">${esc(t(c.type))} · <span class="num">${esc(c.code)}</span></div></td><td data-l="${t('Tier & terms')}">${esc(t(TIERS[c.tier].n))}<div class="s muted">${esc(t(TERMS[c.terms].n))}</div></td><td data-l="${t('Route')}" class="s">${esc(rN(c.route))}</td><td data-l="${t('Credit used')}" style="min-width:140px">${cr.na ? `<span class="s muted">${esc(t(TERMS[c.terms].n))}</span>` : `<span class="track"><i style="width:${Math.min(100, cr.used / cr.lim * 100)}%;${cr.used > cr.lim ? 'background:var(--danger)' : cr.used > cr.lim * .85 ? 'background:var(--warn)' : ''}"></i></span><span class="s num">${jt(cr.used)} / ${jt(cr.lim)}</span>`}</td><td data-l="${t('Overdue')}" class="num r ${od ? 'd-t strong' : 'muted'}">${od ? rp(od) : '—'}</td><td data-l="${t('Rep')}" class="s">${esc(who(c.rep))}</td></tr>`; }).join('')}</tbody></table></section>`;
};
const custView = id => {
  const c = CU(id); if (!c) return `<div class="empty card"><p>${t('Customer not found.')}</p></div>`;
  const os = S.orders.filter(o => o.cust === id).sort((a, b) => (b.created + b.tm).localeCompare(a.created + a.tm)), vs = S.invs.filter(v => v.cust === id).sort((a, b) => b.date.localeCompare(a.date)), ag = aging(vs);
  return `<div class="title"><div class="col" style="gap:6px">${back('custs', t('Customers'))}<span class="over">${esc(t(c.type))} · <span class="num">${esc(c.code)}</span></span><h1>${esc(c.name)}</h1></div><div class="row wrap"><button class="btn" data-newfor="${c.id}">${I.plus} ${t('New order')}</button><button class="btn q" data-asc="${c.id}">${t('View portal as customer')}</button></div></div>
  <div class="g2" style="align-items:start"><div class="col" style="gap:15px"><section class="card"><h2>${t('Account')}</h2><dl class="dl s"><dt>${t('Tier')}</dt><dd>${esc(t(TIERS[c.tier].n))}${TIERS[c.tier].d ? ` · −${Math.round(TIERS[c.tier].d * 100)}%` : ''}</dd><dt>${t('Terms')}</dt><dd>${esc(t(TERMS[c.terms].n))} · ${esc(t(TERMS[c.terms].x))}</dd><dt>${t('Credit limit')}</dt><dd class="num">${c.limit ? rp(c.limit) : '—'}</dd><dt>${t('Route')}</dt><dd>${esc(rN(c.route))} · ${esc(dayNames(c))} · ${esc(WH[routeOf(c).wh])}</dd><dt>${t('Sales rep')}</dt><dd>${esc(who(c.rep))}</dd><dt>NPWP</dt><dd class="num">${esc(c.npwp)}</dd><dt>${t('Customer since')}</dt><dd class="num">${c.since}</dd><dt>${t('PO number')}</dt><dd>${t(c.poReq ? 'Required' : 'Optional')}</dd></dl>${crBar(c)}</section>
  <section class="card"><div class="head"><h2>${t('Receivables aging')}</h2><a class="link s" href="#ar">${t('All receivables')}</a></div>${barRows(ag.map(a => ({ ...a, href: 'ar-' + a.k })), Math.max(1, ...ag.map(a => a.n)), jt)}</section>
  <section class="card"><h2>${t('Outlets')}</h2><div class="lines">${c.outlets.map(o => `<div class="ln"><span><span class="strong">${esc(t(o.n))}</span><br><span class="s muted">${esc(o.a)}</span></span><span class="s muted">${esc(rN(c.route))}</span></div>`).join('')}</div></section>
  <section class="card"><h2>${t('Contacts')}</h2><div class="lines">${c.pic.map(p => `<div class="ln"><span><span class="strong">${esc(t(p.n))}</span><br><span class="s muted">${esc(t(p.role))}</span></span><span class="s" style="text-align:right"><span class="num">${esc(p.phone)}</span><br>${esc(p.email)}</span></div>`).join('')}</div></section>
  ${Object.keys(c.contract).length ? `<section class="card"><h2>${t('Contract prices')}</h2><div class="lines">${Object.entries(c.contract).map(([p, pr]) => `<div class="ln"><a class="lk" href="#prod-${p}">${esc(pn(p))}</a><span class="num">${rp(pr)} <span class="s muted"><s>${rp(P(p).price)}</s></span></span></div>`).join('')}</div></section>` : ''}</div>
  <div class="col" style="gap:15px"><section class="card"><div class="head"><h2>${t('Orders')} <span class="num muted">${os.length}</span></h2></div><table class="tbl stk"><thead><tr><th>${t('Order')}</th><th>${t('Delivery')}</th><th>${t('Status')}</th><th class="r">${t('Value')}</th></tr></thead><tbody>${os.map(o => `<tr class="hov" data-go="ord-${o.id}"><td data-l="${t('Order')}"><a class="lk num" href="#ord-${o.id}">${esc(o.no)}</a><div class="s muted">${fD(o.created)}</div></td><td data-l="${t('Delivery')}">${fW(o.date)}</td><td data-l="${t('Status')}">${stB(o)}</td><td data-l="${t('Value')}" class="num r">${rp(ordVal(o))}</td></tr>`).join('')}</tbody></table></section>
  <section class="card"><h2>${t('Invoices')}</h2>${vs.length ? `<table class="tbl stk"><thead><tr><th>${t('Invoice')}</th><th>${t('Due')}</th><th>${t('Status')}</th><th class="r">${t('Open')}</th></tr></thead><tbody>${vs.map(v => `<tr class="hov" data-go="inv-${v.id}"><td data-l="${t('Invoice')}"><a class="lk num" href="#inv-${v.id}">${esc(v.no)}</a></td><td data-l="${t('Due')}">${fD(v.due)}</td><td data-l="${t('Status')}">${invStat(v)}</td><td data-l="${t('Open')}" class="num r">${invDue(v) ? rp(invDue(v)) : '—'}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${t('No invoices yet.')}</p>`}</section></div></div>`;
};

/* ---------- internal: products ---------- */
let gq = '', gc = '', gf = '';
const GF = [['', 'All'], ['low', 'Low stock'], ['out', 'Out of stock'], ['short', 'Blocking orders']];
const gfFn = p => !gf || (gf === 'short' ? Object.keys(WH).some(w => waitQ(p.id, w) > Math.max(0, avail(p.id, w))) : Object.keys(WH).some(w => lvl(p.id, w) === gf));
const prods = () => {
  const q = gq.toLowerCase(), rows = PRODUCTS.filter(p => (!gc || p.cat === gc) && gfFn(p) && (!q || (p.sku + ' ' + p.n + ' ' + pn(p.id) + ' ' + p.sup).toLowerCase().includes(q)));
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${PRODUCTS.length} SKU</span><h1>${t('Products & stock')}</h1></div><input class="search" id="gq" type="search" placeholder="${t('SKU, name or supplier')}" aria-label="${t('SKU, name or supplier')}" value="${esc(gq)}"></div>
  <div class="chips">${GF.map(([k, l]) => `<button class="chip" data-gf="${k}" aria-pressed="${gf === k}">${esc(t(l))}<span class="n">${PRODUCTS.filter(p => { const o = gf; gf = k; const r = gfFn(p); gf = o; return r; }).length}</span></button>`).join('')}</div>
  <div class="fbar">${ddw('gc', `<span class="lbl muted s">${t('Category')}</span> <span>${esc(gc ? catN(gc) : t('All'))}</span>`, [['', t('All categories')], ...CATS.map(([id, n]) => [id, t(n)])].map(([v, l]) => `<button type="button" role="menuitemradio" aria-checked="${gc === v}" data-gc="${v}"><span class="strong">${esc(l)}</span><small>${PRODUCTS.filter(p => !v || p.cat === v).length} SKU</small></button>`).join(''), 'l')}</div>
  <section class="card">${rows.length ? `<table class="tbl stk"><thead><tr><th>${t('Product')}</th><th class="r">${t('Cikarang')}</th><th class="r">${t('Surabaya')}</th><th class="r">${t('Reserved')}</th><th class="r">${t('Base price')}</th><th>${t('Status')}</th></tr></thead><tbody>${rows.map(p => { const worst = ['out', 'low', 'in'].find(x => Object.keys(WH).some(w => lvl(p.id, w) === x)), blk = Object.keys(WH).some(w => waitQ(p.id, w) > Math.max(0, avail(p.id, w))); return `<tr class="hov" data-go="prod-${p.id}"><td data-l="${t('Product')}"><a class="lk" href="#prod-${p.id}">${esc(pn(p.id))}</a><div class="s muted"><span class="num">${esc(p.sku)}</span> · ${esc(catN(p.cat))} · ${esc(p.pack)}</div></td><td data-l="${t('Cikarang')}" class="num r ${lvl(p.id, 'CKR') !== 'in' ? 'w-t strong' : ''}">${nf(avail(p.id, 'CKR'))}</td><td data-l="${t('Surabaya')}" class="num r ${lvl(p.id, 'SBY') !== 'in' ? 'w-t strong' : ''}">${nf(avail(p.id, 'SBY'))}</td><td data-l="${t('Reserved')}" class="num r">${resv(p.id, 'CKR') + resv(p.id, 'SBY')}</td><td data-l="${t('Base price')}" class="num r">${rp(p.price)}</td><td data-l="${t('Status')}">${badge(LVL[worst][0], t(LVL[worst][1]))}${blk ? ' ' + badge('red', t('Blocking orders')) : ''}</td></tr>`; }).join('')}</tbody></table>` : `<div class="empty"><p>${t('No products match.')}</p></div>`}</section>`;
};
const prodView = id => {
  const p = P(id); if (!p) return `<div class="empty card"><p>${t('Product not found.')}</p></div>`;
  const os = S.orders.filter(o => ['placed', 'confirmed', 'paid', 'packed', 'shipped'].includes(o.st) && o.lines.some(l => l.p === id)), con = S.custs.filter(c => c.contract[id] != null);
  return `<div class="title"><div class="col" style="gap:6px">${back('prods', t('Products & stock'))}<span class="over"><span class="num">${esc(p.sku)}</span> · ${esc(catN(p.cat))}</span><h1>${esc(pn(id))}</h1></div></div>
  <div class="g2" style="align-items:start"><div class="col" style="gap:15px"><section class="card"><h2>${t('Stock')}</h2><table class="tbl stk"><thead><tr><th>${t('Warehouse')}</th><th class="r">${t('On hand')}</th><th class="r">${t('Reserved')}</th><th class="r">${t('Available')}</th><th class="r">${t('Waiting to confirm')}</th><th>${t('Status')}</th></tr></thead><tbody>${Object.entries(WH).map(([w, n]) => `<tr><td data-l="${t('Warehouse')}" class="strong">${esc(n)}</td><td data-l="${t('On hand')}" class="num r">${onH(id, w)}</td><td data-l="${t('Reserved')}" class="num r">${resv(id, w)}</td><td data-l="${t('Available')}" class="num r strong">${nf(avail(id, w))}</td><td data-l="${t('Waiting to confirm')}" class="num r ${waitQ(id, w) > Math.max(0, avail(id, w)) ? 'd-t strong' : ''}">${waitQ(id, w)}</td><td data-l="${t('Status')}">${lvB(id, w)}</td></tr>`).join('')}</tbody></table><p class="s muted">${t('Stock is reserved when an order is confirmed and leaves the warehouse when it ships. Low stock below')} ${p.lo} ${esc(t(p.unit))}.</p></section>
  <section class="card"><h2>${t('Open orders with this product')} <span class="num muted">${os.length}</span></h2>${os.length ? `<div class="lines">${os.map(o => { const l = o.lines.find(x => x.p === id); return `<div class="ln"><span><a class="lk num" href="#ord-${o.id}">${esc(o.no)}</a> · <a class="lk" href="#cust-${o.cust}">${esc(CU(o.cust).name)}</a><br><span class="s muted">${fW(o.date)} · ${esc(WH[o.wh])}</span></span><span style="text-align:right"><span class="num strong">${l.q}</span><br>${stB(o)}</span></div>`; }).join('')}</div>` : `<p class="muted">${t('None.')}</p>`}</section></div>
  <div class="col" style="gap:15px"><section class="card"><h2>${t('Details')}</h2><dl class="dl s"><dt>${t('Pack')}</dt><dd>${esc(p.pack)} · ${t('per')} ${esc(t(p.unit))}</dd><dt>${t('MOQ')}</dt><dd class="num">${p.moq}</dd><dt>${t('Supplier')}</dt><dd>${esc(p.sup)}</dd><dt>${t('Category')}</dt><dd>${esc(catN(p.cat))}</dd></dl></section>
  <section class="card"><h2>${t('Price per tier')}</h2><p class="s muted">${t('Before PPN, per')} ${esc(t(p.unit))}</p><div class="lines">${['std', 'silver', 'gold'].map(k => `<div class="ln"><span>${esc(t(TIERS[k].n))}${TIERS[k].d ? ` <span class="s muted">−${Math.round(TIERS[k].d * 100)}%</span>` : ''}</span><span class="num strong">${rp(priceFor(p, { tier: k, contract: {} }))}</span></div>`).join('')}${con.map(c => `<div class="ln"><span>${t('Contract')} · <a class="lk" href="#cust-${c.id}">${esc(c.name)}</a></span><span class="num strong">${rp(c.contract[id])}</span></div>`).join('')}</div>${con.length ? '' : `<p class="s muted">${t('Key accounts without a contract price on this SKU get the Gold price.')}</p>`}</section></div></div>`;
};

/* ---------- internal: receivables ---------- */
let arf = 'open';
const ar = () => {
  const open = S.invs.filter(v => invDue(v)), ag = aging(S.invs), od = open.filter(v => v.due < TD), soon = open.filter(v => dTo(v.due) >= 0 && dTo(v.due) <= 7);
  const B = BUCKETS.find(b => b[0] === arf), rows = (arf === 'paid' ? S.invs.filter(v => v.paid) : arf === 'over' ? od : arf === 'soon' ? soon : B ? open.filter(B[2]) : open).sort((a, b) => a.due.localeCompare(b.due));
  const sum = xs => xs.reduce((a, v) => a + invDue(v), 0);
  return `<div class="title"><div class="col" style="gap:6px"><span class="over">${t('Finance')}</span><h1>${t('Invoices & receivables')}</h1></div>${demoNote()}</div>
  <div class="kpis">${kpiBox(jt(sum(open)), t('Outstanding'), `${open.length} ${t('invoices')}`, 'ar-open')}${kpiBox(jt(sum(od)), t('Overdue'), `${od.length} ${t('invoices')}`, 'ar-over')}${kpiBox(jt(sum(soon)), t('Due in 7 days'), `${soon.length} ${t('invoices')}`, 'ar-soon')}${kpiBox(S.orders.filter(holdOn).length, t('Credit holds'), '', 'ords-hold')}</div>
  <section class="card"><div class="head"><h2>${t('Aging')}</h2><span class="s muted">${t('Open amount by days past due')}</span></div>${barRows(ag, Math.max(1, ...ag.map(a => a.n)), jt)}</section>
  <div class="chips">${[['open', 'All open'], ['over', 'Overdue'], ...BUCKETS.map(b => [b[0], b[1]]), ['paid', 'Paid']].map(([k, l]) => `<button class="chip" data-arf="${k}" aria-pressed="${arf === k}">${esc(t(l))}</button>`).join('')}</div>
  <section class="card">${rows.length ? `<table class="tbl stk"><thead><tr><th>${t('Invoice')}</th><th>${t('Customer')}</th><th>${t('Issued')}</th><th>${t('Due')}</th><th>${t('Status')}</th><th class="r">${t('Open')}</th></tr></thead><tbody>${rows.map(v => { const c = CU(v.cust); return `<tr class="hov" data-go="inv-${v.id}"><td data-l="${t('Invoice')}"><a class="lk num" href="#inv-${v.id}">${esc(v.no)}</a><div class="s muted num">${esc(O(v.order).no)}</div></td><td data-l="${t('Customer')}"><a class="lk" href="#cust-${c.id}">${esc(c.name)}</a><div class="s muted">${esc(t(TERMS[c.terms].n))}</div></td><td data-l="${t('Issued')}">${fD(v.date)}</td><td data-l="${t('Due')}">${fD(v.due)}</td><td data-l="${t('Status')}">${invStat(v)}</td><td data-l="${t('Open')}" class="num r strong">${invDue(v) ? rp(invDue(v)) : rp(v.amt - v.cn)}</td></tr>`; }).join('')}</tbody></table>` : `<div class="empty"><p>${t('No invoices here.')}</p></div>`}</section>`;
};

/* ---------- shell ---------- */
const NAV = () => ({ cust: [['home', 'Home', 'Home'], ['shop', 'Catalog', 'Catalog'], ['cart', 'Cart', 'Cart'], ['orders', 'My orders', 'Orders'], ['check', 'Check order', 'Check']], int: [['dash', 'Dashboard', 'Today'], ['new', 'New order', 'New'], ['ords', 'Orders', 'Orders'], ['custs', 'Customers', 'Customers'], ['prods', 'Products', 'Stock'], ['ar', 'Receivables', 'AR']] });
const ASL = () => [['c1', 'Everyday reorder'], ['c2', 'Near credit limit'], ['c3', 'Overdue invoice'], ['c4', 'Order on the way'], ['c5', 'Key account prices'], ['c6', 'Prepaid, transfer needed']];
const shell = () => { densSide = S.role; applyDens();
  const r = S.role, cur = route().split('-')[0], c = me();
  const curK = { my: 'orders', inv: r === 'cust' ? 'orders' : 'ar', ord: 'ords', cust: 'custs', prod: 'prods' }[cur] || cur;
  const cn = cart().lines.length, nc = S.orders.filter(o => o.st === 'placed').length;
  const roleSg = `<div class="sg" role="group" aria-label="${t('View')}"><button data-role="cust" aria-pressed="${r === 'cust'}">${t('Customer')}</button><button data-role="int" aria-pressed="${r === 'int'}">${t('Sales & admin')}</button></div>`;
  const langSg = `<div class="sg" role="group" aria-label="${t('Language')}"><button data-lang="en" aria-pressed="${S.lang === 'en'}">EN</button><button data-lang="id" aria-pressed="${S.lang === 'id'}">ID</button></div>`;
  $('#top').innerHTML = `<a class="logo" href="#${r === 'cust' ? 'home' : 'dash'}" style="text-decoration:none"><b></b><span>Kalandra <small>${t(r === 'cust' ? 'Order portal' : 'Orders')}</small></span></a>
  <nav id="nav">${NAV()[r].map(([k, l, s]) => `<a href="#${k}" class="${curK === k ? 'on' : ''}"><span class="lf">${t(l)}</span><span class="ls">${t(s)}</span>${k === 'cart' && cn ? `<span class="n">${cn}</span>` : k === 'ords' && nc ? `<span class="n">${nc}</span>` : ''}</a>`).join('')}</nav><span class="sp"></span>
  ${r === 'cust' ? ddw('as', `<span class="muted s lbl">${t('Viewing as')}</span> <span class="ell">${esc(c.name.length > 22 ? c.name.slice(0, 21) + '…' : c.name)}</span>`, ASL().map(([k, s]) => `<button type="button" role="menuitemradio" aria-checked="${S.as === k}" data-as="${k}"><span class="strong">${esc(CU(k).name)}</span><small>${esc(t(s))} · ${esc(t(TERMS[CU(k).terms].n))}</small></button>`).join('')) : ''}
  <span class="dsk">${roleSg}</span><span class="dsk">${langSg}</span>
  <div class="ddw"><button class="ghost" data-pop="more" aria-label="${t('Settings')}" aria-haspopup="true" aria-expanded="${pop === 'more'}">${I.more}</button>${pop === 'more' ? `<div class="pop" role="menu">
    <div class="mob"><div class="over" style="padding:6px 12px">${t('View')}</div><div style="padding:4px 8px">${roleSg}</div><div class="over" style="padding:6px 12px">${t('Language')}</div><div style="padding:4px 8px">${langSg}</div></div>
    ${densMenu()}<div class="over" style="padding:6px 12px">${t('Theme')}</div>${[['', 'System'], ['dark', 'Dark'], ['light', 'Light']].map(([k, l]) => `<button role="menuitemradio" aria-checked="${S.theme === k}" data-theme="${k}">${t(l)}</button>`).join('')}<hr style="border:0;height:1px;background:var(--line2)"><button role="menuitem" id="reset">${t('Reset demo data')}</button></div>` : ''}</div>`;
};
const CUST_K = /^(home|shop|cart|orders|my|check)$/, INT_K = /^(dash|new|ords|ord|custs|cust|prods|prod|ar)$/;
const route = () => location.hash.slice(1) || (S.role === 'cust' ? 'home' : 'dash');
const render = () => {
  document.documentElement.lang = S.lang; applyTheme();
  const h = route(), [k, ...rest] = h.split('-'), arg = rest.join('-');
  if (CUST_K.test(k)) S.role = 'cust'; if (INT_K.test(k)) S.role = 'int';
  if (k === 'ords' && arg) { of = arg.startsWith('r') && ROUTES.some(r => 'r' + r.id === arg) ? 'open' : arg; if (arg.startsWith('r') && of === 'open') ofr = arg.slice(1); }
  if (k === 'ar' && arg) arf = arg;
  shell();
  $('#view').innerHTML = k === 'shop' ? shop() : k === 'cart' ? checkout() : k === 'orders' ? ordersMine() : k === 'my' ? myOrder(arg) : k === 'check' ? checkPage() : k === 'inv' ? invView(arg)
    : k === 'dash' ? dash() : k === 'new' ? entry() : k === 'ords' ? ords() : k === 'ord' ? ordView(arg) : k === 'custs' ? custs() : k === 'cust' ? custView(arg) : k === 'prods' ? prods() : k === 'prod' ? prodView(arg) : k === 'ar' ? ar()
    : S.role === 'int' ? dash() : home();
  save();
};
const safe = () => { try { render(); } catch (e) { $('#view').innerHTML = '<div class="note d">Error: ' + esc(e.message) + '</div>'; console.error(e); } };
const reR = () => { const y = scrollY; safe(); scrollTo(0, y); };
const go = h => { pop = null; if (location.hash === '#' + h) { safe(); scrollTo(0, 0); } else location.hash = h; };

/* ---------- events ---------- */
const keepFocus = fn => { const a = document.activeElement, id = a?.id, pos = a?.selectionStart; fn(); const n = id && document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } };
const reorder = id => { const o = O(id), c = CU(o.cust), wh = routeOf(c).wh; let skipped = 0; o.lines.forEach(l => { const q = Math.max(eq(l) || l.q, P(l.p).moq); if (avail(l.p, wh) <= 0) { skipped++; return; } const x = inCart(l.p); if (x) x.q += q; else cart().lines.push({ p: l.p, q }); }); save(); go('cart'); toast(`${t('Items added to cart')}${skipped ? ` · ${skipped} ${t('out of stock skipped')}` : ''}`); };
document.addEventListener('input', e => {
  const el = e.target, d = el.dataset;
  if (d.cq && el.value.trim() !== '') { setQ(d.cq, +el.value.replace(/\D/g, '')); save(); keepFocus(reR); return; }
  if (d.k && route() === 'cart' && el.type !== 'radio') { cart()[d.k] = el.value; save(); return; }
  if (d.e) { S.ent[d.e] = el.tagName === 'SELECT' ? +el.value : el.value; save(); return; }
  if (d.eq != null && el.value.trim() !== '') { S.ent.lines[+d.eq].q = +el.value.replace(/\D/g, '') || 0; save(); keepFocus(reR); return; }
  if (d.ck) { S.chk[d.ck === 'cno' ? 'no' : 'id'] = el.value; return; }
  if (el.id === 'ps') { pq = el.value; keepFocus(reR); }
  if (el.id === 'oq') { oq = el.value; keepFocus(reR); }
  if (el.id === 'kq') { kq = el.value; keepFocus(reR); }
  if (el.id === 'gq') { gq = el.value; keepFocus(reR); }
  if (el.id === 'sq') { sq = el.value; keepFocus(reR); }
  if (el.id === 'cq') { cq = el.value; keepFocus(reR); }
});
document.addEventListener('change', e => {
  const el = e.target, d = el.dataset;
  if (el.type === 'radio' && d.k) { if (route() === 'new') S.ent[d.k] = el.value; else cart()[d.k] = d.k === 'outlet' ? +el.value : el.value; save(); reR(); return; }
  if (d.e && el.tagName === 'SELECT') { S.ent[d.e] = +el.value; save(); return; }
  if (d.sel) { el.checked ? sel.add(d.sel) : sel.delete(d.sel); reR(); return; }
  if (el.id === 'selall') { const ids = $$('[data-sel]').map(x => x.dataset.sel); if (el.checked) ids.forEach(i => sel.add(i)); else sel.clear(); reR(); return; }
  if (el.id === 'pfile' && el.files?.[0]) { $('#pfn').textContent = el.files[0].name; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pop) { pop = null; reR(); return; }
  const el = e.target;
  if (e.key === 'Enter' && el.id === 'sq') { e.preventDefault(); const b = $('[data-addp]'); if (b) addEntry(b.dataset.addp); return; }
  if (e.key === 'Enter' && el.id === 'cq') { e.preventDefault(); const b = $('[data-pickc]'); if (b) { S.ent.cust = b.dataset.pickc; S.ent.lines = []; S.ent.date = ''; S.ent.outlet = 0; cq = ''; save(); reR(); $('#sq')?.focus(); } return; }
  if (e.key === 'Enter' && el.dataset?.eq != null) { e.preventDefault(); $('#sq')?.focus(); return; }
  if (e.key === '/' && route() === 'new' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) { e.preventDefault(); $('#sq')?.focus(); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'cof') placeCart();
  if (f.id === 'nef') placeEntry(false);
  if (f.id === 'chk') { const k = S.chk, no = k.no.trim().toUpperCase(), id = k.id.trim().toLowerCase(), o = S.orders.find(x => x.no === no && x.st !== 'draft'), c = o && CU(o.cust);
    k.res = o && id && c.pic.some(p => p.email.toLowerCase() === id || digitsOf(p.phone) === digitsOf(id) && digitsOf(id).length >= 9) ? o.id : 'miss'; save(); reR(); }
});
document.addEventListener('click', e => {
  if (e.target.closest('#dlg')) return;
  const b = e.target.closest('button, a, tr[data-go]'), d = b?.dataset || {};
  if (pop && !b?.closest('.pop') && !d.pop) { pop = null; if (!b || b.tagName !== 'A') { reR(); if (!b) return; } }
  if (!b) return;
  if (d.go && !(b.tagName === 'TR' && e.target.closest('button, a, input'))) { e.preventDefault(); go(d.go); return; }
  if (d.pop) { pop = pop === d.pop ? null : d.pop; reR(); return; }
  if (d.as) { S.as = d.as; pop = null; go('home'); return; }
  if ('theme' in d && b.closest('.pop')) { S.theme = d.theme; pop = null; reR(); return; }
  if (b.id === 'reset') { const l = S.lang, th = S.theme; S = fresh(); S.lang = l; S.theme = th; pop = null; of = 'open'; oq = ''; ofr = ''; ofp = ''; sel.clear(); pq = ''; pcat = ''; sq = ''; cq = ''; go(S.role === 'cust' ? 'home' : 'dash'); toast(t('Demo data reset')); return; }
  if (d.role) { S.role = d.role; pop = null; go(d.role === 'cust' ? 'home' : 'dash'); return; }
  if (d.lang) { S.lang = d.lang; reR(); return; }
  // customer
  if (d.cat != null && b.classList.contains('chip')) { pcat = d.cat; reR(); return; }
  if (b.id === 'pclr') { pcat = ''; pq = ''; reR(); return; }
  if (d.add) { setQ(d.add, (inCart(d.add)?.q || 0) + P(d.add).moq); save(); reR(); toast(`${pn(d.add)} ${t('added')}`); return; }
  if (d.inc) { setQ(d.inc, (inCart(d.inc)?.q || 0) + 1); save(); reR(); return; }
  if (d.dec) { const q = (inCart(d.dec)?.q || 0) - 1; setQ(d.dec, q < P(d.dec).moq ? 0 : q); save(); reR(); return; }
  if (d.rm) { setQ(d.rm, 0); save(); reR(); return; }
  if (d.reorder) { reorder(d.reorder); return; }
  if (d.ccancel) { cancelDlg(O(d.ccancel), 1); return; }
  if (d.ret) { retDlg(O(d.ret)); return; }
  if (d.proof) { proofDlg(O(d.proof)); return; }
  // internal lists
  if (d.of) { of = d.of; history.replaceState(null, '', '#ords'); reR(); return; }
  if (d.ofr != null && b.closest('.pop')) { ofr = d.ofr; pop = null; reR(); return; }
  if (d.ofp != null && b.closest('.pop')) { ofp = d.ofp; pop = null; reR(); return; }
  if (b.id === 'oclr') { of = 'open'; ofr = ''; ofp = ''; oq = ''; history.replaceState(null, '', '#ords'); reR(); return; }
  if (b.id === 'selclr') { sel.clear(); reR(); return; }
  if (b.id === 'bulk') { snap(); let n = 0, sk = 0; [...sel].forEach(id => { const o = O(id); if (shortLines(o).length) { sk++; return; } doConfirm(o, o.wh, 'bo'); n++; }); sel.clear(); save(); reR(); toast(`${n} ${t('confirmed')}${sk ? ` · ${sk} ${t('skipped: short stock, open to choose')}` : ''}`, 1); return; }
  if (d.kt != null && b.classList.contains('chip')) { kt = d.kt; reR(); return; }
  if (d.gf != null && b.classList.contains('chip')) { gf = d.gf; reR(); return; }
  if (d.gc != null && b.closest('.pop')) { gc = d.gc; pop = null; reR(); return; }
  if (d.arf) { arf = d.arf; history.replaceState(null, '', '#ar'); reR(); return; }
  if (d.newfor) { S.ent = { cust: d.newfor, outlet: 0, date: '', po: '', notes: '', lines: [], tried: 0 }; go('new'); return; }
  if (d.asc) { S.as = d.asc; S.role = 'cust'; go('home'); return; }
  // entry
  if (d.pickc) { S.ent = { cust: d.pickc, outlet: 0, date: '', po: '', notes: '', lines: [], tried: 0 }; cq = ''; save(); reR(); $('#sq')?.focus(); return; }
  if (b.id === 'chc') { S.ent.cust = ''; save(); reR(); $('#cq')?.focus(); return; }
  if (d.addp) { addEntry(d.addp); return; }
  if (d.erm) { S.ent.lines.splice(+d.erm, 1); save(); reR(); return; }
  if (b.id === 'edraft') { placeEntry(true); return; }
  // order actions
  if (d.act) {
    const v = d.v && INV(d.v), o = v ? O(v.order) : O(route().split('-').slice(1).join('-'));
    if (d.act === 'pay') { payDlg(v); return; }
    if (!o) return;
    if (d.act === 'confirm') confirmDlg(o);
    if (d.act === 'approve') { snap(); o.hold.ok = { who: FIN, t: TD }; log(o, 'Credit hold released', '', FIN); save(); toast(`${t('Approved by')} ${who(FIN)}`, 1); reR(); }
    if (d.act === 'place') { snap(); o.st = 'placed'; log(o, 'Order placed', 'Entered by sales'); holdCheck(o); save(); toast(`${o.no} ${t('placed')}`, 1); reR(); }
    if (d.act === 'verify') verifyDlg(o);
    if (d.act === 'pack') { snap(); o.st = 'packed'; log(o, 'Picked and packed', '', o.wh === 'CKR' ? 'w1' : 'w2'); save(); toast(`${o.no} ${t('packed')}`, 1); reR(); }
    if (d.act === 'ship') shipDlg(o);
    if (d.act === 'deliver') deliverDlg(o);
    if (d.act === 'invoice') { snap(); const x = makeInvoice(o); save(); toast(`${x.no} ${t('issued')} · ${rp(x.amt)}${o.st === 'partial' ? ' · ' + t('delivered quantity only') : ''}`, 1); reR(); }
    if (d.act === 'cancel') cancelDlg(o);
    if (d.act === 'retok' || d.act === 'retno') { const r = S.rets.find(x => x.id === d.r); snap(); if (d.act === 'retok') { r.st = 'approved'; r.ok = { who: FIN, t: TD }; r.cn = calc(r.lines.map(l => ({ ...o.lines.find(x => x.p === l.p), q: l.q }))).total; const iv = o.inv && INV(o.inv); if (iv) iv.cn += r.cn; if (o.lines.every(l => (l.dl || 0) <= r.lines.filter(x => x.p === l.p).reduce((a, x) => a + x.q, 0))) o.st = 'returned'; log(o, 'Return approved, credit note issued', rp(r.cn), FIN); } else { r.st = 'rejected'; log(o, 'Return rejected'); } save(); toast(t(d.act === 'retok' ? 'Return approved' : 'Return rejected'), 1); reR(); }
  }
});
addEventListener('hashchange', () => { pop = null; safe(); scrollTo(0, 0); });

/* ---------- boot: everything above is defined, so state init + first render can run ---------- */
const clone = x => JSON.parse(JSON.stringify(x));
function fresh() {
  const custs = clone(CUSTOMERS), carts = {}, mk = (cid, l, po, notes = '') => carts[cid] = { lines: l.map(([p, q]) => ({ p, q })), outlet: 0, date: '', po, notes, tried: 0 };
  mk('c1', [['C01', 12], ['D02', 10], ['S01', 12], ['S02', 6], ['P02', 2]], 'PO/SND/2612/044', 'Please deliver before 10:00 through the back entrance.');
  mk('c2', [['D04', 10], ['D07', 6], ['B01', 8], ['C01', 8]], 'PO/HSM/2612/0912'); mk('c3', [['D01', 6], ['S04', 12], ['B02', 2]], ''); mk('c4', [['C03', 10], ['D01', 4], ['S02', 6]], '');
  mk('c5', [['C01', 20], ['D02', 30], ['P02', 6], ['S01', 24]], 'ARN/PO/26-1288'); mk('c6', [['B01', 6], ['B03', 2], ['D07', 2]], '');
  const shipped = ORDERS.find(o => o.cust === 'c4' && o.st === 'shipped');
  return { v: 1, orders: clone(ORDERS), invs: clone(INVOICES), rets: clone(RETURNS), custs, stock: Object.fromEntries(PRODUCTS.map(p => [p.id, { ...p.stock }])), carts,
    ent: { cust: 'c24', outlet: 0, date: '', po: 'PO/GLC/2612/771', notes: '', lines: [{ p: 'D01', q: 20 }, { p: 'B01', q: 6 }, { p: 'P01', q: 4 }], tried: 0 },
    chk: { no: shipped?.no || '', id: '0813 9921 4470', res: null }, lang: 'en', theme: '', role: 'cust', as: 'c1', seq: 400, iseq: 420 };
}
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
const okS = x => x && x.v === 1 && Array.isArray(x.orders) && x.orders.length && Array.isArray(x.invs) && Array.isArray(x.rets) && Array.isArray(x.custs) && x.custs.length && x.stock && typeof x.stock === 'object' && x.carts && x.ent && Array.isArray(x.ent.lines) && x.chk && x.orders.every(o => Array.isArray(o.lines) && Array.isArray(o.log));
if (!okS(S)) { const o = S || {}; S = fresh(); if (o.lang === 'id') S.lang = 'id'; if (typeof o.theme === 'string') S.theme = o.theme; }
if (!CU(S.as)) S.as = 'c1';
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
safe(); // render now; never wait on the host
try { window.claude?.hot?.snapshot?.(() => ({ carts: S.carts, ent: S.ent })); window.claude?.hot?.ready?.(x => { if (x?.carts && x?.ent?.lines) { S.carts = x.carts; S.ent = x.ent; safe(); } }); } catch (e) { }
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme); } catch (e) { }
}
