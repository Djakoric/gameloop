'use strict';
/* ================== CONFIG, UTILITÀ, LINGUA ================== */
const CFG = Object.assign({ API_URL: '', NOME: 'GAMELOOP', CONTATTO: '', HERO: false }, window.CONFIG || {});
const COMUNI = ['Padova', 'Abano Terme', 'Albignasego', 'Cadoneghe', 'Due Carrare', 'Limena', 'Maserà di Padova', 'Mestrino', 'Montegrotto Terme', 'Noventa Padovana', 'Ponte San Nicolò', 'Rubano', 'Saonara', 'Selvazzano Dentro', 'Teolo', 'Vigodarzere', 'Vigonza', 'Villafranca Padovana', 'Altro'];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const nDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5) + 1;
const hue = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const IC = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  lib: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', out: '<path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9"/>',
  meeple: '<path d="M12 3a3 3 0 0 0-2 5.2C7 9 5 10.5 4 13l3 .5L5 20h5l2-3 2 3h5l-2-6.5 3-.5c-1-2.5-3-4.2-6-4.8A3 3 0 0 0 12 3z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  loop: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', back: '<path d="M15 18l-6-6 6-6"/>', send: '<path d="M4 12l16-8-6 16-3-7z"/>'
};
const ulink = u => !u.id ? `<span class="muted">${t('user.deleted')}</span>` : `<button class="ulink" data-act="user" data-u="${esc(u.id)}">${esc(u.nome)}</button>`;
const avatarImg = a => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a || '') ? a : '';
const avInner = (nome, a) => avatarImg(a) ? `<img src="${avatarImg(a)}" alt="">` : esc(nome.charAt(0).toUpperCase());
const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

let LANG = (() => { try { const l = localStorage.getItem('ludoteca-lang'); if (l) return l; } catch (e) { } return (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'; })();
const t = (k, v = {}) => String((I18N[LANG][k] ?? I18N.it[k] ?? k)).replace(/\{(\w+)\}/g, (m, n) => v[n] ?? '');
const tn = (k, n) => t(k + (n === 1 ? '.1' : '.n'), { n });
const LOC = () => LANG === 'it' ? 'it-IT' : 'en-GB';
const fmtD = s => parseD(s).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' });
const fmtDT = q => { const [d, h] = q.split('T'); return parseD(d).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + h; };
const errText = e => { const [c, p] = String(e.message).split('|'); const k = 'err.' + c; return (I18N[LANG][k] || I18N.it[k]) ? t(k, { p }) : e.message; };

function toast(msg, err) {
  const el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = msg;
  $('#toasts').append(el); setTimeout(() => el.remove(), 4200);
}
const fail = e => toast(errText(e), true);

/* ================== STATO + API ================== */
const S = { token: null, user: null, games: [], cfg: { maxGiorni: 14, maxAttive: 3, bgg: false }, view: 'home', tab: 'ludoteca', q: '', evScope: 'all', evCity: '',
  lib: [], loans: null, events: [], inbox: { conversazioni: [], nonLetti: 0 }, pending: 0, chat: null, chatCtl: null, auth: { mode: 'login' }, cat: '', loading: true };
try { S.token = localStorage.getItem('ludoteca-token'); } catch (e) { }
const isDemo = !CFG.API_URL;
if (isDemo) LudCrypto.setIterations(20000);   // solo demo: più veloce

async function api(action, data = {}) {
  const body = Object.assign({ action, token: S.token }, data);
  let j;
  if (isDemo) {
    try { return await DemoBackend.call(body); } catch (e) { throw mkErr(e.message); }
  }
  const res = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  j = await res.json();
  if (!j.ok) throw mkErr(j.error);
  return j.data;
}
function mkErr(code) {
  if (code === 'session_expired' && S.user) { setSession(null, null); render(); }
  return new Error(code);
}
function setSession(token, user) {
  S.token = token; S.user = user; if (!token) cacheClear();
  try { token ? localStorage.setItem('ludoteca-token', token) : localStorage.removeItem('ludoteca-token'); } catch (e) { }
}
async function loadCatalog() { const r = await api('catalogo'); S.games = r.giochi; S.circolo = r.prestiti; S.cfg = r.config; cacheSave(); }
/** Aggiorna il catalogo senza far aspettare l'utente; se è in home la ridisegna. */
function refreshCatalog() { loadCatalog().then(() => { if (S.view === 'home' && !S.q && !$('#dlg').open && document.activeElement !== $('#hq')) render(); }).catch(() => { }); }

/* Copia locale di catalogo e tavoli (visibili a tutti gli iscritti): la home appare subito, poi si aggiorna. Niente chat né chiavi. */
const CACHE_KEY = 'gameloop-cache-v1';
function cacheSave() { try { if (!S.user) return; const u = Object.assign({}, S.user); delete u.chiavePw; localStorage.setItem(CACHE_KEY, JSON.stringify({ t: S.token, u, giochi: S.games, circolo: S.circolo, cfg: S.cfg, eventi: S.events })); } catch (e) { } }
function cacheLoad() { try { const c = JSON.parse(localStorage.getItem(CACHE_KEY)); return c && c.t && c.t === S.token ? c : null; } catch (e) { return null; } }
function cacheClear() { try { localStorage.removeItem(CACHE_KEY); } catch (e) { } }
async function bootData() { applyBoot(await api('bootstrap')); cacheSave(); }
function applyBoot(r) { S.user = r.utente; S.games = r.giochi; S.circolo = r.prestiti; S.cfg = r.config; S.events = r.eventi; S.inbox = r.inbox; S.pending = r.pending; S.revTodo = r.revTodo; }


/* ================== COMUNI (area: Padova e dintorni) ================== */
const comuneName = c => c === 'Altro' ? t('area.other') : c;
function comuneSelect(name, value, all) {
  const list = COMUNI.slice(); if (value && !list.includes(value)) list.unshift(value);
  return `<select name="${name}" id="${name}">${all ? `<option value="">${t('ev.area.all')}</option>` : ''}${list.map(c => `<option value="${esc(c)}" ${c === (value || (all ? '' : 'Padova')) ? 'selected' : ''}>${esc(comuneName(c))}</option>`).join('')}</select>`;
}
const catName = c => (LANG === 'it' && I18N.it['cat.' + c]) || c;

/* ================== CHIAVI (cifratura end-to-end) ================== */
const K = { priv: null, dm: {}, ev: {}, meta: {}, sent: {}, busy: false };
const IDB = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => { try { const r = indexedDB.open('ludoteca-keys', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const x = db.transaction('k', mode), q = fn(x.objectStore('k')); x.oncomplete = () => res(q && q.result); x.onerror = () => rej(x.error); }); };
  return { get: k => tx('readonly', o => o.get(k)).catch(() => null), set: (k, v) => tx('readwrite', o => o.put(v, k)).catch(() => { }), del: k => tx('readwrite', o => o.delete(k)).catch(() => { }) };
})();
function resetKeyCaches() { K.dm = {}; K.ev = {}; K.meta = {}; K.sent = {}; }
async function setPriv(pkcs8) { K.priv = await LudCrypto.importPriv(pkcs8); resetKeyCaches(); await IDB.set('priv:' + S.user.id, K.priv); }
async function unlockWith(password) {
  const { wrapKey } = await LudCrypto.fromPassword(password, S.user.email); let raw;
  try { raw = await LudCrypto.unwrapPriv(S.user.chiavePw, wrapKey); } catch (e) { throw new Error('bad_credentials'); }
  await setPriv(raw);
}
async function restoreKey() { const k = await IDB.get('priv:' + S.user.id); if (k) { K.priv = k; resetKeyCaches(); return true; } return false; }
function clearKeys() { if (S.user) IDB.del('priv:' + S.user.id); K.priv = null; resetKeyCaches(); }
const dmKeyFor = async pub => !pub || !K.priv ? null : (K.dm[pub] || (K.dm[pub] = await LudCrypto.shared(K.priv, pub)));
async function evKeyFor(id, ch) {
  if (K.ev[id]) return K.ev[id]; if (!ch || !K.priv) return null;
  try { return (K.ev[id] = await LudCrypto.unwrapEventKey(ch.chiave, K.priv, ch.daPubkey)); } catch (e) { return null; }
}
async function metaFor(canale) {
  if (K.meta[canale]) return K.meta[canale];
  const m = (await api('chatGet', { canale, dopo: 999999999 })).meta;
  if (canale.startsWith('dm:') || m.chiave) K.meta[canale] = m; return m;
}
async function encryptFor(canale, text) {
  const m = await metaFor(canale), key = canale.startsWith('dm:') ? await dmKeyFor(m.altro.pubkey) : await evKeyFor(canale.slice(3), m.chiave);
  if (!key) throw new Error('no_key'); return LudCrypto.encText(key, text);
}
async function serveKeys() {   // consegna la chiave dei tavoli ai nuovi iscritti (cifrata per ciascuno)
  if (K.busy || !K.priv || !S.inbox.chiaviMancanti) return; K.busy = true;
  try {
    for (const x of S.inbox.chiaviMancanti) {
      const need = x.utenti.filter(u => u.pubkey && !K.sent[x.evento + '|' + u.id]); if (!need.length) continue;
      const ek = await evKeyFor(x.evento, { chiave: x.chiave, daPubkey: x.daPubkey }); if (!ek) continue;
      const chiavi = []; for (const u of need) chiavi.push({ utenteId: u.id, chiave: await LudCrypto.wrapEventKey(ek, K.priv, u.pubkey) });
      await api('eventKeys', { evento: x.evento, chiavi }); need.forEach(u => { K.sent[x.evento + '|' + u.id] = 1; });
    }
  } catch (e) { } finally { K.busy = false; }
}

/* ================== MAPPE (Google Maps, senza chiave) ================== */
const mapQ = e => encodeURIComponent([e.indirizzo, e.citta && e.citta !== 'Altro' ? e.citta : '', 'Italia'].filter(Boolean).join(', '));
const mapEmbed = q => `https://maps.google.com/maps?q=${q}&z=16&output=embed`;
const mapOpen = q => `https://www.google.com/maps/search/?api=1&query=${q}`;
const mapDir = q => `https://www.google.com/maps/dir/?api=1&destination=${q}`;

/* ================== COMPONENTI ================== */
const others = g => g.copie.filter(c => !c.mia);
const copyFree = c => { const d = today(); return !c.occupato.some(o => (o.stato === 'confermata' || o.stato === 'ritirata') && o.dal <= d && d <= o.al); };
const mineOf = g => g.copie.some(c => c.mia);
const freeOthers = g => others(g).some(copyFree);
const freeNow = g => g.copie.some(copyFree);
function coverUrl(c, w) {
  if (!c) return '';
  if (c.startsWith('drive:')) return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(c.slice(6)) + '&sz=w' + (w || 400);
  return /^(https?:\/\/|data:image\/)/.test(c) ? c : '';
}
function cover(g, cls = '', w) {
  const src = coverUrl(g.copertina, w), gm = g.id ? ` data-game="${esc(g.id)}" role="button" tabindex="0" aria-label="${esc(g.titolo)}"` : '', k = g.id ? ' clk' : '';
  if (src) return `<div class="cover img${k} ${cls}" style="--bg:url(&quot;${esc(src)}&quot;)"${gm}><img loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(g.titolo)}"></div>`;
  return `<div class="cover ph${k} ${cls}" style="--h:${hue(g.titolo)}"${gm}><span>${esc(g.titolo)}</span></div>`;
}
const players = g => !g.giocatoriMin && !g.giocatoriMax ? '' : (g.giocatoriMin === g.giocatoriMax || !g.giocatoriMax ? g.giocatoriMin : `${g.giocatoriMin || 1}–${g.giocatoriMax}`) + ' ' + t('players');
const facts = g => [players(g), g.durata && `${g.durata} min`, g.eta && `${g.eta}+`, g.anno].filter(Boolean);
function tile(g) {
  const o = others(g), free = freeOthers(g), mine = mineOf(g);
  const sub = !o.length ? `<span class="dot mine"></span>${t('avail.mine')}` : `<span class="dot ${free ? '' : 'busy'}"></span>${free ? t('avail.now') : t('avail.busy')}${o.length > 1 ? ' · ' + o.length + ' ' + t('copies') : ''}`;
  return `<button class="tile" data-act="game" data-id="${esc(g.id)}">${cover(g)}${mine ? `<span class="tag">${t('tag.mine')}</span>` : ''}
    <div class="nm">${esc(g.titolo)}</div>
    <div class="sub">${sub}</div></button>`;
}
const rail = (title, items, render) => !items.length ? '' :
  `<section class="rowx"><h2>${esc(title)}</h2><button class="arrow l" data-act="scroll" data-d="-1" aria-label="←">‹</button>
   <div class="rail">${items.map(render).join('')}</div><button class="arrow r" data-act="scroll" data-d="1" aria-label="→">›</button></section>`;
function evcard(e) {
  const full = e.partecipanti.length >= e.posti, dots = [];
  for (let i = 0; i < Math.min(e.posti, 8); i++) { const p = e.partecipanti[i]; dots.push(p ? `<i title="${esc(p.nome)}" style="background:hsl(${hue(p.nome)} 40% 32%)">${esc(p.nome.charAt(0).toUpperCase())}</i>` : '<i class="free">+</i>'); }
  const acts = e.io
    ? `<button class="btn sm primary" data-act="evchat" data-id="${esc(e.id)}">${ico('chat')} ${t('ev.chat')}</button>` + (e.mio ? `<button class="btn sm" data-act="evedit" data-id="${esc(e.id)}">${ico('gear')} ${t('ev.edit')}</button><button class="btn sm danger" data-act="evcancel" data-id="${esc(e.id)}">${t('ev.cancel')}</button>` : `<button class="btn sm" data-act="evleave" data-id="${esc(e.id)}">${t('ev.leave')}</button>`)
    : `<button class="btn sm primary" data-act="evjoin" data-id="${esc(e.id)}" ${full ? 'disabled' : ''}>${full ? t('ev.full') : t('ev.join')}</button>`;
  return `<div class="evcard"><div class="evhead" style="--h:${hue(e.titoloGioco)}">${cover(e.gioco || { titolo: e.titoloGioco, copertina: '' })}
    <div><div class="evdate">${esc(fmtDT(e.quando))}</div><h3>${esc(e.titolo)}</h3><div class="muted${e.gioco ? ' clk' : ''}" style="font-size:12px" ${e.gioco ? `data-game="${esc(e.gioco.id)}"` : ''}>${esc(e.titoloGioco)}</div></div></div>
    <div class="evbody"><div class="line">${ico('pin')}<span><b>${esc(e.luogo)}</b><br><small class="muted">${esc(e.indirizzo || '')}${e.citta ? ', ' + esc(comuneName(e.citta)) : ''}</small></span></div>
    ${e.indirizzo ? `<div class="chips mapbtns"><button class="btn sm" data-act="evmap" data-id="${esc(e.id)}">${ico('pin')} ${t('ev.map')}</button><a class="btn sm" target="_blank" rel="noopener" href="${mapDir(mapQ(e))}">${t('ev.dir')}</a></div>` : ''}
    <div class="line">${ico('user')}${t('ev.by', { name: ulink(e.organizzatore) })}</div>
    ${e.descrizione ? `<div>${esc(e.descrizione)}</div>` : ''}
    <div class="seats"><div class="dots">${dots.join('')}</div><span class="muted">${e.partecipanti.length}/${e.posti}</span></div>
    <div class="chips" style="margin-top:6px">${acts}</div></div></div>`;
}

/* ================== NAV ================== */
const NAV = [['home', 'home', 'nav.home'], ['events', 'cal', 'nav.events'], ['messages', 'chat', 'nav.messages'], ['mine', 'lib', 'nav.mine']];
function renderNav() {
  const logged = !!S.user;
  $('#links').innerHTML = logged ? NAV.map(([v, , k]) => `<button data-act="nav" data-v="${v}" ${S.view === v && !S.q ? 'aria-current="page"' : ''}>${t(k)}${badgeFor(v)}</button>`).join('') : '';
  $('#bottom').innerHTML = logged ? NAV.map(([v, i, k]) => `<button data-act="nav" data-v="${v}" ${S.view === v && !S.q ? 'aria-current="page"' : ''}>${ico(i)}<span>${t(k)}</span>${badgeFor(v)}</button>`).join('') : '';
  $('#search').classList.toggle('hide', !logged);
  const av = $('#avatar'); av.classList.toggle('hide', !logged);
  if (logged) { av.innerHTML = avInner(S.user.nome, S.user.avatar); av.setAttribute('aria-label', t('nav.account')); }
  $$('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === LANG));
  $('#q').placeholder = t('search.ph');
  $('#brandBtn').innerHTML = ico('loop') + '<span>' + esc(CFG.NOME) + '</span>';
  $('#demo').classList.toggle('hide', !isDemo);
  $('#demo').textContent = t('demo.banner');
  $('#foot').innerHTML = `<span>${t('nonprofit.short')} · ${t('area.note')} · <button class="linkbtn" data-act="legal">${t('legal.link')}</button></span><span>${t('credit')} <a href="https://boardgamegeek.com" target="_blank" rel="noopener">${t('credit.bgg')}</a></span>`;
}
function badgeFor(v) {
  const n = v === 'messages' ? S.inbox.nonLetti : v === 'mine' ? S.pending + (S.revTodo || 0) : 0;
  return n ? `<span class="badge">${n > 9 ? '9+' : n}</span>` : '';
}
function renderMenu() {
  const m = $('#menu');
  m.innerHTML = `<div class="who"><b>${esc(S.user.nome)}</b>${esc(S.user.email)}</div>
    <button data-act="user" data-u="${esc(S.user.id)}">${ico('user')} ${t('menu.myprofile')}</button>
    <button data-act="nav" data-v="settings">${ico('gear')} ${t('menu.settings')}</button>
    <button data-act="nav" data-v="mine">${ico('lib')} ${t('nav.mine')}</button>
    <button data-act="logout">${ico('out')} ${t('menu.logout')}</button>`;
}

/* ================== RENDER PRINCIPALE ================== */
function unmountChat() { if (S.chatCtl) { S.chatCtl.destroy(); S.chatCtl = null; } }
function goUser(id) { unmountChat(); S.uid = id; S.view = 'user'; S.q = ''; $('#q').value = ''; $('#menu').classList.add('hide'); const dlg = $('#dlg'); if (dlg.open) dlg.close(); render(); window.scrollTo({ top: 0 }); }
function go(v) { unmountChat(); S.view = v; S.q = ''; $('#q').value = ''; $('#search').classList.remove('open'); $('#menu').classList.add('hide'); render(); window.scrollTo({ top: 0 }); }
function render() {
  unmountChat(); renderNav();
  const m = $('#main');
  if (!S.user) return viewLanding(m);
  if (S.q.trim()) return viewSearch(m);
  ({ home: viewHome, events: viewEvents, messages: viewMessages, mine: viewMine, user: viewUser, settings: viewSettings }[S.view] || viewHome)(m);
}

/* ---------- landing / accesso ---------- */
const demoCodeNow = () => { if (!isDemo) return ''; const m = DemoBackend.lastMail(); return m ? ((m.b.match(/\b\d{6}\b/) || [])[0] || '') : ''; };
function viewLanding(m) {
  const A = S.auth, md = A.mode;
  const left = `<div><span class="kicker">${esc(CFG.NOME)}</span><h1>${t('land.title')}</h1><p class="lead">${t('land.lead')}</p>
      <div class="feat">${['land.f1', 'land.f2', 'land.f3', 'land.f4', 'land.f5'].map(k => `<span>${t(k)}</span>`).join('')}</div><p class="hint" style="margin-top:18px">${ico('pin')} ${t('area.note')}</p></div>`;
  const back = `<button type="button" class="btn sm" data-act="authgo" data-m="login">${t('auth.back.login')}</button>`;
  let card = '';
  if (md === 'login' || md === 'register') {
    const reg = md === 'register';
    card = `<div class="tabs" role="tablist"><button role="tab" data-act="authgo" data-m="login" aria-selected="${!reg}">${t('auth.login')}</button><button role="tab" data-act="authgo" data-m="register" aria-selected="${reg}">${t('auth.register')}</button></div>
      <form id="af">
        ${reg ? `<div class="field"><label for="nm">${t('f.name')}</label><input id="nm" required autocomplete="name"></div>` : ''}
        <div class="field"><label for="em">Email</label><input id="em" type="email" required autocomplete="email" value="${esc(A.email || '')}"></div>
        ${reg ? `<div class="field"><label for="citta">${t('f.comune')}</label>${comuneSelect('citta', 'Padova')}</div>` : ''}
        <div class="field"><label for="pw">${t('auth.pw')}</label><input id="pw" type="password" required minlength="${reg ? 8 : 1}" autocomplete="${reg ? 'new-password' : 'current-password'}" ${reg ? `placeholder="${t('f.pw.ph')}"` : ''}></div>
        ${reg ? `<p class="hint">${t('auth.pw.note')}</p><label class="switch" style="margin-bottom:14px;align-items:flex-start"><input type="checkbox" id="tos" required style="margin-top:3px"><span>${t('tos.label')} <button type="button" class="linkbtn" data-act="legal">${t('tos.link')}</button></span></label>` : ''}
        <button class="btn primary" style="width:100%" id="ab">${reg ? t('auth.create') : t('auth.enter')}</button></form>
      ${reg ? '' : `<p style="margin-top:12px"><button class="linkbtn" data-act="authgo" data-m="forgot">${t('auth.forgot')}</button></p>`}
      ${isDemo ? `<p class="hint" style="margin-top:14px">${t('demo.try')}</p><div class="chips">${[['Giulia', 'giulia'], ['Marco', 'marco'], ['Sofia', 'sofia']].map(([n, e]) => `<button class="btn sm" data-act="demologin" data-e="${e}@demo.it">${n}</button>`).join('')}</div>` : ''}`;
  } else if (md === 'recovery') {
    card = `<h2 style="margin-bottom:8px">${t('rec.title')}</h2><p class="hint" style="min-height:0">${t('rec.lead')}</p><div class="reccode" id="rc">${esc(A.rec)}</div>
      <div class="chips" style="margin-bottom:14px"><button class="btn sm" data-act="reccopy">${t('rec.copy')}</button><button class="btn sm" data-act="recdl">${t('rec.download')}</button></div>
      <label class="switch" style="margin-bottom:14px"><input type="checkbox" id="rack">${t('rec.ack')}</label><br><button class="btn primary" id="rgo" data-act="recgo" disabled>${t('rec.go')}</button>`;
  } else if (md === 'verify') {
    card = `<h2 style="margin-bottom:8px">${t('verify.title')}</h2><p class="hint" style="min-height:0">${t('verify.lead', { email: esc(A.email) })}</p>
      ${A.demoCode ? `<p class="hint">${t('demo.code')} <b class="reccode" style="display:inline;padding:2px 8px;font-size:15px">${esc(A.demoCode)}</b></p>` : ''}
      <form id="af"><div class="field"><label for="cd">${t('verify.code')}</label><input id="cd" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></div><button class="btn primary" style="width:100%" id="ab">${t('verify.btn')}</button></form>
      <div class="chips" style="margin-top:12px"><button class="btn sm" data-act="resend">${t('verify.resend')}</button><button class="btn sm" data-act="authgo" data-m="register">${t('verify.other')}</button></div>`;
  } else if (md === 'forgot') {
    card = `<h2 style="margin-bottom:8px">${t('reset.title')}</h2><p class="hint" style="min-height:0">${t('reset.lead')}</p>
      <form id="af"><div class="field"><label for="em">Email</label><input id="em" type="email" required autocomplete="email" value="${esc(A.email || '')}"></div><button class="btn primary" style="width:100%" id="ab">${t('reset.send')}</button></form><p style="margin-top:12px">${back}</p>`;
  } else if (md === 'reset') {
    card = `<h2 style="margin-bottom:8px">${t('reset.title')}</h2><p class="hint" style="min-height:0">${t('reset.sent')} ${t('reset.lead2')}</p>
      ${A.demoCode ? `<p class="hint">${t('demo.code')} <b class="reccode" style="display:inline;padding:2px 8px;font-size:15px">${esc(A.demoCode)}</b></p>` : ''}
      <form id="af"><div class="field"><label for="cd">${t('verify.code')}</label><input id="cd" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></div>
      <div class="field"><label for="pw">${t('reset.newpw')}</label><input id="pw" type="password" required minlength="8" autocomplete="new-password" placeholder="${t('f.pw.ph')}"></div>
      <div class="field"><label for="rcin">${t('reset.rec')}</label><input id="rcin" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off"></div><p class="hint">${t('reset.rec.hint')}</p>
      <button class="btn primary" style="width:100%" id="ab">${t('reset.btn')}</button></form><p style="margin-top:12px">${back}</p>`;
  }
  m.innerHTML = `<section class="landing">${left}<div class="authcard">${card}</div></section>`;
  const f = $('#af'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const b = $('#ab'), label = b.textContent; b.disabled = true; b.textContent = '…';
    try { await ({ login: doLogin, register: doRegister, verify: doVerify, forgot: doForgot, reset: doReset })[md](); }
    catch (err) { fail(err); }
    finally { const x = $('#ab'); if (x) { x.disabled = false; x.textContent = label; } }
  };
}
const val = id => ($('#' + id) || {}).value || '';
async function enterApp(r) {
  setSession(r.token, r.utente); S.view = 'home'; S.auth = { mode: 'login' };
  toast(t('auth.back', { name: r.utente.nome }));
  await bootData(); render(); startPolling();
}
async function doLogin(emailArg, pwArg) {
  const email = (emailArg || val('em')).trim().toLowerCase(), pw = pwArg || val('pw');
  const { auth } = await LudCrypto.fromPassword(pw, email); let r;
  try { r = await api('login', { email, auth }); }
  catch (e) {
    if (e.message !== 'email_not_verified') throw e;
    try { await api('resendCode', { email }); } catch (x) { }
    S.auth = { mode: 'verify', email, password: pw, demoCode: demoCodeNow() }; return render();
  }
  setSession(r.token, r.utente);
  try { await unlockWith(pw); } catch (e) { }
  await enterApp(r);
}
async function doRegister() {
  const nome = val('nm'), email = val('em').trim().toLowerCase(), pw = val('pw');
  if (pw.length < 8) throw new Error('pw_short');
  if (!($('#tos') || {}).checked) throw new Error('tos');
  const { auth, wrapKey } = await LudCrypto.fromPassword(pw, email), id = await LudCrypto.newIdentity(), rec = LudCrypto.newRecoveryCode();
  const chiavePw = await LudCrypto.wrapPriv(id.pkcs8, wrapKey), chiaveRec = await LudCrypto.wrapPriv(id.pkcs8, await LudCrypto.recoveryKey(rec));
  await api('register', { nome, email, citta: val('citta'), auth, pubkey: id.pub, chiavePw, chiaveRec });
  S.auth = { mode: 'recovery', next: 'verify', rec, email, password: pw, demoCode: demoCodeNow() }; render();
}
async function doVerify() {
  const A = S.auth, r = await api('verifyEmail', { email: A.email, codice: val('cd').trim() });
  setSession(r.token, r.utente);
  try { await unlockWith(A.password); } catch (e) { }
  toast(t('auth.welcome', { name: r.utente.nome })); S.view = 'home'; S.auth = { mode: 'login' };
  await bootData(); render(); startPolling();
}
async function doForgot() {
  const email = val('em').trim().toLowerCase(); await api('requestReset', { email });
  S.auth = { mode: 'reset', email, demoCode: demoCodeNow() }; render();
}
async function doReset() {
  const email = S.auth.email, codice = val('cd').trim(), pw = val('pw'), recIn = val('rcin').trim();
  if (pw.length < 8) throw new Error('pw_short');
  const info = await api('resetStart', { email, codice }), { auth, wrapKey } = await LudCrypto.fromPassword(pw, email);
  if (recIn) {
    let raw; try { raw = await LudCrypto.unwrapPriv(info.chiaveRec, await LudCrypto.recoveryKey(recIn)); } catch (e) { throw new Error('recovery_bad'); }
    await api('resetFinish', { email, codice, auth, chiavePw: await LudCrypto.wrapPriv(raw, wrapKey) });
    S.auth = { mode: 'login', email }; toast(t('reset.done'));
  } else {
    if (!confirm(t('reset.warn'))) return;
    const id = await LudCrypto.newIdentity(), rec = LudCrypto.newRecoveryCode();
    await api('resetFinish', { email, codice, auth, chiavePw: await LudCrypto.wrapPriv(id.pkcs8, wrapKey), pubkey: id.pub, chiaveRec: await LudCrypto.wrapPriv(id.pkcs8, await LudCrypto.recoveryKey(rec)) });
    S.auth = { mode: 'recovery', next: 'login', rec, email }; toast(t('reset.done'));
  }
  render();
}
function openUnlock() {
  if (!S.user || K.priv) return; const dlg = $('#dlg'); dlg.className = 'narrow';
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:6px">${t('unlock.title')}</h2><p class="lead" style="margin-bottom:16px">${t('unlock.lead')}</p>
    <form id="uf"><div class="field"><label>${t('auth.pw')}</label><input id="upw" type="password" required autocomplete="current-password"></div><button class="btn primary">${t('unlock.btn')}</button></form></div>`;
  dlg.showModal();
  $('#uf').onsubmit = async e => { e.preventDefault(); try { await unlockWith($('#upw').value); dlg.close(); await refreshBadges(); render(); } catch (err) { fail(err); } };
}

/* ---------- home: solo tre righe ---------- */
function catSection() {
  const cat = S.games, counts = {};
  cat.forEach(g => g.categorie.forEach(c => { counts[c] = (counts[c] || 0) + 1; }));
  const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b)).slice(0, 30);
  const res = S.cat ? cat.filter(g => g.categorie.includes(S.cat)).sort((a, b) => freeNow(b) - freeNow(a) || a.titolo.localeCompare(b.titolo)) : [];
  return `<section class="rowx" id="catsec"><h2>${t('row.cat')}</h2><div class="chips catchips">${names.map(c => `<button class="chip pickc" data-act="cat" data-c="${esc(c)}" aria-pressed="${S.cat === c}">${esc(catName(c))}</button>`).join('')}</div>
    <div class="catres">${S.cat ? `<p class="sect" style="margin:6px 0 12px;font-size:15px">${t('cat.in', { c: esc(catName(S.cat)) })} · ${tn('n.games', res.length)}</p><div class="grid">${res.map(tile).join('')}</div>` : `<p class="hint">${t('cat.pick')}</p>`}</div></section>`;
}
function viewHome(m) {
  const cat = S.games;
  if (!cat.length && !S.events.length) {
    m.innerHTML = `<div class="pad"><div class="empty"><h2>${t('home.empty.t')}</h2><p>${t('home.empty.d')}</p><button class="btn primary" data-act="nav" data-v="mine">${t('home.empty.cta')}</button></div></div>`; return;
  }
  let hero = '';
  if (CFG.HERO) {
    const withCover = cat.filter(g => coverUrl(g.copertina)), pool = (withCover.length ? withCover : cat).slice().sort((a, b) => (b.voto || 0) - (a.voto || 0)).slice(0, 5);
    if (pool.length) hero = billboard(pool[Math.floor(Date.now() / 864e5) % pool.length]);
  }
  const now = cat.filter(freeNow);
  const rNow = rail(t('row.now'), now, tile) || `<section class="rowx"><h2>${t('row.now')}</h2><p class="hint" style="padding:0 4%">${t('row.now.none')}</p></section>`;
  const rEv = rail(t('row.events'), S.events.slice(0, 10), evcard) || `<section class="rowx"><h2>${t('row.events')}</h2><p class="hint" style="padding:0 4%">${t('row.events.none')}</p><p style="padding:0 4%"><button class="btn sm primary" data-act="evnew">${ico('plus')} ${t('row.events.cta')}</button></p></section>`;
  const dd = CFG.DESCRIZIONE, desc = (dd && typeof dd === 'object' ? dd[LANG] || dd.it : dd) || t('home.head.default');
  const hs = `<div class="homesearch"><div class="hsbox">${ico('search')}<input id="hq" type="search" placeholder="${t('hs.ph')}" aria-label="${t('hs.label')}" autocomplete="off" enterkeyhint="search"><div id="hres" class="hres hide"></div></div></div>`;
  m.innerHTML = `<section class="homehead"><h1>${esc(CFG.NOME)}</h1><p>${esc(desc)}</p></section>` + hs + hero + `<div class="rows top2">${rNow}${catSection()}${rEv}</div>` + circoloBox();
  bindHomeSearch();
}
function circoloRow(p) {
  const st = p.stato === 'restituita' ? ['none', t('st.restituita')] : p.tardivo ? ['busy', t('st.late')] : p.stato === 'ritirata' ? ['busy', t('st.ritirata')] : ['ok', t('st.confermata')];
  const when = `${fmtD(p.dal)} → ${fmtD(p.al)}`;
  return `<div class="crow${p.mio ? ' mio' : ''}">${cover(p.gioco)}<div class="cinfo"><b class="${p.gioco.id ? 'clk' : ''}" ${p.gioco.id ? `data-game="${esc(p.gioco.id)}"` : ''}>${esc(p.gioco.titolo)}</b>
    <small class="muted">${ulink(p.prestatore)} → ${ulink(p.richiedente)}${p.mio ? ` · <span class="mee-you">${t('cir.you')}</span>` : ''}</small><small class="muted">${when}</small></div><span class="chip ${st[0]}">${esc(st[1])}</span></div>`;
}
function circoloBox() {
  const c = S.circolo || { inCorso: [], conclusi: [] };
  return `<section class="circolo" aria-labelledby="cirh"><div class="chead"><h2 id="cirh">${t('cir.title')}</h2><p class="muted">${t('cir.sub')}</p></div><div class="ccols">
    <div><div class="sect">${t('cir.now')} · ${c.inCorso.length}</div>${c.inCorso.length ? c.inCorso.map(circoloRow).join('') : `<p class="hint" style="min-height:0">${t('cir.none')}</p>`}</div>
    <div><div class="sect">${t('cir.done')} · ${c.conclusi.length}</div>${c.conclusi.length ? c.conclusi.map(circoloRow).join('') : `<p class="hint" style="min-height:0">${t('cir.none2')}</p>`}</div></div></section>`;
}
const hit = g => { const [c, l] = gameStatus(g.copie); return `<button type="button" class="hit" data-game="${esc(g.id)}">${cover(Object.assign({}, g, { id: '' }))}<span class="hi"><b>${esc(g.titolo)}</b><small class="muted">${esc([g.anno, players(g)].filter(Boolean).join(' · '))}</small></span><span class="chip ${c}">${esc(l)}</span></button>`; };
function bindHomeSearch() {
  const hq = $('#hq'), hres = $('#hres'); if (!hq) return;
  const run = () => {
    const q = norm(hq.value); if (!q) { hres.classList.add('hide'); hres.innerHTML = ''; return; }
    const res = S.games.map(g => ({ g, n: norm(g.titolo) })).filter(x => x.n.includes(q)).sort((a, b) => (b.n.startsWith(q) - a.n.startsWith(q)) || a.n.localeCompare(b.n)).slice(0, 8).map(x => x.g);
    hres.innerHTML = res.length ? res.map(hit).join('') : `<p class="hint" style="padding:12px 14px;min-height:0;margin:0">${t('hs.none')}</p>`;
    hres.classList.remove('hide');
  };
  hq.oninput = run; hq.onfocus = run;
  hq.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); const f = $('.hit', hres); if (f) { hres.classList.add('hide'); openGame(f.dataset.game); } }
    if (e.key === 'Escape') { hq.value = ''; run(); hq.blur(); }
  };
}
function billboard(g) {
  const src = coverUrl(g.copertina), free = freeNow(g);
  const bg = src ? `background-image:url('${esc(src)}')` : `background:linear-gradient(135deg,hsl(${hue(g.titolo)} 45% 30%),hsl(${hue(g.titolo) + 50} 40% 12%))`;
  return `<section class="billboard"><div class="bg" style="${bg}"></div><div class="art">${cover(g)}</div>
    <div class="txt"><span class="kicker">${t('hero.kicker')}</span><h1>${esc(g.titolo)}</h1>
    <div class="chips" style="margin-bottom:12px">${facts(g).map(x => `<span class="chip">${esc(x)}</span>`).join('')}<span class="chip ${free ? 'ok' : 'busy'}">${free ? t('avail.now') : t('avail.busy')}</span></div>
    <div class="cta"><button class="btn light" data-act="game" data-id="${esc(g.id)}">${t('hero.borrow')}</button>
    <button class="btn" data-act="game" data-id="${esc(g.id)}">${t('hero.details')}</button></div></div></section>`;
}

/* ---------- ricerca ---------- */
function viewSearch(m) {
  const q = norm(S.q), res = S.games.filter(g => norm(g.titolo).includes(q) || g.categorie.some(c => norm(c).includes(q) || norm(catName(c)).includes(q)) || others(g).some(c => norm(c.proprietario.nome + ' ' + c.proprietario.citta).includes(q)));
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('search.results', { q: esc(S.q) })}</h1><p class="lead">${tn('n.games', res.length)}</p>
    <div class="grid">${res.map(tile).join('') || `<div class="empty">${t('search.none')}</div>`}</div></div>`;
}

/* ---------- scheda gioco (si apre da ovunque: copertina o titolo) e richiesta di prestito ---------- */
const INFO = {};
const bggLink = g => g.bggId ? `https://boardgamegeek.com/boardgame/${encodeURIComponent(g.bggId)}` : '';
function gameStatus(copie) {
  const oth = copie.filter(c => !c.mia);
  if (oth.length) return oth.some(copyFree) ? ['ok', t('avail.now')] : ['busy', t('avail.busy')];
  return copie.some(c => c.mia) ? ['mine', t('avail.mine')] : ['none', t('game.nobody')];
}
function gameHTML(g, copie, info) {
  const d = today(), oth = copie.filter(c => !c.mia), mine = copie.filter(c => c.mia), [sc, st] = gameStatus(copie);
  const desc = info ? (info.gioco.descrizione ? esc(info.gioco.descrizione) : t('game.nodesc')) : t('game.loading');
  const rate = g.voto ? `<div class="rate"><span class="star">★</span><b>${Number(g.voto).toFixed(1)}</b><span class="muted">/10 · ${t('game.rating')}</span></div>` : (g.bggId ? `<div class="rate muted">${t('game.rating.none')}</div>` : '');
  const row = c => {
    const busy = c.occupato.slice().sort((a, b) => (a.dal < b.dal ? -1 : 1)), free = copyFree(c);
    return `<div class="owner"><div class="top"><div class="grow"><b>${c.mia ? esc(S.user.nome) + ' · ' + t('avail.mine') : ulink(c.proprietario)}</b>
      <div class="muted" style="font-size:13px">${c.proprietario.citta ? esc(c.proprietario.citta) : ''}${c.note ? ' · ' + esc(c.note) : ''}</div></div>
      <span class="chip ${free ? 'ok' : 'busy'}">${free ? t('avail.now') : t('avail.busy')}</span>
      ${c.mia ? '' : `<button class="btn sm" data-act="dm" data-u="${esc(c.proprietario.id)}">${ico('chat')} ${t('game.write')}</button>
      <button class="btn sm primary" data-act="reqopen" data-id="${esc(c.id)}">${t('game.request')}</button>`}</div>
      ${busy.length ? `<div class="chips" style="margin-top:8px">${busy.map(o => `<span class="chip busy">${fmtD(o.dal)} → ${fmtD(o.al)}</span>`).join('')}</div>` : ''}
      ${c.mia ? `<p class="hint" style="margin:6px 0 0;min-height:0">${t('game.ownercopy')}</p>` : `<form class="hide" data-copy="${esc(c.id)}"><div class="row2"><div class="field"><label>${t('loan.from')}</label><input type="date" name="dal" min="${d}" required></div>
        <div class="field"><label>${t('loan.to')}</label><input type="date" name="al" min="${d}" required></div></div>
        <div class="field"><label>${t('loan.note')}</label><input name="nt" maxlength="300" placeholder="${t('loan.note.ph')}"></div>
        <div class="hint" data-sum>${t('loan.max', { n: S.cfg.maxGiorni })}</div><button class="btn primary" disabled>${t('loan.send')}</button></form>`}</div>`;
  };
  return `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><div class="gd"><div>${cover(Object.assign({}, g, { id: '' }), '', 800)}
    ${bggLink(g) ? `<a class="bgglink" target="_blank" rel="noopener" href="${esc(bggLink(g))}">${t('game.bgg')} ↗</a>` : ''}</div><div>
    <h2>${esc(g.titolo)}</h2>${rate}<div class="facts">${facts(g).map(x => `<span>${esc(x)}</span>`).join('')}</div>
    ${g.categorie.length ? `<div class="chips" style="margin-bottom:12px">${g.categorie.map(c => `<span class="chip">${esc(catName(c))}</span>`).join('')}</div>` : ''}
    <p class="desc" id="gdesc">${desc}</p><p class="hint" id="gnote" style="margin:-8px 0 12px;min-height:0">${info && info.gioco.tradotta && LANG === 'it' ? t('game.translated') : ''}</p>
    <div class="chips" style="margin-bottom:6px"><span class="chip ${sc}" title="${t('game.status')}">${esc(st)}</span><button class="btn sm" data-act="evnew" data-id="${esc(g.id)}">${ico('cal')} ${t('game.table')}</button></div>
    <p class="hint" id="gpriv" style="min-height:0">${info && info.miaPrivata ? t('game.private') : ''}</p>
    ${copie.length ? `<div class="sect" style="margin-top:14px">${t('game.owners')}</div>${oth.concat(mine).map(row).join('')}` : ''}
  </div></div></div>`;
}
function bindLoanForms(dlg, oth) {
  const d = today();
  $$('form[data-copy]', dlg).forEach(f => {
    const c = oth.find(x => x.id === f.dataset.copy), dal = f.dal, al = f.al, sum = $('[data-sum]', f), btn = $('button', f);
    const check = () => {
      btn.disabled = true; sum.className = 'hint'; if (!dal.value || !al.value) return;
      const bad = k => { sum.textContent = k; sum.className = 'hint err'; };
      if (al.value < dal.value) return bad(t('err.return_before'));
      const n = nDays(dal.value, al.value); if (n > S.cfg.maxGiorni) return bad(t('err.too_long', { p: S.cfg.maxGiorni }));
      if (c.occupato.some(o => o.dal <= al.value && dal.value <= o.al)) return bad(t('err.overlap'));
      sum.textContent = `${tn('n.days', n)} · ${fmtD(dal.value)} → ${fmtD(al.value)}`; btn.disabled = false;
    };
    dal.onchange = () => { if (!al.value || al.value < dal.value) al.value = dal.value; al.min = dal.value; check(); };
    al.onchange = check;
    f.onsubmit = async e => {
      e.preventDefault(); btn.disabled = true;
      try { const r = await api('requestLoan', { copiaId: c.id, dal: dal.value, al: al.value }); const nt = f.nt.value.trim(); if (nt) { try { await api('chatSend', { canale: r.canale, testo: await encryptFor(r.canale, nt) }); } catch (x) { } } dlg.close(); toast(t('loan.sent')); refreshCatalog(); openChat(r.canale); }
      catch (err) { fail(err); btn.disabled = false; }
    };
  });
}
async function openGame(id) {
  const dlg = $('#dlg'); dlg.className = ''; dlg.dataset.g = id; $('#hres') && $('#hres').classList.add('hide');
  const known = S.games.find(x => x.id === id), key = id + '|' + LANG, cached = INFO[key];
  if (known) { dlg.innerHTML = gameHTML(known, known.copie, cached || null); bindLoanForms(dlg, others(known)); }
  else dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><p class="hint" style="padding:30px 0">${t('game.loading')}</p></div>`;
  if (!dlg.open) dlg.showModal();
  if (cached && known) return;
  try {
    const r = cached || await api('gameInfo', { id, lang: LANG }); INFO[key] = r;
    if (!dlg.open || dlg.dataset.g !== id) return;
    if (known) {
      $('#gdesc').textContent = r.gioco.descrizione || t('game.nodesc');
      $('#gnote').textContent = r.gioco.tradotta && LANG === 'it' ? t('game.translated') : ''; $('#gpriv').textContent = r.miaPrivata ? t('game.private') : '';
    } else { dlg.innerHTML = gameHTML(r.gioco, r.copie, r); bindLoanForms(dlg, r.copie.filter(c => !c.mia)); }
  } catch (err) { if (dlg.open && dlg.dataset.g === id) { if (known) $('#gdesc').textContent = t('game.nodesc'); else dlg.close(); } fail(err); }
}

/* ---------- la mia ludoteca ---------- */
async function viewMine(m) {
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('nav.mine')}</h1><p class="lead">${t('mine.lead')}</p></div>`;
  try { const r = await api('mineAll'); S.lib = r.copie; S.loans = r.loans; S.rev = r.rev; S.revTodo = r.revTodo; S.pending = r.pending; renderNav(); }
  catch (e) { return fail(e); }
  if (S.view !== 'mine') return;
  const tabs = [['ludoteca', t('mine.tab.lib') + ` (${S.lib.length})`], ['prestiti', t('mine.tab.loans') + (S.pending ? ` · ${S.pending}` : '')], ['recensioni', t('mine.tab.rev') + (S.revTodo ? ` · ${S.revTodo}` : '')]];
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('nav.mine')}</h1><p class="lead">${t('mine.lead')}</p>
    <div class="tabs" style="max-width:520px">${tabs.map(([k, l]) => `<button data-act="tab" data-t="${k}" aria-selected="${S.tab === k}">${l}</button>`).join('')}</div>
    ${S.tab === 'ludoteca' ? `<div class="grid"><button class="add" data-act="addgame"><div>${ico('plus')}${t('mine.add')}</div></button>
      ${S.lib.map(c => `<div class="tile mine">${cover(c.gioco)}${c.prestito ? `<span class="tag">${t('mine.lent', { name: esc(c.prestito.con.nome) })}</span>` : ''}
        <div class="nm clk" data-game="${esc(c.gioco.id)}">${esc(c.gioco.titolo)}</div><div class="ctl"><label class="switch"><input type="checkbox" data-act="toggle" data-id="${esc(c.id)}" ${c.stato === 'prestito' ? 'checked' : ''}>${t('mine.lendable')}</label>
        <button class="rm" data-act="rmcopy" data-id="${esc(c.id)}">${t('mine.remove')}</button></div></div>`).join('')}</div>
      ${S.lib.length ? '' : `<div class="empty">${t('mine.empty')}</div>`}`
    : S.tab === 'recensioni' ? reviewsTab()
    : `<div class="sect" style="margin-top:0">${t('loans.in')}</div><div class="list">${S.loans.ricevute.map(l => loanRow(l, 'owner')).join('') || `<p class="muted" style="padding:16px 0">${t('loans.none')}</p>`}</div>
       <div class="sect">${t('loans.out')}</div><div class="list">${S.loans.inviate.map(l => loanRow(l, 'borrower')).join('') || `<p class="muted" style="padding:16px 0">${t('loans.none')}</p>`}</div>`}</div>`;
}
function loanRow(l, role) {
  const a = [];
  if (role === 'owner') {
    if (l.stato === 'richiesta') a.push(['accept', 'primary'], ['reject', 'danger']);
    if (l.stato === 'confermata') a.push(['pickup', 'primary'], ['reject', 'danger']);
    if (l.stato === 'ritirata') a.push(['return', 'primary']);
  } else if (l.stato === 'richiesta' || l.stato === 'confermata') a.push(['cancel', 'danger']);
  const cls = l.stato === 'richiesta' ? 'wait' : ['restituita', 'rifiutata', 'annullata'].includes(l.stato) ? '' : 'ok';
  return `<div class="item">${cover(l.gioco)}<div><h3><span class="${l.gioco.id ? 'clk' : ''}" ${l.gioco.id ? `data-game="${esc(l.gioco.id)}"` : ''}>${esc(l.gioco.titolo)}</span> <span class="chip ${cls}">${t('st.' + l.stato)}</span>${l.tardivo ? ` <span class="chip busy">${t('st.late')}</span>` : ''}</h3>
    <div class="muted" style="font-size:13px">${fmtD(l.dal)} → ${fmtD(l.al)} · ${ulink(l.altro)}${l.altro.citta ? ' (' + esc(l.altro.citta) + ')' : ''}</div></div>
    <div class="acts">${a.map(([k, c]) => `<button class="btn sm ${c}" data-act="loan" data-a="${k}" data-id="${esc(l.id)}">${t('act.' + k)}</button>`).join('')}
    <button class="btn sm" data-act="dm" data-u="${esc(l.altro.id)}">${ico('chat')}</button></div></div>`;
}

/* ---------- selettore giochi (BGG) ---------- */
function pickerHTML() { return `<div class="field"><label>${t('pick.label')}</label><input class="pq" placeholder="${t('pick.ph')}" autocomplete="off"></div><div class="picks"></div>`; }
function bindPicker(root, onSelect) {
  const inp = $('.pq', root), out = $('.picks', root); let timer, seq = 0, res = [];
  inp.oninput = () => {
    clearTimeout(timer); const q = inp.value.trim(); onSelect(null, q); if (q.length < 2) { out.innerHTML = ''; return; }
    out.innerHTML = `<p class="hint">${t('pick.searching')}</p>`;
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const r = await api('searchBgg', { q }); if (my !== seq) return; res = r.risultati;
        out.innerHTML = res.length ? res.map(x => `<button type="button" class="pick" data-id="${esc(x.bggId)}" aria-pressed="false">${cover({ titolo: x.titolo, copertina: x.thumb })}<span><b>${esc(x.titolo)}</b><span class="muted">${x.anno || ''}</span></span></button>`).join('') : `<p class="hint">${t('pick.none')}</p>`;
      } catch (e) { if (my === seq) out.innerHTML = `<p class="hint err">${esc(errText(e))}</p>`; }
    }, 450);
  };
  out.onclick = e => { const b = e.target.closest('.pick'); if (!b) return; $$('.pick', out).forEach(x => x.setAttribute('aria-pressed', x === b)); onSelect(res.find(x => x.bggId === b.dataset.id), inp.value.trim()); };
}
function openAddGame() {
  const dlg = $('#dlg'); dlg.className = ''; let sel = null, manual = !S.cfg.bgg;
  const draw = () => {
    dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:6px">${t('add.title')}</h2>
      <p class="lead" style="margin-bottom:16px">${manual ? t('add.manual.lead') : t('add.lead')}</p>
      <form id="gf">${manual ? `<div class="field"><label>${t('f.title')}</label><input name="titolo" required maxlength="150"></div>
        <div class="row3" style="grid-template-columns:repeat(4,1fr)"><div class="field"><label>${t('f.pmin')}</label><input name="gmin" type="number" min="1"></div><div class="field"><label>${t('f.pmax')}</label><input name="gmax" type="number" min="1"></div>
        <div class="field"><label>${t('f.dur')}</label><input name="du" type="number" min="1"></div><div class="field"><label>${t('f.age')}</label><input name="eta" type="number" min="1"></div></div>
        <div class="field"><label>${t('f.cat')}</label><input name="cat" maxlength="40"></div>` : pickerHTML()}
        <label class="switch" style="margin-bottom:16px"><input type="checkbox" name="len" checked>${t('mine.lendable')}</label><br>
        <button class="btn primary" id="gs" ${manual ? '' : 'disabled'}>${t('add.btn')}</button>
        ${S.cfg.bgg ? `<button type="button" class="btn" data-act="addmode" style="margin-left:8px">${manual ? t('add.use.bgg') : t('add.use.manual')}</button>` : ''}</form></div>`;
    dlg.querySelector('[data-act=addmode]')?.addEventListener('click', () => { manual = !manual; sel = null; draw(); });
    if (!manual) bindPicker(dlg, s => { sel = s; $('#gs').disabled = !s; });
    $('#gf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = $('#gs'); b.disabled = true; b.textContent = t('add.saving');
      const stato = f.len.checked ? 'prestito' : 'privato';
      try {
        await api('addCopy', manual ? { stato, manuale: { titolo: f.titolo.value, giocatoriMin: f.gmin.value, giocatoriMax: f.gmax.value, durata: f.du.value, eta: f.eta.value, categoria: f.cat.value } } : { stato, bggId: sel.bggId });
        dlg.close(); toast(t('add.done')); refreshCatalog(); if (S.view === 'mine') viewMine($('#main'));
      } catch (err) { fail(err); b.disabled = false; b.textContent = t('add.btn'); }
    };
  };
  draw(); dlg.showModal();
}

/* ---------- tavoli (eventi) ---------- */
async function loadEvents() { S.events = (await api('events', {})).eventi; }
async function viewEvents(m) {
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('nav.events')}</h1><p class="lead">${t('ev.lead')}</p></div>`;
  try { await loadEvents(); } catch (e) { return fail(e); }
  if (S.view !== 'events') return;
  const list = () => S.events.filter(e => (S.evScope === 'all' || e.io) && (!S.evCity || norm(e.citta) === norm(S.evCity)));
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('nav.events')}</h1><p class="lead">${t('ev.lead')}</p>
    <div class="bar"><div class="tabs" style="margin:0;min-width:240px"><button data-act="evscope" data-s="all" aria-selected="${S.evScope === 'all'}">${t('ev.all')}</button><button data-act="evscope" data-s="mine" aria-selected="${S.evScope === 'mine'}">${t('ev.mine')}</button></div>
    <div class="field" style="margin:0;min-width:200px">${comuneSelect('evc', S.evCity, true)}</div><span class="grow"></span><button class="btn primary" data-act="evnew">${ico('plus')} ${t('ev.new')}</button></div>
    <div class="grid ev" id="evg"></div></div>`;
  const draw = () => { const l = list(); $('#evg').innerHTML = l.map(evcard).join('') || `<div class="empty">${t('ev.none')}</div>`; };
  $('#evc').onchange = e => { S.evCity = e.target.value; draw(); }; draw();
}
function openEventForm(game, ev) {
  const edit = !!ev, dlg = $('#dlg'); dlg.className = ''; delete dlg.dataset.g;
  let sel = game ? { giocoId: game.id, titolo: game.titolo } : null, free = '';
  const v = k => edit ? esc(ev[k] || '') : '', minSeats = edit ? Math.max(1, ev.partecipanti.length) : 1;
  const gameBlock = edit ? `<p class="hint">${t('ev.form.game')}: <b>${esc(ev.titoloGioco)}</b> · <button type="button" class="linkbtn" id="evchg">${t('ev.change.game')}</button></p><div id="gpick" class="hide">${pickerHTML()}</div>`
    : game ? `<p class="hint">${t('ev.form.game')}: <b>${esc(game.titolo)}</b></p>` : pickerHTML();
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:16px">${edit ? t('ev.edit.title') : t('ev.form.title')}</h2><form id="ef">
    ${gameBlock}
    <div class="field"><label>${t('ev.form.name')}</label><input name="titolo" maxlength="100" placeholder="${t('ev.form.name.ph')}" value="${v('titolo')}"></div>
    <div class="row2"><div class="field"><label>${t('ev.place.name')}</label><input name="luogo" required maxlength="120" placeholder="${t('ev.form.place.ph')}" value="${v('luogo')}"></div>
    <div class="field"><label>${t('f.comune')}</label>${comuneSelect('citta', edit ? ev.citta : S.user.citta)}</div></div>
    <div class="field"><label>${t('ev.form.address')}</label><input name="indirizzo" required minlength="5" maxlength="160" placeholder="${t('ev.form.address.ph')}" autocomplete="off" value="${v('indirizzo')}"></div>
    <div class="mapprev" id="mapprev"><p class="hint">${t('ev.map.none')}</p></div><p class="hint">${t('ev.map.hint')}</p>
    <div class="row3"><div class="field"><label>${t('ev.form.date')}</label><input type="date" name="data" min="${today()}" required value="${edit ? esc(ev.quando.slice(0, 10)) : ''}"></div>
    <div class="field"><label>${t('ev.form.time')}</label><input type="time" name="ora" required value="${edit ? esc(ev.quando.slice(11, 16)) : '21:00'}"></div>
    <div class="field"><label>${t('ev.form.seats')}</label><input type="number" name="posti" min="${minSeats}" max="20" value="${edit ? ev.posti : 4}" required></div></div>
    <div class="field"><label>${t('ev.form.desc')}</label><textarea name="descrizione" rows="2" maxlength="600">${v('descrizione')}</textarea></div>
    ${edit ? '' : `<p class="hint">${t('ev.form.note')}</p>`}<button class="btn primary" id="es">${edit ? t('ev.save') : t('ev.form.create')}</button></form></div>`;
  dlg.showModal();
  if (!game) bindPicker(dlg, (s, q) => { sel = s ? { bggId: s.bggId, titolo: s.titolo } : null; free = q; });
  const ef = $('#ef'); let mt;
  if (edit) $('#evchg').onclick = () => { $('#gpick').classList.toggle('hide'); };
  const upd = () => { clearTimeout(mt); mt = setTimeout(() => { const ind = ef.indirizzo.value.trim(); $('#mapprev').innerHTML = ind.length >= 5 ? `<iframe loading="lazy" title="map" referrerpolicy="no-referrer-when-downgrade" src="${mapEmbed(mapQ({ indirizzo: ind, citta: ef.citta.value }))}"></iframe>` : `<p class="hint">${t('ev.map.none')}</p>`; }, 600); };
  ef.indirizzo.oninput = upd; ef.citta.onchange = upd; if (edit) upd();
  $('#ef').onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = $('#es'); b.disabled = true;
    const g = sel ? (sel.bggId ? { bggId: sel.bggId } : { giocoId: sel.giocoId }) : (edit ? {} : { titoloGioco: free });
    const campi = { titolo: f.titolo.value, luogo: f.luogo.value, indirizzo: f.indirizzo.value, citta: f.citta.value, quando: f.data.value + 'T' + f.ora.value, posti: f.posti.value, descrizione: f.descrizione.value };
    try {
      if (edit) {
        await api('eventUpdate', Object.assign({ id: ev.id }, campi, g)); await loadEvents(); cacheSave(); dlg.close(); toast(t('ev.updated')); return render();
      }
      if (!K.priv) { b.disabled = false; return openUnlock(); }
      const ek = await LudCrypto.newEventKey(), chiave = await LudCrypto.wrapEventKey(ek, K.priv, S.user.pubkey);
      const r = await api('eventCreate', Object.assign(campi, { chiave }, g));
      K.ev[r.id] = ek; dlg.close(); toast(t('ev.created')); S.evScope = 'all'; go('events');
    } catch (err) { fail(err); b.disabled = false; }
  };
}
async function evAction(act, id) {
  try {
    if (act === 'evjoin') { await api('eventJoin', { id }); toast(t('ev.joined')); }
    if (act === 'evleave') { await api('eventLeave', { id }); toast(t('ev.left')); }
    if (act === 'evcancel') { if (!confirm(t('ev.cancel.q'))) return; await api('eventCancel', { id }); toast(t('ev.cancelled')); }
    render();
  } catch (e) { fail(e); }
}
function openEventChat(id) {
  const ev = S.events.find(e => e.id === id); if (!ev) return;
  const dlg = $('#dlg'); dlg.className = 'chatdlg';
  dlg.innerHTML = `<div class="pane"><div class="ph"><span class="grow" style="flex:1">${esc(ev.titolo)}<br><small class="muted">${esc(fmtDT(ev.quando))} · ${esc(ev.luogo)}</small></span><button class="ibtn" data-act="close" aria-label="${t('close')}">×</button></div><div id="evchat" style="display:flex;flex-direction:column;flex:1;min-height:0"></div></div>`;
  dlg.showModal(); unmountChat(); S.chatCtl = mountChat($('#evchat'), 'ev:' + id);
}

/* ---------- messaggi (cifrati end-to-end nel browser) ---------- */
function sysText(m) {
  const [code, a, b, c] = m.testo.slice(2).split('|');
  return t('sys.' + code, { who: m.mittente.nome, title: a, name: a, dal: b ? fmtD(b) : '', al: c ? fmtD(c) : '' });
}
function mountChat(root, canale) {
  const group = canale.startsWith('ev:'), evId = group ? canale.slice(3) : '';
  root.innerHTML = `<div class="chat"><div class="lockline"></div><div class="log"></div><form class="send"><input maxlength="600" autocomplete="off" placeholder="${t('chat.ph')}" aria-label="${t('chat.ph')}"><button class="btn primary sm" aria-label="${t('chat.send')}">${ico('send')}</button></form></div>`;
  const log = $('.log', root), form = $('form', root), inp = $('input', form), lockEl = $('.lockline', root);
  let last = null, dead = false, day = '', busy = false, key = null, raw = [], shown = false;
  const html1 = async m => {
    let h = ''; const d = new Date(m.creato).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' });
    if (d !== day) { day = d; h += `<div class="day">${esc(d)}</div>`; }
    if (m.tipo === 'sys') return h + `<div class="b sys">${esc(sysText(m))}</div>`;
    let txt = null; if (key && String(m.testo).startsWith('e1:')) { try { txt = await LudCrypto.decText(key, m.testo); } catch (e) { } }
    const who = group && !m.mio ? `<small>${esc(m.mittente.nome)}</small>` : '';
    return h + (txt == null ? `<div class="b locked ${m.mio ? 'me' : ''}">${who}🔒 ${t('chat.undecryptable')}</div>` : `<div class="b ${m.mio ? 'me' : ''}">${who}${esc(txt)}</div>`);
  };
  const append = async list => { let h = ''; for (const m of list) h += await html1(m); if (h) log.insertAdjacentHTML('beforeend', h); };
  async function setLock(meta) {
    if (!K.priv) { lockEl.innerHTML = `🔒 <button class="linkbtn" data-act="unlock">${t('unlock.open')}</button>`; return; }
    if (group && !key) { lockEl.textContent = '🔒 ' + t('chat.waitkey'); return; }
    let fp = ''; if (!group && meta.altro && meta.altro.pubkey) { try { fp = ` · <span title="${esc(t('chat.safety.hint'))}">${t('chat.safety')}: <code>${await LudCrypto.fingerprint(S.user.pubkey, meta.altro.pubkey)}</code></span>`; } catch (e) { } }
    lockEl.innerHTML = '🔒 ' + t('chat.e2e') + fp;
  }
  async function pull() {
    if (busy || dead) return; busy = true;
    try {
      const first = last == null, r = await api('chatGet', Object.assign({ canale }, first ? {} : { dopo: last })); if (dead) return;
      const hadKey = !!key;
      if (!key && K.priv) key = group ? await evKeyFor(evId, r.meta.chiave) : await dmKeyFor(r.meta.altro && r.meta.altro.pubkey);
      if (first && S.chat && r.meta) S.chat.meta = r.meta;
      if (first && S.chat && S.view === 'messages') paneHeader(r.meta);
      raw.push(...r.messaggi); last = r.ultimoRow;
      if (first || key !== null && !hadKey) await setLock(r.meta);
      if (group && !key) { log.innerHTML = ''; shown = false; return; }
      const near = first || log.scrollHeight - log.scrollTop - log.clientHeight < 90;
      if (!shown) { shown = true; log.innerHTML = ''; day = ''; await append(raw); log.scrollTop = log.scrollHeight; refreshBadges(); }
      else if (r.messaggi.length) { await append(r.messaggi); if (near) log.scrollTop = log.scrollHeight; refreshBadges(); }
    } catch (e) { if (last == null) log.innerHTML = `<p class="hint err" style="padding:16px">${esc(errText(e))}</p>`; } finally { busy = false; }
  }
  form.onsubmit = async e => {
    e.preventDefault(); const v = inp.value.trim(); if (!v) return;
    if (!key) return K.priv ? fail(new Error('no_key')) : openUnlock();
    inp.value = ''; try { await api('chatSend', { canale, testo: await LudCrypto.encText(key, v) }); await pull(); } catch (err) { fail(err); inp.value = v; }
  };
  const timer = setInterval(() => { if (!document.hidden) pull(); }, 4000);
  pull(); setTimeout(() => inp.focus(), 50);
  return { destroy() { dead = true; clearInterval(timer); } };
}
function paneHeader(meta) {
  const h = $('#panehead'); if (!h || !meta) return;
  const title = meta.altro ? meta.altro.nome : meta.evento ? meta.evento.titolo : '';
  h.innerHTML = `<button class="ibtn back" data-act="chatback" aria-label="${t('back')}">${ico('back')}</button><span>${meta.altro ? ulink(meta.altro) : esc(title)}</span>${meta.altro && meta.altro.citta ? `<small class="muted">${esc(meta.altro.citta)}</small>` : ''}`;
}
async function viewMessages(m) {
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('nav.messages')}</h1><div class="msgs ${S.chat ? 'inchat' : ''}" id="msgs"><div class="convs" id="convs"></div><div class="pane" id="pane"></div></div></div>`;
  await refreshBadges(true); drawPane();
}
const prevPlain = c => c.ultimo.tipo === 'sys' ? sysText({ testo: c.ultimo.testo, mittente: c.ultimo.mittente }) : '🔒 ' + t('chat.locked');
function drawConvs() {
  const el = $('#convs'); if (!el) return;
  const l = S.inbox.conversazioni;
  el.innerHTML = l.map(c => `<button class="conv" data-act="chat" data-c="${esc(c.canale)}" aria-current="${S.chat && S.chat.canale === c.canale}"><span class="av ${c.tipo}" style="--h:${hue(c.titolo)}">${esc(c.titolo.charAt(0).toUpperCase())}</span>
    <span class="tx"><b>${c.tipo === 'ev' ? ico('cal').replace('class="i"', 'class="i" style="width:13px;height:13px;vertical-align:-2px"') + ' ' : ''}${esc(c.titolo)}</b><small data-prev="${esc(c.canale)}">${esc((c.ultimo.mio && c.ultimo.tipo !== 'sys' ? t('chat.you') + ': ' : '') + prevPlain(c))}</small></span>${c.nonLetti ? `<span class="n">${c.nonLetti}</span>` : ''}</button>`).join('') || `<p class="muted" style="padding:20px">${t('chat.none')}</p>`;
  fillPreviews();
}
async function fillPreviews() {
  if (!K.priv) return;
  for (const c of S.inbox.conversazioni) {
    if (c.ultimo.tipo === 'sys') continue;
    try {
      const key = c.tipo === 'dm' ? await dmKeyFor(c.altro && c.altro.pubkey) : K.ev[c.canale.slice(3)];
      if (!key) continue; const txt = await LudCrypto.decText(key, c.ultimo.testo), el = document.querySelector(`[data-prev="${CSS.escape(c.canale)}"]`);
      if (el) el.textContent = (c.ultimo.mio ? t('chat.you') + ': ' : '') + txt;
    } catch (e) { }
  }
}
function drawPane() {
  drawConvs(); const p = $('#pane'); if (!p) return; unmountChat();
  if (!S.chat) { p.innerHTML = `<div class="none">${t('chat.select')}</div>`; $('#msgs').classList.remove('inchat'); return; }
  $('#msgs').classList.add('inchat');
  p.innerHTML = `<div class="ph" id="panehead"></div><div id="chatbody" style="display:flex;flex-direction:column;flex:1;min-height:0"></div>`;
  paneHeader(S.chat.meta); S.chatCtl = mountChat($('#chatbody'), S.chat.canale);
}
function openChat(canale) { S.chat = { canale, meta: null }; if (S.view !== 'messages' || S.q) go('messages'); else drawPane(); }
async function refreshBadges(force) {
  if (!S.user) return;
  try {
    S.inbox = await api('inbox'); renderNav();
    if (S.view === 'messages') drawConvs();
    serveKeys();
  } catch (e) { }
}
let pollTimer = null, pollN = 0;
function startPolling() {
  clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    if (document.hidden || !S.user) return; pollN++; refreshBadges();
    if (pollN % 4 === 0) { try { const c = await api('counts'); S.pending = c.pending; S.revTodo = c.revTodo; renderNav(); } catch (e) { } }
  }, 15000);
}


/* ---------- recensioni, profilo pubblico, impostazioni ---------- */
const roleS = r => t('role.' + r + '.s');
function reviewsTab() {
  const R = S.rev, none = `<p class="muted" style="padding:12px 0">${t('rev.none')}</p>`;
  const swaps = R.prestiti.map(p => `<div class="item">${cover({ id: p.giocoId, titolo: p.titolo, copertina: p.copertina })}<div><h3>${esc(p.titolo)}</h3>
    <div class="muted" style="font-size:13px">${fmtD(p.dal)} → ${fmtD(p.al)} · ${ulink(p.altro)} (${roleS(p.ruoloAltro)})</div></div>
    <div class="acts">${p.fatto ? `<span class="chip ok">${t('rev.done')}</span>` : `<button class="btn sm primary" data-act="review" data-tipo="prestito" data-rif="${esc(p.rif)}" data-u="${esc(p.altro.id)}" data-n="${esc(p.altro.nome)}" data-r="${p.ruoloAltro}" data-ti="${esc(p.titolo)}">${ico('star')} ${t('rev.write')}</button>`}</div></div>`).join('');
  const tabs = R.tavoli.map(e => `<div class="item col"><div class="row" style="display:flex;gap:12px;align-items:center;width:100%"><div style="flex:1"><h3>${esc(e.titolo)}</h3><div class="muted" style="font-size:13px">${esc(fmtDT(e.quando))} · ${esc(e.luogo)}</div></div>
      ${e.ioConfermato ? `<span class="chip ok">${t('rev.confirmed')}</span>` : `<button class="btn sm primary" data-act="evconfirm" data-id="${esc(e.rif)}">${t('rev.confirm')}</button>`}</div>
    ${e.ioConfermato ? `<div class="people">${e.altri.map(a => `<div class="prow"><span>${ulink(a)} <small class="muted">${roleS(a.ruoloAltro)}</small></span>
        ${a.fatto ? `<span class="chip ok">${t('rev.done')}</span>` : a.confermato ? `<button class="btn sm" data-act="review" data-tipo="tavolo" data-rif="${esc(e.rif)}" data-u="${esc(a.id)}" data-n="${esc(a.nome)}" data-r="${a.ruoloAltro}" data-ti="${esc(e.titolo)}">${ico('star')} ${t('rev.write')}</button>` : `<span class="muted" style="font-size:12px">${t('rev.waiting', { name: esc(a.nome) })}</span>`}</div>`).join('') || ''}</div>` : `<p class="hint" style="margin:8px 0 0">${t('rev.table.hint')}</p>`}</div>`).join('');
  return `<p class="lead" style="margin-top:18px">${t('rev.lead')}</p><div class="sect" style="margin-top:0">${t('rev.swaps')}</div><div class="list">${swaps || none}</div><div class="sect">${t('rev.tables')}</div><div class="list">${tabs || none}</div>`;
}
function openReview(d) {
  const dlg = $('#dlg'); dlg.className = 'narrow'; let v = 0;
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:4px">${t('rev.form.title', { name: esc(d.n) })}</h2>
    <p class="muted" style="margin:0 0 14px">${t('rk.' + d.tipo)} ${t('rev.on', { title: esc(d.ti) })} · ${t('rev.form.as', { role: roleS(d.r) })}</p>
    <form id="rf"><div class="field"><label>${t('rev.rating')}</label><div class="starpick" role="radiogroup">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="false" aria-label="${i}" data-v="${i}">★</button>`).join('')}</div></div>
    <div class="field"><label>${t('rev.text')}</label><textarea name="testo" rows="4" maxlength="500" placeholder="${t('rev.text.ph')}"></textarea></div>
    <p class="hint">${t('rev.public', { name: esc(d.n) })}</p><button class="btn primary" id="rs" disabled>${t('rev.send')}</button></form></div>`;
  dlg.showModal();
  const sp = $('.starpick', dlg);
  sp.onclick = e => { const b = e.target.closest('button'); if (!b) return; v = +b.dataset.v; $$('button', sp).forEach(x => { x.setAttribute('aria-checked', +x.dataset.v === v); x.classList.toggle('on', +x.dataset.v <= v); }); $('#rs').disabled = false; };
  $('#rf').onsubmit = async e => {
    e.preventDefault(); $('#rs').disabled = true;
    try { await api('reviewCreate', { tipo: d.tipo, rif: d.rif, destinatario: d.u, voto: v, testo: e.target.testo.value }); dlg.close(); toast(t('rev.sent')); if (S.view === 'mine') viewMine($('#main')); }
    catch (err) { fail(err); $('#rs').disabled = false; }
  };
}

function meeCard(M) {
  S.mee = M; const nz = Object.keys(M.dettaglio).filter(k => M.dettaglio[k] > 0);
  const pct = M.prossimo ? Math.min(100, Math.round((M.totale - M.da) / (M.prossimo.soglia - M.da) * 100)) : 100;
  return `<section class="mee"><div class="meehead"><span class="meeico">${ico('meeple')}</span><div class="grow" style="min-width:0"><div><b class="meenum">${M.totale}</b> ${t('mee.unit')} · <span class="chip role organizzatore">${t('lvl.' + M.livello)}</span></div>
    <div class="meebar"><i style="width:${pct}%"></i></div><small class="muted">${M.prossimo ? t('mee.next', { n: M.prossimo.soglia - M.totale, name: t('lvl.' + (M.livello + 1)) }) : t('mee.max')}</small></div>
    <button class="btn sm" data-act="meeinfo">${t('mee.how')}</button></div>
    ${nz.length ? `<div class="chips" style="margin-top:10px">${nz.map(k => `<span class="chip">${t('mee.r.' + k, { max: M.regole.maxGiochi })} · +${M.dettaglio[k]}</span>`).join('')}</div>` : ''}</section>`;
}
function openMeeInfo() {
  const R = S.mee.regole, dlg = $('#dlg'); dlg.className = 'narrow';
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:6px">${ico('meeple')} ${t('mee.title')}</h2><p class="lead" style="margin-bottom:14px">${t('mee.lead')}</p>
    <div class="meelist">${['prestatore', 'richiedente', 'puntuale', 'organizzatore', 'partecipante', 'recensione', 'ricevuta', 'gioco'].map(k => `<div><span>${t('mee.r.' + k, { max: R.maxGiochi })}</span><b>+${R[k]}</b></div>`).join('')}</div>
    <p class="hint" style="margin-top:12px">${t('mee.note')}</p><div class="chips">${S.mee.livelli.map((l, i) => `<span class="chip ${i === S.mee.livello ? 'ok' : ''}">${t('lvl.' + i)} · ${l[1]}</span>`).join('')}</div></div>`;
  dlg.showModal();
}
async function pickPhoto(file) {
  const bmp = await createImageBitmap(file), c = document.createElement('canvas'); c.width = c.height = 256;
  const m = Math.min(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, (bmp.width - m) / 2, (bmp.height - m) / 2, m, m, 0, 0, 256, 256);
  for (const q of [0.85, 0.7, 0.55, 0.4]) { const u = c.toDataURL('image/jpeg', q); if (u.length <= 44000) return u; }
  throw new Error('image_invalid');
}
function openDelete() {
  const dlg = $('#dlg'); dlg.className = 'narrow';
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:6px">${t('del.title')}</h2><p class="lead" style="margin-bottom:10px">${t('del.lead')}</p>
    <ul class="dellist">${['del.l1', 'del.l2', 'del.l3', 'del.l4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>
    <form id="df"><div class="field"><label>${t('auth.pw')}</label><input id="dpw" type="password" required autocomplete="current-password"></div>
    <label class="switch" style="margin-bottom:14px"><input type="checkbox" id="dack" required>${t('del.ack')}</label><br><p class="hint err" id="dmsg"></p><button class="btn danger" id="dbtn">${t('del.btn')}</button></form></div>`;
  dlg.showModal();
  $('#df').onsubmit = async e => {
    e.preventDefault(); const b = $('#dbtn'); b.disabled = true; $('#dmsg').textContent = '';
    try {
      const { auth } = await LudCrypto.fromPassword($('#dpw').value, S.user.email); await api('deleteAccount', { auth });
      dlg.close(); unmountChat(); clearInterval(pollTimer); clearKeys(); setSession(null, null); S.games = []; S.chat = null; S.q = ''; S.auth = { mode: 'login' }; $('#menu').classList.add('hide'); toast(t('del.done')); render();
    } catch (err) { $('#dmsg').textContent = err.message === 'active_loans' ? t('del.active') : errText(err); b.disabled = false; }
  };
}
async function viewUser(m) {
  m.innerHTML = `<div class="pad"><p class="muted">…</p></div>`; let P;
  try { P = await api('userProfile', { id: S.uid }); } catch (e) { fail(e); return go('home'); }
  if (S.view !== 'user') return;
  const u = P.utente, st = P.stats, roles = ['prestatore', 'richiedente', 'organizzatore', 'partecipante'].filter(r => st.per[r].n);
  m.innerHTML = `<div class="pad"><section class="pcard"><span class="bigav" style="--h:${hue(u.nome)}">${avInner(u.nome, u.avatar)}</span>
    <div class="grow"><h1 class="ph1" style="margin:0">${esc(u.nome)}</h1><div class="muted">${u.citta ? ico('pin').replace('class="i"', 'class="i" style="width:14px;height:14px;vertical-align:-2px"') + ' ' + esc(comuneName(u.citta)) + ' · ' : ''}${t('pf.since', { d: esc(fmtD(u.dal)) })}</div>
    <div class="score">${st.n ? `<b>${st.media.toFixed(1)}</b> <span class="stars">${stars(st.media)}</span> <span class="muted">(${st.n})</span>` : `<span class="chip">${t('pf.noscore')}</span>`}<span class="chip">${tn('pf.swaps', st.scambi)}</span><span class="chip">${tn('pf.tables', st.tavoli)}</span></div>
    ${roles.length ? `<div class="chips" style="margin-top:8px">${roles.map(r => `<span class="chip role ${r}">${t('role.' + r)} · ★ ${st.per[r].media.toFixed(1)} (${st.per[r].n})</span>`).join('')}</div>` : ''}</div>
    <div class="chips">${u.io ? `<button class="btn" data-act="nav" data-v="settings">${ico('gear')} ${t('pf.settings')}</button>` : `<button class="btn primary" data-act="dm" data-u="${esc(u.id)}">${ico('chat')} ${t('pf.write')}</button>`}</div></section>
    ${meeCard(P.meeples)}
    <div class="sect">${t('pf.reviews')}</div><div class="revlist">${P.recensioni.map(r => `<article class="rev"><div class="rh"><span class="stars">${stars(r.voto)}</span><span class="chip role ${r.ruolo}">${t('rk.' + r.tipo)} · ${t('role.' + r.ruolo)}</span><span class="muted" style="font-size:12px">${t('rev.on', { title: esc(r.titolo) })}</span></div>
      ${r.testo ? `<p>${esc(r.testo)}</p>` : ''}<div class="muted" style="font-size:12px">${ulink(r.autore)} · ${esc(fmtD(String(r.creato).slice(0, 10)))}</div></article>`).join('') || `<div class="empty">${t('pf.noreviews')}</div>`}</div></div>`;
}
const discHTML = () => DISC[LANG].map((x, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(x[0])}</summary><p>${x[1]}</p></details>`).join('');
const contactHTML = () => CFG.CONTATTO ? `<a href="mailto:${esc(CFG.CONTATTO)}">${esc(CFG.CONTATTO)}</a>` : `<span class="muted">${t('set.contact.none')}</span>`;
function openLegal() {
  const dlg = $('#dlg'); dlg.className = 'legal';
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:14px">${t('legal.dlg')}</h2><div class="nonprofit">${ico('loop')} <b>${t('nonprofit.short')}</b></div><div class="disc">${discHTML()}</div><p class="hint" style="margin-top:12px">${t('set.contact')}: ${contactHTML()}</p></div>`;
  dlg.showModal();
}
function viewSettings(m) {
  m.innerHTML = `<div class="pad"><h1 class="ph1">${t('set.title')}</h1><p class="lead">${t('set.lead')}</p>
    <div class="setgrid"><section class="card"><h2>${t('set.account')}</h2><form id="pf">
      <div class="field"><label>${t('f.name')}</label><input name="nome" required value="${esc(S.user.nome)}"></div>
      <div class="field"><label>${t('f.comune')}</label>${comuneSelect('citta', S.user.citta)}</div>
      <div class="field"><label>Email</label><input value="${esc(S.user.email)}" disabled></div><button class="btn primary">${t('save')}</button> <button type="button" class="btn" data-act="user" data-u="${esc(S.user.id)}">${t('menu.myprofile')}</button></form></section>
    <section class="card"><h2>${t('photo.title')}</h2><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="bigav" style="--h:${hue(S.user.nome)}">${avInner(S.user.nome, S.user.avatar)}</span>
      <div><p class="hint" style="margin:0 0 8px">${t('photo.lead')}</p><label class="btn sm primary" style="cursor:pointer">${t('photo.upload')}<input type="file" id="ph" accept="image/jpeg,image/png,image/webp" hidden></label>
      ${avatarImg(S.user.avatar) ? `<button class="btn sm" data-act="photodel">${t('photo.remove')}</button>` : ''}</div></div>
      <h2 style="margin-top:22px">${t('set.lang')}</h2><div class="chips"><button class="btn sm" data-act="lang" data-l="it" aria-pressed="${LANG === 'it'}">Italiano</button><button class="btn sm" data-act="lang" data-l="en" aria-pressed="${LANG === 'en'}">English</button></div>
      <h2 style="margin-top:22px">${t('set.about')}</h2><p class="muted" style="margin:0">${t('set.about.t')}</p>
      <h2 style="margin-top:22px">${t('set.contact')}</h2><p style="margin:0">${contactHTML()}</p>
      <p class="hint" style="margin-top:22px">${t('set.version')} 1.0 · ${esc(CFG.NOME)}</p></section></div>
    <h2 class="sect">${t('del.zone')}</h2><div class="card danger"><p style="margin:0 0 12px">${t('del.lead')}</p><button class="btn danger" data-act="delopen">${t('del.open')}</button></div>
    <h2 class="sect">${t('set.legal')}</h2><div class="nonprofit">${ico('loop')} <b>${t('nonprofit.short')}</b> — ${t('area.note')}</div><div class="disc">${discHTML()}</div></div>`;
  $('#ph').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const r = await api('setAvatar', { img: await pickPhoto(f) }); S.user = Object.assign(S.user, r.utente); toast(t('photo.saved')); renderNav(); viewSettings($('#main')); } catch (err) { fail(err); } };
  $('#pf').onsubmit = async e => { e.preventDefault(); try { const r = await api('updateProfile', { nome: e.target.nome.value, citta: e.target.citta.value }); S.user = Object.assign(S.user, r.utente); toast(t('saved')); renderNav(); } catch (err) { fail(err); } };
}

/* ---------- profilo (vecchio dialogo, non più nel menu) ---------- */
function openProfile() {
  const dlg = $('#dlg'); dlg.className = 'narrow'; $('#menu').classList.add('hide');
  dlg.innerHTML = `<div class="dlg"><button class="x" data-act="close" aria-label="${t('close')}">×</button><h2 style="margin-bottom:16px">${t('menu.profile')}</h2><form id="pf">
    <div class="field"><label>${t('f.name')}</label><input name="nome" required value="${esc(S.user.nome)}"></div>
    <div class="field"><label>${t('f.comune')}</label>${comuneSelect('citta', S.user.citta)}</div>
    <div class="field"><label>Email</label><input value="${esc(S.user.email)}" disabled></div><button class="btn primary">${t('save')}</button></form></div>`;
  dlg.showModal();
  $('#pf').onsubmit = async e => { e.preventDefault(); try { const r = await api('updateProfile', { nome: e.target.nome.value, citta: e.target.citta.value }); S.user = r.utente; dlg.close(); toast(t('saved')); render(); } catch (err) { fail(err); } };
}

/* ================== EVENTI DOM ================== */
document.addEventListener('click', async e => {
  const dlg = $('#dlg');
  if (e.target === dlg) return dlg.close();
  if (!e.target.closest('#menu,#avatar')) $('#menu').classList.add('hide');
  if (!e.target.closest('.hsbox')) { const hr = $('#hres'); if (hr) hr.classList.add('hide'); }
  const gm = e.target.closest('[data-game]');   // copertina o titolo di un gioco, in qualunque pagina: apre la scheda
  if (gm && !e.target.closest('[data-act]:not([data-act=game]),a,input,label')) return openGame(gm.dataset.game);
  const el = e.target.closest('[data-act]'); if (!el) return; const d = el.dataset;
  switch (d.act) {
    case 'nav': if (dlg.open) dlg.close(); return go(d.v);
    case 'close': return dlg.close();
    case 'scroll': { const r = el.parentElement.querySelector('.rail'); return r.scrollBy({ left: d.d * r.clientWidth * .85, behavior: 'smooth' }); }
    case 'game': return openGame(d.id);
    case 'reqopen': { const f = $(`form[data-copy="${d.id}"]`); f.classList.toggle('hide'); return; }
    case 'dm': try { const r = await api('openDm', { userId: d.u }); if (dlg.open) dlg.close(); openChat(r.canale); } catch (err) { fail(err); } return;
    case 'chat': S.chat = { canale: d.c, meta: null }; return drawPane();
    case 'chatback': S.chat = null; return drawPane();
    case 'search': { const s = $('#search'); s.classList.toggle('open'); if (s.classList.contains('open')) $('#q').focus(); return; }
    case 'lang': LANG = d.l; try { localStorage.setItem('ludoteca-lang', LANG); } catch (err) { } document.documentElement.lang = LANG; if (dlg.open) dlg.close(); if (S.user) renderMenu(); return render();
    case 'menu': renderMenu(); return $('#menu').classList.toggle('hide');
    case 'user': return goUser(d.u);
    case 'meeinfo': return openMeeInfo();
    case 'delopen': return openDelete();
    case 'photodel': try { const r = await api('setAvatar', { img: '' }); S.user = Object.assign(S.user, r.utente); toast(t('photo.removed')); renderNav(); viewSettings($('#main')); } catch (err) { fail(err); } return;
    case 'evmap': { const card = el.closest('.evcard'), ex = $('.mapbox', card); if (ex) { ex.remove(); return; } const ev = S.events.find(x => x.id === d.id); if (!ev) return;
      card.querySelector('.evbody').insertAdjacentHTML('beforeend', `<div class="mapbox"><iframe loading="lazy" title="map" referrerpolicy="no-referrer-when-downgrade" src="${mapEmbed(mapQ(ev))}"></iframe><a class="linkbtn" target="_blank" rel="noopener" href="${mapOpen(mapQ(ev))}">${t('ev.map.open')}</a></div>`); return; }
    case 'legal': return openLegal();
    case 'review': return openReview({ tipo: d.tipo, rif: d.rif, u: d.u, n: d.n, r: d.r, ti: d.ti });
    case 'evconfirm': try { await api('eventConfirm', { id: d.id }); toast(t('rev.confirm.done')); viewMine($('#main')); } catch (err) { fail(err); } return;
    case 'logout': try { await api('logout'); } catch (err) { } unmountChat(); clearKeys(); S.auth = { mode: 'login' }; if (dlg.open) dlg.close(); clearInterval(pollTimer); setSession(null, null); S.games = []; S.chat = null; S.q = ''; $('#menu').classList.add('hide'); return render();
    case 'authgo': S.auth = { mode: d.m, email: ($('#em') || {}).value || S.auth.email || '' }; return render();
    case 'cat': S.cat = S.cat === d.c ? '' : d.c; return $('#catsec').outerHTML = catSection();
    case 'unlock': return openUnlock();
    case 'reccopy': try { await navigator.clipboard.writeText(S.auth.rec); toast(t('rec.copied')); } catch (err) { } return;
    case 'recdl': { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([CFG.NOME + ' — ' + S.auth.email + '\n' + S.auth.rec + '\n'], { type: 'text/plain' })); a.download = 'codice-recupero.txt'; a.click(); return; }
    case 'recgo': { const A = S.auth; S.auth = Object.assign({}, A, { mode: A.next, rec: '' }); return render(); }
    case 'resend': try { await api('resendCode', { email: S.auth.email }); S.auth.demoCode = demoCodeNow(); toast(t('verify.sent')); render(); } catch (err) { fail(err); } return;
    case 'demologin': try { await doLogin(d.e, 'demo1234'); } catch (err) { fail(err); } return;
    case 'tab': S.tab = d.t; return viewMine($('#main'));
    case 'addgame': return openAddGame();
    case 'rmcopy': if (!confirm(t('mine.remove.q'))) return; try { await api('removeCopy', { id: d.id }); refreshCatalog(); viewMine($('#main')); } catch (err) { fail(err); } return;
    case 'loan': try { await api('loanAction', { id: d.id, azione: d.a }); toast(t('loan.updated')); refreshCatalog(); viewMine($('#main')); } catch (err) { fail(err); } return;
    case 'evscope': S.evScope = d.s; return viewEvents($('#main'));
    case 'evnew': { const g = d.id ? S.games.find(x => x.id === d.id) : null; if (dlg.open) dlg.close(); return openEventForm(g); }
    case 'evchat': return openEventChat(d.id);
    case 'evedit': { const ev = S.events.find(x => x.id === d.id); if (ev) openEventForm(null, ev); return; }
    case 'evjoin': case 'evleave': case 'evcancel': return evAction(d.act, d.id);
  }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'rack') { $('#rgo').disabled = !e.target.checked; return; }
  const el = e.target.closest('[data-act=toggle]'); if (!el) return;
  try { await api('setCopy', { id: el.dataset.id, stato: el.checked ? 'prestito' : 'privato' }); refreshCatalog(); toast(t(el.checked ? 'mine.now.lend' : 'mine.now.private')); }
  catch (err) { el.checked = !el.checked; fail(err); }
});
$('#dlg').addEventListener('close', () => { delete $('#dlg').dataset.g; if ($('#dlg').className === 'chatdlg') unmountChat(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('.cover.clk')) openGame(e.target.dataset.game); });
let qTimer; $('#q').addEventListener('input', e => { clearTimeout(qTimer); qTimer = setTimeout(() => { S.q = e.target.value; render(); }, 200); });
$('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; S.q = ''; $('#search').classList.remove('open'); render(); } });
window.addEventListener('scroll', () => $('#nav').classList.toggle('solid', window.scrollY > 20), { passive: true });

/* ================== AVVIO ================== */
(async function boot() {
  document.documentElement.lang = LANG; render();
  if (S.token) {
    const c = cacheLoad();
    if (c) { S.user = c.u; S.games = c.giochi; S.circolo = c.circolo; S.cfg = c.cfg; S.events = c.eventi; S.loading = false; render(); }   // la home compare subito
    try {
      const [r] = await Promise.all([api('bootstrap'), restoreKey()]);
      applyBoot(r); cacheSave(); startPolling(); S.loading = false;
      const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (!typing && (S.view === 'home' || S.view === 'events')) render(); else renderNav();
      if (!K.priv) openUnlock(); serveKeys(); return;
    } catch (e) {
      if (c && e.message !== 'session_expired') { startPolling(); toast(errText(e), true); return; }   // rete assente: resto sulla copia locale
      setSession(null, null);
    }
  }
  S.loading = false; render();
})();
