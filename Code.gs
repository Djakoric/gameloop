/* CODICE GENERATO — non modificare a mano: vedi build.sh (core.js + gas.js) */
/* ============================================================================
 * core.js — logica del backend, condivisa tra Google Apps Script e la modalità demo.
 * Non dipende da Sheets né dal browser: tutto passa dall'oggetto `env` (vedi sotto).
 * ========================================================================== */
(function (root) {
  'use strict';

  const TABLES = {
    Utenti: ['id', 'email', 'nome', 'citta', 'sale', 'hash', 'verificato', 'pubkey', 'chiave_pw', 'chiave_rec', 'avatar', 'creato'],
    Giochi: ['id', 'bgg_id', 'titolo', 'anno', 'descrizione', 'giocatori_min', 'giocatori_max', 'durata', 'eta', 'categorie', 'copertina', 'voto', 'creato', 'descrizione_it'],
    Copie: ['id', 'utente_id', 'gioco_id', 'stato', 'note', 'creato'],
    Prestiti: ['id', 'copia_id', 'richiedente_id', 'dal', 'al', 'stato', 'note', 'creato', 'aggiornato'],
    Messaggi: ['id', 'canale', 'mittente_id', 'testo', 'tipo', 'creato'],
    Letture: ['id', 'utente_id', 'canale', 'visto'],
    Eventi: ['id', 'creatore_id', 'gioco_id', 'titolo_gioco', 'titolo', 'luogo', 'indirizzo', 'citta', 'quando', 'posti', 'descrizione', 'stato', 'creato'],
    Iscrizioni: ['id', 'evento_id', 'utente_id', 'creato'],
    Sessioni: ['token', 'utente_id', 'scadenza'],
    Codici: ['id', 'hash', 'scadenza', 'tentativi', 'creato'],
    ChiaviEvento: ['id', 'evento_id', 'utente_id', 'chiave', 'da', 'creato'],
    Presenze: ['id', 'evento_id', 'utente_id', 'creato'],
    Recensioni: ['id', 'tipo', 'rif_id', 'titolo', 'autore_id', 'destinatario_id', 'ruolo', 'voto', 'testo', 'creato']
  };
  const BLOCK = ['richiesta', 'confermata', 'ritirata'];

  /* ---------- SHA-256 puro (costanti calcolate, verificato nei test) ---------- */
  const SHA = (function () {
    const primes = []; for (let n = 2; primes.length < 64; n++) { if (primes.every(p => n % p)) primes.push(n); }
    const frac = x => Math.floor((x - Math.floor(x)) * 4294967296);
    return { K: primes.map(p => frac(Math.cbrt(p))), H: primes.slice(0, 8).map(p => frac(Math.sqrt(p))) };
  })();
  function utf8(s) {
    const out = [];
    for (let i = 0; i < s.length; i++) {
      let c = s.charCodeAt(i);
      if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function sha256(str) {
    const b = utf8(str), l = b.length, W = [];
    for (let i = 0; i < l; i++) W[i >> 2] |= b[i] << (24 - (i % 4) * 8);
    W[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    const n = (((l + 8) >> 6) + 1) << 4;
    for (let i = 0; i < n; i++) W[i] = W[i] | 0;
    W[n - 1] = l * 8;
    const H = SHA.H.slice(), K = SHA.K, w = new Array(64);
    const rr = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 16) {
      for (let i = 0; i < 16; i++) w[i] = W[o + i];
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      const v = [a, bb, c, d, e, f, g, h]; for (let i = 0; i < 8; i++) H[i] = (H[i] + v[i]) | 0;
    }
    return H.map(x => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
  }

  /* ---------- Piccole utilità ---------- */
  const fail = m => { throw new Error(m); };
  const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const posInt = v => { const n = parseInt(v, 10); return n > 0 ? n : ''; };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
  const isDateTime = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) && isDate(s.slice(0, 10));
  const nDays = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5) + 1;
  const byId = list => { const m = {}; list.forEach(x => { m[x.id] = x; }); return m; };
  const dmChannel = (a, b) => 'dm:' + [a, b].sort().join(':');

  /**
   * env = {
   *   store: { all(table, fromRow=2), add(table, obj), set(table, obj), del(table, obj), lock(fn) },
   *   now(), today(), nowLocal(), uuid(), code() -> '123456', cache: {get,put,remove},
   *   mail(to, subject, body),
   *   bgg: { enabled, search(q) -> [{bggId,titolo,anno,thumb}], thing(id) -> {...} | null },
   *   saveCover(url) -> string,
   *   config: { maxGiorni, maxAttive }
   * }
   */
  function createApi(env) {
    /* Memoria per richiesta: ogni tabella viene letta dal Foglio al massimo una volta (la lettura è la parte lenta).
     * Si svuota a ogni richiesta, a ogni scrittura sulla tabella e quando si entra nel lock (dati freschi). */
    const raw = env.store, memo = {};
    const clearMemo = () => { Object.keys(memo).forEach(k => { delete memo[k]; }); };
    const S = {
      all: (t, from) => {
        if (memo[t]) return memo[t].filter(o => !from || o._row >= from).map(o => Object.assign({}, o));
        if (from && from > 2) return raw.all(t, from);
        memo[t] = raw.all(t, from); return memo[t].map(o => Object.assign({}, o));
      },
      add: (t, o) => { delete memo[t]; return raw.add(t, o); },
      set: (t, o) => { delete memo[t]; return raw.set(t, o); },
      del: (t, o) => { delete memo[t]; return raw.del(t, o); },
      lock: fn => raw.lock(() => { clearMemo(); return fn(); })
    };
    const cfg = env.config;
    const all = (t, from) => S.all(t, from);
    const find = (t, fn) => all(t).filter(fn)[0] || null;

    /* ----- utenti e sessioni -----
     * `auth` è un segreto derivato dalla password nel browser: il server non vede mai la password
     * né la chiave che protegge le chat (vedi crypto.js). */
    const hashPw = (auth, salt) => { let h = salt + auth; for (let i = 0; i < 2000; i++) h = sha256(h + salt); return h; };
    const pubUser = (u, own) => { const o = { id: u.id, email: u.email, nome: u.nome, citta: u.citta || '', pubkey: u.pubkey || '' }; if (own) { o.chiavePw = u.chiave_pw || ''; o.avatar = u.avatar || ''; } return o; };
    const mini = u => u ? { id: u.id, nome: u.nome, citta: u.citta || '' } : { id: '', nome: '?', citta: '' };
    const miniK = u => Object.assign(mini(u), { pubkey: u ? u.pubkey || '' : '' });
    const delMany = (table, rows) => rows.slice().sort((a, b) => b._row - a._row).forEach(r => S.del(table, r));
    const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

    function newSession(uid) {
      const token = (env.uuid() + env.uuid()).replace(/-/g, '');
      S.add('Sessioni', { token, utente_id: uid, scadenza: new Date(Date.now() + 30 * 864e5).toISOString() });
      return token;
    }
    function userFrom(token) {
      if (!token) return null;
      const s = find('Sessioni', x => x.token === token);
      if (!s || new Date(s.scadenza) < new Date()) return null;
      return find('Utenti', u => u.id === s.utente_id);
    }

    /* codici monouso via email (verifica e recupero): si salva solo l'hash, 30 minuti, 5 tentativi */
    function issueCode(email, tipo) {
      const id = email + '|' + tipo, ex = find('Codici', c => c.id === id);
      if (ex && Date.parse(env.now()) - Date.parse(ex.creato) < 60000) fail('code_wait');
      const code = env.code(), salt = env.uuid();
      const row = { id, hash: salt + ':' + sha256(salt + code), scadenza: new Date(Date.parse(env.now()) + 30 * 60000).toISOString(), tentativi: 0, creato: env.now() };
      if (ex) { row._row = ex._row; S.set('Codici', row); } else S.add('Codici', row);
      return code;
    }
    function checkCode(email, tipo, code, consume) {
      const c = find('Codici', x => x.id === email + '|' + tipo);
      if (!c) fail('code_invalid');
      if (new Date(c.scadenza) < new Date(env.now())) fail('code_expired');
      if (Number(c.tentativi) >= 5) fail('code_locked');
      const p = String(c.hash).split(':');
      if (sha256(p[0] + String(code || '').trim()) !== p[1]) { c.tentativi = Number(c.tentativi) + 1; S.set('Codici', c); fail('code_invalid'); }
      if (consume) S.del('Codici', c);
    }
    const mailCode = (u, tipo, code) => env.mail(u.email,
      tipo === 'verifica' ? 'Codice di verifica / Verification code' : 'Recupero password / Password reset',
      'Ciao ' + u.nome + ',\n' + (tipo === 'verifica' ? 'il tuo codice di verifica è / your verification code is:' : 'il tuo codice per reimpostare la password è / your password reset code is:') +
      '\n\n    ' + code + '\n\nValido 30 minuti / Valid for 30 minutes. Se non sei stato tu, ignora questa email / If this was not you, ignore this email.');

    function register(d) {
      const nome = str(d.nome, 80), email = str(d.email, 120).toLowerCase(), citta = str(d.citta, 60), auth = String(d.auth || '');
      const pubkey = String(d.pubkey || ''), cpw = String(d.chiavePw || ''), crec = String(d.chiaveRec || '');
      if (nome.length < 2) fail('name_short');
      if (!okEmail(email)) fail('email_invalid');
      if (auth.length < 20 || !pubkey || !cpw || !crec || pubkey.length > 2000 || cpw.length > 6000 || crec.length > 6000) fail('bad_request');
      return S.lock(() => {
        const ex = find('Utenti', u => u.email === email);
        if (ex && ex.verificato) fail('email_taken');
        const code = issueCode(email, 'verifica'), salt = env.uuid();
        const u = Object.assign(ex || { id: env.uuid(), creato: env.now() }, { email, nome, citta, sale: salt, hash: hashPw(auth, salt), verificato: '', pubkey, chiave_pw: cpw, chiave_rec: crec });
        if (ex) S.set('Utenti', u); else S.add('Utenti', u);
        mailCode(u, 'verifica', code);
        return { pendente: true };
      });
    }
    function verifyEmail(d) {
      const email = str(d.email, 120).toLowerCase();
      return S.lock(() => {
        const u = find('Utenti', x => x.email === email);
        if (!u || u.verificato) fail('code_invalid');
        checkCode(email, 'verifica', d.codice, true);
        u.verificato = env.now(); S.set('Utenti', u);
        return { token: newSession(u.id), utente: pubUser(u, true) };
      });
    }
    function resendCode(d) {
      const email = str(d.email, 120).toLowerCase();
      return S.lock(() => {
        const u = find('Utenti', x => x.email === email);
        if (u && !u.verificato) mailCode(u, 'verifica', issueCode(email, 'verifica'));
        return {};
      });
    }
    function login(d) {
      const email = str(d.email, 120).toLowerCase(), key = 'f:' + email;
      const tries = Number((env.cache && env.cache.get(key)) || 0);
      if (tries >= 5) fail('too_many_attempts');
      const u = find('Utenti', x => x.email === email);
      if (!u || hashPw(String(d.auth || ''), u.sale) !== u.hash) {
        if (env.cache) env.cache.put(key, String(tries + 1), 600);
        fail('bad_credentials');
      }
      if (env.cache) env.cache.remove(key);
      if (!u.verificato) fail('email_not_verified');
      return S.lock(() => ({ token: newSession(u.id), utente: pubUser(u, true) }));
    }
    function requestReset(d) {
      const email = str(d.email, 120).toLowerCase();
      return S.lock(() => {   // risposta identica se l'account non esiste: non si scopre chi è iscritto
        const u = find('Utenti', x => x.email === email);
        if (u && u.verificato) { try { mailCode(u, 'reset', issueCode(email, 'reset')); } catch (e) { if (e.message !== 'code_wait') throw e; } }
        return {};
      });
    }
    function resetStart(d) {
      const email = str(d.email, 120).toLowerCase();
      checkCode(email, 'reset', d.codice, false);
      const u = find('Utenti', x => x.email === email);
      if (!u) fail('code_invalid');
      return { chiaveRec: u.chiave_rec, pubkey: u.pubkey };
    }
    function resetFinish(d) {
      const email = str(d.email, 120).toLowerCase(), auth = String(d.auth || ''), cpw = String(d.chiavePw || '');
      if (auth.length < 20 || !cpw || cpw.length > 6000) fail('bad_request');
      return S.lock(() => {
        const u = find('Utenti', x => x.email === email);
        if (!u) fail('code_invalid');
        checkCode(email, 'reset', d.codice, true);
        const salt = env.uuid();
        u.sale = salt; u.hash = hashPw(auth, salt); u.chiave_pw = cpw; u.verificato = u.verificato || env.now();
        if (d.pubkey) {   // nuova identità (senza codice di recupero): le vecchie chiavi dei tavoli non servono più
          if (!d.chiaveRec || String(d.pubkey).length > 2000 || String(d.chiaveRec).length > 6000) fail('bad_request');
          u.pubkey = String(d.pubkey); u.chiave_rec = String(d.chiaveRec);
          delMany('ChiaviEvento', all('ChiaviEvento').filter(k => k.utente_id === u.id));
        }
        S.set('Utenti', u);
        delMany('Sessioni', all('Sessioni').filter(x => x.utente_id === u.id));
        return {};
      });
    }
    function updateProfile(u, d) {
      const nome = str(d.nome, 80); if (nome.length < 2) fail('name_short');
      return S.lock(() => { u.nome = nome; u.citta = str(d.citta, 60); S.set('Utenti', u); return { utente: pubUser(u, true) }; });
    }

    /* ----- giochi ----- */
    const gameView = g => ({
      id: g.id, bggId: g.bgg_id ? String(g.bgg_id) : null, titolo: g.titolo, anno: Number(g.anno) || null,
      giocatoriMin: Number(g.giocatori_min) || null, giocatoriMax: Number(g.giocatori_max) || null, durata: Number(g.durata) || null,
      eta: Number(g.eta) || null, categorie: g.categorie ? String(g.categorie).split('|') : [], copertina: g.copertina || '', voto: Number(g.voto) || null
    });
    /** Prepara (senza salvare) il gioco: se manca, scarica i dati da BGG e la copertina. Fuori dal lock perché lento. */
    function prepareGame(d) {
      if (d.bggId) {
        const id = String(d.bggId).replace(/\D/g, '');
        const ex = find('Giochi', g => String(g.bgg_id) === id);
        if (ex) return ex;
        const t = env.bgg && env.bgg.enabled ? env.bgg.thing(id) : null;
        if (!t) fail('bgg_unavailable');
        let cover = ''; try { if (t.immagineUrl) cover = env.saveCover(t.immagineUrl) || ''; } catch (e) { cover = ''; }
        return {
          id: env.uuid(), bgg_id: id, titolo: str(t.titolo, 150), anno: t.anno || '', descrizione: str(t.descrizione, 2500),
          giocatori_min: t.giocatoriMin || '', giocatori_max: t.giocatoriMax || '', durata: t.durata || '', eta: t.eta || '',
          categorie: (t.categorie || []).slice(0, 6).join('|'), copertina: cover, voto: t.voto ? Math.round(t.voto * 10) / 10 : '', creato: env.now()
        };
      }
      const m = d.manuale || {}, titolo = str(m.titolo, 150);
      if (!titolo) fail('title_required');
      const ex = find('Giochi', g => !g.bgg_id && norm(g.titolo) === norm(titolo));
      if (ex) return ex;
      return {
        id: env.uuid(), bgg_id: '', titolo, anno: posInt(m.anno), descrizione: str(m.descrizione, 2500), giocatori_min: posInt(m.giocatoriMin),
        giocatori_max: posInt(m.giocatoriMax), durata: posInt(m.durata), eta: posInt(m.eta), categorie: str(m.categoria, 40), copertina: '', voto: '', creato: env.now()
      };
    }
    function saveGame(g) {  // da chiamare dentro il lock
      const ex = g.bgg_id ? find('Giochi', x => String(x.bgg_id) === String(g.bgg_id)) : find('Giochi', x => x.id === g.id);
      if (ex) return ex;
      S.add('Giochi', g); return g;
    }
    function searchBgg(d) {
      const q = str(d.q, 80);
      if (q.length < 2) return { risultati: [] };
      if (!env.bgg || !env.bgg.enabled) fail('bgg_unavailable');
      return { risultati: env.bgg.search(q) };
    }

    /** Scheda di un gioco: dati, voto BGG, descrizione (tradotta in italiano al primo accesso e poi salvata) e copie prestabili. */
    function gameInfo(u, d) {
      const g = find('Giochi', x => x.id === String(d.id || ''));
      if (!g) fail('not_found');
      const it = String(d.lang || 'it') === 'it';
      let desc = g.descrizione || '';
      if (it && g.bgg_id && desc) {
        if (g.descrizione_it) desc = g.descrizione_it;
        else if (env.translate) {
          let tr = ''; try { tr = String(env.translate(desc) || '').trim(); } catch (e) { tr = ''; }
          if (tr) { desc = tr; S.lock(() => { const x = find('Giochi', y => y.id === g.id); if (x) { x.descrizione_it = tr; S.set('Giochi', x); } }); }
        }
      }
      const utenti = byId(all('Utenti')), occ = occupancy();
      const copie = all('Copie').filter(c => c.gioco_id === g.id && c.stato === 'prestito' && utenti[c.utente_id])
        .map(c => ({ id: c.id, proprietario: mini(utenti[c.utente_id]), mia: c.utente_id === u.id, note: c.note || '', creato: c.creato, occupato: occ[c.id] || [] }));
      const mia = all('Copie').find(c => c.gioco_id === g.id && c.utente_id === u.id);
      return { gioco: Object.assign(gameView(g), { descrizione: desc, tradotta: desc !== (g.descrizione || '') }), copie, miaPrivata: !!(mia && mia.stato !== 'prestito') };
    }

    /* ----- ludoteca personale ----- */
    const eff = p => { const late = p.stato === 'ritirata' && p.al < env.today(); return { dal: p.dal, al: late ? env.today() : p.al, late }; };
    function overlap(copiaId, dal, al, skip) {
      return all('Prestiti').some(p => p.copia_id === copiaId && p.id !== skip && BLOCK.includes(p.stato) && eff(p).dal <= al && dal <= eff(p).al);
    }
    function occupancy() {
      const t = env.today(), m = {};
      all('Prestiti').filter(p => BLOCK.includes(p.stato)).forEach(p => {
        const e = eff(p); if (e.al < t) return;
        (m[p.copia_id] = m[p.copia_id] || []).push({ dal: e.dal, al: e.al, stato: p.stato });
      });
      return m;
    }
    function addCopy(u, d) {
      const g0 = prepareGame(d);
      return S.lock(() => {
        const g = saveGame(g0);
        if (find('Copie', c => c.utente_id === u.id && c.gioco_id === g.id)) fail('dup_copy');
        const c = { id: env.uuid(), utente_id: u.id, gioco_id: g.id, stato: d.stato === 'privato' ? 'privato' : 'prestito', note: str(d.note, 200), creato: env.now() };
        S.add('Copie', c);
        return { id: c.id, gioco: gameView(g) };
      });
    }
    function myLibrary(u) {
      const giochi = byId(all('Giochi')), utenti = byId(all('Utenti'));
      const loans = all('Prestiti').filter(p => BLOCK.includes(p.stato));
      const mine = all('Copie').filter(c => c.utente_id === u.id);
      return {
        copie: mine.map(c => {
          const g = giochi[c.gioco_id]; if (!g) return null;
          const l = loans.filter(p => p.copia_id === c.id).sort((a, b) => (a.dal < b.dal ? -1 : 1))[0];
          return { id: c.id, stato: c.stato, note: c.note || '', creato: c.creato, gioco: gameView(g),
            prestito: l ? { id: l.id, stato: l.stato, dal: l.dal, al: l.al, con: mini(utenti[l.richiedente_id]) } : null };
        }).filter(Boolean).sort((a, b) => (a.creato < b.creato ? 1 : -1))
      };
    }
    function ownCopy(u, id) {
      const c = find('Copie', x => x.id === id);
      if (!c) fail('not_found');
      if (c.utente_id !== u.id) fail('forbidden');
      return c;
    }
    function setCopy(u, d) {
      return S.lock(() => {
        const c = ownCopy(u, d.id);
        if (d.stato) {
          const nuovo = d.stato === 'privato' ? 'privato' : 'prestito';
          if (nuovo === 'privato' && all('Prestiti').some(p => p.copia_id === c.id && BLOCK.includes(p.stato))) fail('active_loans');
          c.stato = nuovo;
        }
        if (d.note !== undefined) c.note = str(d.note, 200);
        S.set('Copie', c); return {};
      });
    }
    function removeCopy(u, d) {
      return S.lock(() => {
        const c = ownCopy(u, d.id);
        if (all('Prestiti').some(p => p.copia_id === c.id && BLOCK.includes(p.stato))) fail('active_loans');
        S.del('Copie', c); return {};
      });
    }

    /* ----- catalogo comune ----- */
    function catalogo(u) {
      const utenti = byId(all('Utenti')), occ = occupancy(), per = {};
      all('Copie').filter(c => c.stato === 'prestito').forEach(c => {
        const o = utenti[c.utente_id]; if (!o) return;
        (per[c.gioco_id] = per[c.gioco_id] || []).push({ id: c.id, proprietario: mini(o), mia: c.utente_id === u.id, note: c.note || '', creato: c.creato, occupato: occ[c.id] || [] });
      });
      const giochi = all('Giochi').filter(g => per[g.id]).map(g => {
        const copie = per[g.id];
        return Object.assign(gameView(g), { copie, aggiunto: copie.reduce((m, c) => (c.creato > m ? c.creato : m), '') });
      }).sort((a, b) => String(a.titolo).localeCompare(String(b.titolo), 'it'));
      return { giochi, prestiti: circolo(u), config: { maxGiorni: cfg.maxGiorni, maxAttive: cfg.maxAttive, bgg: !!(env.bgg && env.bgg.enabled) } };
    }

    /** Bacheca della home: prestiti in corso (confermati o ritirati) e conclusi negli ultimi 30 giorni. Visibile solo agli iscritti. */
    function circolo(u) {
      const copie = byId(all('Copie')), giochi = byId(all('Giochi')), utenti = byId(all('Utenti'));
      const taglio = new Date(Date.parse(env.now()) - 30 * 864e5).toISOString();
      const vista = p => {
        const c = copie[p.copia_id], g = c && giochi[c.gioco_id], pre = c && utenti[c.utente_id], ric = utenti[p.richiedente_id];
        if (!g || !pre || !ric) return null;
        return { id: p.id, gioco: { id: g.id, titolo: g.titolo, copertina: g.copertina || '' }, prestatore: mini(pre), richiedente: mini(ric), dal: p.dal, al: p.al,
          stato: p.stato, tardivo: p.stato === 'ritirata' && p.al < env.today(), mio: pre.id === u.id || ric.id === u.id, chiuso: p.aggiornato || '' };
      };
      const prest = all('Prestiti');
      return {
        inCorso: prest.filter(p => p.stato === 'confermata' || p.stato === 'ritirata').sort((a, b) => (a.al < b.al ? -1 : 1)).map(vista).filter(Boolean).slice(0, 30),
        conclusi: prest.filter(p => p.stato === 'restituita' && String(p.aggiornato || '') >= taglio).sort((a, b) => (a.aggiornato < b.aggiornato ? 1 : -1)).map(vista).filter(Boolean).slice(0, 12)
      };
    }

    /* ----- messaggi ----- */
    function post(canale, mittente, testo, tipo) {
      S.add('Messaggi', { id: env.uuid(), canale, mittente_id: mittente, testo: tipo === 'sys' ? str(testo, 1000) : String(testo).slice(0, 4000), tipo: tipo || 'txt', creato: env.now() });
    }
    function canAccess(u, canale) {
      if (canale.indexOf('dm:') === 0) return canale.split(':').slice(1).indexOf(u.id) >= 0;
      if (canale.indexOf('ev:') === 0) {
        const id = canale.slice(3), e = find('Eventi', x => x.id === id);
        return !!e && (e.creatore_id === u.id || !!find('Iscrizioni', i => i.evento_id === id && i.utente_id === u.id));
      }
      return false;
    }
    function markRead(u, canale) {
      S.lock(() => {
        const id = u.id + '|' + canale, r = find('Letture', x => x.id === id);
        if (r) { r.visto = env.now(); S.set('Letture', r); } else S.add('Letture', { id, utente_id: u.id, canale, visto: env.now() });
      });
    }
    function openDm(u, d) {
      const o = find('Utenti', x => x.id === d.userId);
      if (!o || o.id === u.id) fail('not_found');
      return { canale: dmChannel(u.id, o.id), altro: miniK(o) };
    }
    function chatGet(u, d) {
      const canale = String(d.canale || '');
      if (!canAccess(u, canale)) fail('forbidden');
      const incr = d.dopo !== undefined && d.dopo !== null;
      let rows = S.all('Messaggi', incr ? Number(d.dopo) + 1 : 2).filter(m => m.canale === canale);
      if (!incr) rows = rows.slice(-150);
      const utenti = byId(all('Utenti'));
      if (rows.length || !incr) markRead(u, canale);
      const meta = {};
      if (canale.indexOf('dm:') === 0) meta.altro = miniK(utenti[canale.split(':').slice(1).filter(x => x !== u.id)[0]]);
      else {
        const e = find('Eventi', x => x.id === canale.slice(3)), k = find('ChiaviEvento', x => x.evento_id === e.id && x.utente_id === u.id);
        meta.evento = { id: e.id, titolo: e.titolo };
        meta.membri = all('Iscrizioni').filter(i => i.evento_id === e.id).map(i => miniK(utenti[i.utente_id]));
        meta.chiave = k ? { chiave: k.chiave, da: k.da, daPubkey: (utenti[k.da] || {}).pubkey || '' } : null;
      }
      return {
        meta, ultimoRow: rows.length ? rows[rows.length - 1]._row : (incr ? Number(d.dopo) : 1),
        messaggi: rows.map(m => ({ id: m.id, row: m._row, mittente: mini(utenti[m.mittente_id]), mio: m.mittente_id === u.id, testo: m.testo, tipo: m.tipo || 'txt', creato: m.creato }))
      };
    }
    function chatSend(u, d) {
      const canale = String(d.canale || ''), testo = String(d.testo || '');
      if (!canAccess(u, canale)) fail('forbidden');
      if (!testo) fail('text_empty');
      if (testo.indexOf('e1:') !== 0) fail('encrypted_required');   // il server accetta solo messaggi già cifrati dal browser
      S.lock(() => post(canale, u.id, testo, 'txt'));
      return {};
    }
    function inbox(u) {
      const utenti = byId(all('Utenti')), eventi = byId(all('Eventi'));
      const miei = {}; all('Iscrizioni').filter(i => i.utente_id === u.id).forEach(i => { miei[i.evento_id] = 1; });
      Object.keys(eventi).forEach(id => { if (eventi[id].creatore_id === u.id) miei[id] = 1; });
      const letture = {}; all('Letture').filter(r => r.utente_id === u.id).forEach(r => { letture[r.canale] = r.visto; });
      const conv = {};
      all('Messaggi').forEach(m => {
        const c = m.canale; let ok = false;
        if (c.indexOf('dm:') === 0) ok = c.split(':').slice(1).indexOf(u.id) >= 0; else ok = !!miei[c.slice(3)];
        if (!ok) return;
        const x = conv[c] || (conv[c] = { canale: c, nonLetti: 0 });
        x.ultimo = { testo: m.testo, tipo: m.tipo || 'txt', creato: m.creato, mio: m.mittente_id === u.id, mittente: mini(utenti[m.mittente_id]) };
        if (m.mittente_id !== u.id && (!letture[c] || m.creato > letture[c])) x.nonLetti++;
      });
      const list = Object.keys(conv).map(c => {
        const x = conv[c];
        if (c.indexOf('dm:') === 0) { x.tipo = 'dm'; x.altro = miniK(utenti[c.split(':').slice(1).filter(i => i !== u.id)[0]]); x.titolo = x.altro.nome; }
        else { const e = eventi[c.slice(3)]; x.tipo = 'ev'; x.titolo = e ? e.titolo : '?'; x.quando = e ? e.quando : ''; }
        return x;
      }).sort((a, b) => (a.ultimo.creato < b.ultimo.creato ? 1 : -1));
      // tavoli in cui ho la chiave e ad altri iscritti manca: il mio browser la consegnerà (cifrata per loro)
      const iscr = all('Iscrizioni'), chiavi = all('ChiaviEvento'), mancanti = [];
      chiavi.filter(k => k.utente_id === u.id).forEach(mia => {
        const e = eventi[mia.evento_id]; if (!e || e.stato === 'annullato') return;
        const have = {}; chiavi.filter(k => k.evento_id === e.id).forEach(k => { have[k.utente_id] = 1; });
        const miss = iscr.filter(i => i.evento_id === e.id && !have[i.utente_id]).map(i => ({ id: i.utente_id, pubkey: (utenti[i.utente_id] || {}).pubkey || '' }));
        if (miss.length) mancanti.push({ evento: e.id, chiave: mia.chiave, daPubkey: (utenti[mia.da] || {}).pubkey || '', utenti: miss });
      });
      return { conversazioni: list, nonLetti: list.reduce((n, x) => n + x.nonLetti, 0), chiaviMancanti: mancanti };
    }

    /* ----- prestiti tra utenti ----- */
    function loanView(p, copie, giochi, utenti, altroId) {
      const c = copie[p.copia_id], g = c && giochi[c.gioco_id];
      return { id: p.id, gioco: g ? { id: g.id, titolo: g.titolo, copertina: g.copertina || '' } : { id: '', titolo: '?', copertina: '' },
        altro: mini(utenti[altroId]), dal: p.dal, al: p.al, stato: p.stato, note: p.note || '', creato: p.creato, tardivo: p.stato === 'ritirata' && p.al < env.today() };
    }
    function myLoans(u) {
      const copie = byId(all('Copie')), giochi = byId(all('Giochi')), utenti = byId(all('Utenti'));
      const prest = all('Prestiti').sort((a, b) => (a.dal < b.dal ? 1 : -1));
      return {
        ricevute: prest.filter(p => copie[p.copia_id] && copie[p.copia_id].utente_id === u.id).map(p => loanView(p, copie, giochi, utenti, p.richiedente_id)),
        inviate: prest.filter(p => p.richiedente_id === u.id).map(p => loanView(p, copie, giochi, utenti, copie[p.copia_id] && copie[p.copia_id].utente_id))
      };
    }
    function requestLoan(u, d) {
      const dal = String(d.dal || ''), al = String(d.al || '');
      if (!isDate(dal) || !isDate(al)) fail('dates_invalid');
      if (dal < env.today()) fail('date_past');
      if (al < dal) fail('return_before');
      if (nDays(dal, al) > cfg.maxGiorni) fail('too_long|' + cfg.maxGiorni);
      return S.lock(() => {
        const c = find('Copie', x => x.id === d.copiaId);
        if (!c) fail('not_found');
        if (c.utente_id === u.id) fail('own_copy');
        if (c.stato !== 'prestito') fail('not_lendable');
        if (all('Prestiti').filter(p => p.richiedente_id === u.id && BLOCK.includes(p.stato)).length >= cfg.maxAttive) fail('too_many_active|' + cfg.maxAttive);
        if (overlap(c.id, dal, al)) fail('overlap');
        const now = env.now(), p = { id: env.uuid(), copia_id: c.id, richiedente_id: u.id, dal, al, stato: 'richiesta', note: '', creato: now, aggiornato: now };
        S.add('Prestiti', p);
        const g = find('Giochi', x => x.id === c.gioco_id), o = find('Utenti', x => x.id === c.utente_id), canale = dmChannel(u.id, o.id);
        post(canale, u.id, '@@loan.req|' + g.titolo + '|' + dal + '|' + al, 'sys');
        env.mail(o.email, 'Nuova richiesta di prestito / New loan request', u.nome + ' → "' + g.titolo + '" (' + dal + ' → ' + al + ')');
        return { id: p.id, canale };
      });
    }
    const FLOW = {
      accept: { by: 'owner', from: ['richiesta'], to: 'confermata' },
      reject: { by: 'owner', from: ['richiesta', 'confermata'], to: 'rifiutata' },
      pickup: { by: 'owner', from: ['confermata'], to: 'ritirata' },
      return: { by: 'owner', from: ['ritirata'], to: 'restituita' },
      cancel: { by: 'borrower', from: ['richiesta', 'confermata'], to: 'annullata' }
    };
    function loanAction(u, d) {
      const f = FLOW[d.azione]; if (!f) fail('bad_state');
      return S.lock(() => {
        const p = find('Prestiti', x => x.id === d.id); if (!p) fail('not_found');
        const c = find('Copie', x => x.id === p.copia_id); if (!c) fail('not_found');
        const role = c.utente_id === u.id ? 'owner' : (p.richiedente_id === u.id ? 'borrower' : '');
        if (role !== f.by) fail('forbidden');
        if (f.from.indexOf(p.stato) < 0) fail('bad_state');
        p.stato = f.to; p.aggiornato = env.now(); S.set('Prestiti', p);
        const g = find('Giochi', x => x.id === c.gioco_id), otherId = role === 'owner' ? p.richiedente_id : c.utente_id;
        post(dmChannel(c.utente_id, p.richiedente_id), u.id, '@@loan.' + f.to + '|' + g.titolo + '|' + p.dal + '|' + p.al, 'sys');
        const other = find('Utenti', x => x.id === otherId);
        if (other) env.mail(other.email, 'Aggiornamento prestito / Loan update', '"' + g.titolo + '": ' + f.to);
        return {};
      });
    }

    /* ----- eventi (tavoli) ----- */
    function eventsList(u, d) {
      const utenti = byId(all('Utenti')), giochi = byId(all('Giochi')), iscr = all('Iscrizioni'), t = env.today();
      const q = norm(d && d.citta);
      return {
        eventi: all('Eventi').filter(e => e.stato !== 'annullato' && String(e.quando).slice(0, 10) >= t && (!q || norm(e.citta).indexOf(q) >= 0 || norm(e.luogo).indexOf(q) >= 0))
          .sort((a, b) => (a.quando < b.quando ? -1 : 1)).map(e => {
            const part = iscr.filter(i => i.evento_id === e.id).map(i => mini(utenti[i.utente_id])), g = giochi[e.gioco_id];
            return { id: e.id, titolo: e.titolo, titoloGioco: e.titolo_gioco, gioco: g ? { id: g.id, titolo: g.titolo, copertina: g.copertina || '' } : null,
              luogo: e.luogo, indirizzo: e.indirizzo || '', citta: e.citta, quando: e.quando, posti: Number(e.posti), descrizione: e.descrizione || '', organizzatore: mini(utenti[e.creatore_id]),
              partecipanti: part, io: part.some(p => p.id === u.id), mio: e.creatore_id === u.id };
          })
      };
    }
    function eventCreate(u, d) {
      const luogo = str(d.luogo, 120), quando = String(d.quando || ''), posti = parseInt(d.posti, 10);
      if (!luogo) fail('place_required');
      const indirizzo = str(d.indirizzo, 160); if (indirizzo.length < 5) fail('address_required');
      if (!isDateTime(quando)) fail('dates_invalid');
      if (quando < env.nowLocal()) fail('event_past');
      if (!(posti >= 1 && posti <= 20)) fail('seats_invalid');
      const chiave = String(d.chiave || '');
      if (!chiave || chiave.length > 2000) fail('bad_request');
      let g0 = null;
      if (d.bggId || (d.manuale && d.manuale.titolo)) g0 = prepareGame(d);
      else if (d.giocoId) g0 = find('Giochi', x => x.id === d.giocoId);
      const titoloGioco = g0 ? g0.titolo : str(d.titoloGioco, 150);
      if (!titoloGioco) fail('title_required');
      return S.lock(() => {
        const g = g0 ? saveGame(g0) : null;
        const e = { id: env.uuid(), creatore_id: u.id, gioco_id: g ? g.id : '', titolo_gioco: titoloGioco, titolo: str(d.titolo, 100) || titoloGioco, luogo, indirizzo,
          citta: str(d.citta, 60) || u.citta || '', quando, posti, descrizione: str(d.descrizione, 600), stato: 'aperto', creato: env.now() };
        S.add('Eventi', e);
        S.add('Iscrizioni', { id: env.uuid(), evento_id: e.id, utente_id: u.id, creato: env.now() });
        S.add('ChiaviEvento', { id: e.id + '|' + u.id, evento_id: e.id, utente_id: u.id, chiave, da: u.id, creato: env.now() });
        return { id: e.id };
      });
    }
    /** Modifica di un tavolo: solo l'organizzatore. I partecipanti vengono avvisati in chat (e per email se cambiano data o luogo). */
    function eventUpdate(u, d) {
      const posti = parseInt(d.posti, 10), luogo = str(d.luogo, 120), indirizzo = str(d.indirizzo, 160), quando = String(d.quando || '');
      if (!luogo) fail('place_required');
      if (indirizzo.length < 5) fail('address_required');
      if (!isDateTime(quando)) fail('dates_invalid');
      if (!(posti >= 1 && posti <= 20)) fail('seats_invalid');
      let g0 = null;
      if (d.bggId || (d.manuale && d.manuale.titolo)) g0 = prepareGame(d);
      else if (d.giocoId) { g0 = find('Giochi', x => x.id === d.giocoId); if (!g0) fail('not_found'); }
      return S.lock(() => {
        const e = openEvent(d.id);
        if (e.creatore_id !== u.id) fail('forbidden');
        if (String(e.quando) < env.nowLocal()) fail('event_past');
        if (quando !== String(e.quando) && quando < env.nowLocal()) fail('event_past');
        const part = all('Iscrizioni').filter(i => i.evento_id === e.id);
        if (posti < part.length) fail('seats_below_joined|' + part.length);
        const cambiato = quando !== String(e.quando) || luogo !== e.luogo || indirizzo !== (e.indirizzo || '') || str(d.citta, 60) !== (e.citta || '');
        if (g0) { const g = saveGame(g0); e.gioco_id = g.id; e.titolo_gioco = g.titolo; }
        e.titolo = str(d.titolo, 100) || e.titolo_gioco; e.luogo = luogo; e.indirizzo = indirizzo; e.citta = str(d.citta, 60) || e.citta;
        e.quando = quando; e.posti = posti; e.descrizione = str(d.descrizione, 600);
        S.set('Eventi', e);
        post('ev:' + e.id, u.id, '@@ev.updated|' + e.titolo, 'sys');
        if (cambiato) {
          const utenti = byId(all('Utenti'));
          part.filter(i => i.utente_id !== u.id).forEach(i => { const p = utenti[i.utente_id]; if (p) env.mail(p.email, 'Tavolo modificato / Event updated', e.titolo + ': ' + e.quando.replace('T', ' ') + ' — ' + e.luogo + ', ' + e.indirizzo); });
        }
        return {};
      });
    }
    function openEvent(id) {
      const e = find('Eventi', x => x.id === id);
      if (!e) fail('not_found');
      if (e.stato === 'annullato') fail('event_cancelled');
      return e;
    }
    function eventJoin(u, d) {
      return S.lock(() => {
        const e = openEvent(d.id);
        if (String(e.quando) < env.nowLocal()) fail('event_past');
        const list = all('Iscrizioni').filter(i => i.evento_id === e.id);
        if (list.some(i => i.utente_id === u.id)) fail('already_joined');
        if (list.length >= Number(e.posti)) fail('event_full');
        S.add('Iscrizioni', { id: env.uuid(), evento_id: e.id, utente_id: u.id, creato: env.now() });
        post('ev:' + e.id, u.id, '@@ev.joined|' + u.nome, 'sys');
        return {};
      });
    }
    function eventLeave(u, d) {
      return S.lock(() => {
        const e = openEvent(d.id);
        if (e.creatore_id === u.id) fail('cant_leave_own');
        const i = find('Iscrizioni', x => x.evento_id === e.id && x.utente_id === u.id);
        if (!i) fail('not_member');
        S.del('Iscrizioni', i);
        delMany('ChiaviEvento', all('ChiaviEvento').filter(k => k.evento_id === e.id && k.utente_id === u.id));
        post('ev:' + e.id, u.id, '@@ev.left|' + u.nome, 'sys');
        return {};
      });
    }
    function eventCancel(u, d) {
      return S.lock(() => {
        const e = openEvent(d.id);
        if (e.creatore_id !== u.id) fail('forbidden');
        post('ev:' + e.id, u.id, '@@ev.cancelled|' + e.titolo, 'sys');
        const utenti = byId(all('Utenti'));
        all('Iscrizioni').filter(i => i.evento_id === e.id && i.utente_id !== u.id).forEach(i => {
          const p = utenti[i.utente_id]; if (p) env.mail(p.email, 'Tavolo annullato / Event cancelled', e.titolo + ' (' + e.quando + ')');
        });
        e.stato = 'annullato'; S.set('Eventi', e);
        return {};
      });
    }

    function eventKeys(u, d) {
      return S.lock(() => {
        const e = openEvent(d.evento);
        if (!find('ChiaviEvento', k => k.evento_id === e.id && k.utente_id === u.id)) fail('forbidden');
        const membri = all('Iscrizioni').filter(i => i.evento_id === e.id).map(i => i.utente_id);
        (d.chiavi || []).slice(0, 40).forEach(x => {
          const blob = String(x.chiave || '');
          if (membri.indexOf(x.utenteId) < 0 || !blob || blob.length > 2000) return;
          if (find('ChiaviEvento', k => k.evento_id === e.id && k.utente_id === x.utenteId)) return;   // non si sovrascrive mai
          S.add('ChiaviEvento', { id: e.id + '|' + x.utenteId, evento_id: e.id, utente_id: x.utenteId, chiave: blob, da: u.id, creato: env.now() });
        });
        return {};
      });
    }

    /* ----- recensioni: solo dopo uno scambio concluso o un tavolo confermato da entrambi ----- */
    const stats = list => { const n = list.length; return { n, media: n ? Math.round(list.reduce((a, r) => a + Number(r.voto), 0) / n * 10) / 10 : 0 }; };
    function pastEvent(e) { return e.stato !== 'annullato' && String(e.quando) <= env.nowLocal(); }
    function eventConfirm(u, d) {
      return S.lock(() => {
        const e = find('Eventi', x => x.id === d.id); if (!e) fail('not_found');
        if (e.stato === 'annullato') fail('event_cancelled');
        if (!find('Iscrizioni', i => i.evento_id === e.id && i.utente_id === u.id)) fail('not_member');
        if (!pastEvent(e)) fail('event_not_started');
        if (!find('Presenze', p => p.evento_id === e.id && p.utente_id === u.id)) S.add('Presenze', { id: e.id + '|' + u.id, evento_id: e.id, utente_id: u.id, creato: env.now() });
        return {};
      });
    }
    function reviewables(u) {
      const copie = byId(all('Copie')), giochi = byId(all('Giochi')), utenti = byId(all('Utenti')), eventi = all('Eventi'), iscr = all('Iscrizioni');
      const done = {}; all('Recensioni').filter(r => r.autore_id === u.id).forEach(r => { done[r.tipo + '|' + r.rif_id + '|' + r.destinatario_id] = 1; });
      const pres = {}; all('Presenze').forEach(p => { pres[p.evento_id + '|' + p.utente_id] = 1; });
      const prestiti = [];
      all('Prestiti').filter(p => p.stato === 'restituita').forEach(p => {
        const c = copie[p.copia_id]; if (!c) return;
        const owner = c.utente_id, mine = u.id === owner || u.id === p.richiedente_id; if (!mine) return;
        const altroId = u.id === owner ? p.richiedente_id : owner, g = giochi[c.gioco_id];
        prestiti.push({ rif: p.id, giocoId: g ? g.id : '', titolo: g ? g.titolo : '?', copertina: g ? g.copertina || '' : '', dal: p.dal, al: p.al, altro: mini(utenti[altroId]), ruoloAltro: u.id === owner ? 'richiedente' : 'prestatore', fatto: !!done['prestito|' + p.id + '|' + altroId] });
      });
      const tavoli = [];
      eventi.filter(e => pastEvent(e) && iscr.some(i => i.evento_id === e.id && i.utente_id === u.id)).sort((a, b) => (a.quando < b.quando ? 1 : -1)).forEach(e => {
        tavoli.push({ rif: e.id, titolo: e.titolo, quando: e.quando, luogo: e.luogo, ioConfermato: !!pres[e.id + '|' + u.id],
          altri: iscr.filter(i => i.evento_id === e.id && i.utente_id !== u.id).map(i => Object.assign(mini(utenti[i.utente_id]), { ruoloAltro: i.utente_id === e.creatore_id ? 'organizzatore' : 'partecipante', confermato: !!pres[e.id + '|' + i.utente_id], fatto: !!done['tavolo|' + e.id + '|' + i.utente_id] })) });
      });
      const daFare = prestiti.filter(x => !x.fatto).length + tavoli.reduce((n, t) => n + (t.ioConfermato ? t.altri.filter(a => a.confermato && !a.fatto).length : 0), 0);
      const daConfermare = tavoli.filter(t => !t.ioConfermato).length;
      return { prestiti, tavoli, daFare, daConfermare };
    }
    function reviewCreate(u, d) {
      const tipo = String(d.tipo || ''), rif = String(d.rif || ''), dest = String(d.destinatario || ''), voto = parseInt(d.voto, 10), testo = str(d.testo, 500);
      if (!(voto >= 1 && voto <= 5)) fail('rating_invalid');
      if (dest === u.id) fail('forbidden');
      return S.lock(() => {
        let ruolo, titolo;
        if (tipo === 'prestito') {
          const p = find('Prestiti', x => x.id === rif); if (!p) fail('not_found');
          const c = find('Copie', x => x.id === p.copia_id), owner = c && c.utente_id;
          if (p.stato !== 'restituita') fail('not_confirmed');
          if (!((u.id === owner && dest === p.richiedente_id) || (u.id === p.richiedente_id && dest === owner))) fail('forbidden');
          ruolo = dest === owner ? 'prestatore' : 'richiedente'; const g = find('Giochi', x => x.id === c.gioco_id); titolo = g ? g.titolo : '';
        } else if (tipo === 'tavolo') {
          const e = find('Eventi', x => x.id === rif); if (!e) fail('not_found');
          if (!pastEvent(e)) fail('event_not_started');
          const mem = x => !!find('Iscrizioni', i => i.evento_id === e.id && i.utente_id === x), conf = x => !!find('Presenze', p => p.evento_id === e.id && p.utente_id === x);
          if (!mem(u.id) || !mem(dest)) fail('forbidden');
          if (!conf(u.id) || !conf(dest)) fail('not_confirmed');
          ruolo = dest === e.creatore_id ? 'organizzatore' : 'partecipante'; titolo = e.titolo;
        } else fail('bad_request');
        if (find('Recensioni', r => r.tipo === tipo && r.rif_id === rif && r.autore_id === u.id && r.destinatario_id === dest)) fail('already_reviewed');
        S.add('Recensioni', { id: env.uuid(), tipo, rif_id: rif, titolo, autore_id: u.id, destinatario_id: dest, ruolo, voto, testo, creato: env.now() });
        return {};
      });
    }
    function userProfile(u, d) {
      const t = find('Utenti', x => x.id === d.id && x.verificato); if (!t) fail('not_found');
      const utenti = byId(all('Utenti')), rec = all('Recensioni').filter(r => r.destinatario_id === t.id).sort((a, b) => (a.creato < b.creato ? 1 : -1));
      const per = {}; ['prestatore', 'richiedente', 'organizzatore', 'partecipante'].forEach(r => { per[r] = stats(rec.filter(x => x.ruolo === r)); });
      const copie = byId(all('Copie'));
      const scambi = all('Prestiti').filter(p => p.stato === 'restituita' && (p.richiedente_id === t.id || (copie[p.copia_id] || {}).utente_id === t.id)).length;
      const tavoli = all('Presenze').filter(p => p.utente_id === t.id).length;
      return { utente: { id: t.id, nome: t.nome, citta: t.citta || '', dal: String(t.creato).slice(0, 10), io: t.id === u.id, avatar: t.avatar || '' }, meeples: Object.assign(meeples(t.id), { regole: PUNTI, livelli: LIVELLI }), stats: Object.assign(stats(rec), { per, scambi, tavoli }),
        recensioni: rec.map(r => ({ id: r.id, tipo: r.tipo, ruolo: r.ruolo, voto: Number(r.voto), testo: r.testo || '', titolo: r.titolo || '', creato: r.creato, autore: mini(utenti[r.autore_id]) })) };
    }

    /* ----- meeples: punti simbolici di partecipazione (nessun valore economico), calcolati dai dati ----- */
    const PUNTI = { prestatore: 30, richiedente: 15, puntuale: 5, organizzatore: 20, partecipante: 10, recensione: 5, ricevuta: 5, gioco: 2, maxGiochi: 10 };
    const LIVELLI = [['Novizio', 0], ['Apprendista', 60], ['Giocatore', 150], ['Maestro di tavolo', 350], ['Leggenda del loop', 700]];
    function meeples(id) {
      const copie = byId(all('Copie')), pres = all('Presenze'), dett = { prestatore: 0, richiedente: 0, puntuale: 0, organizzatore: 0, partecipante: 0, recensione: 0, ricevuta: 0, gioco: 0 };
      all('Prestiti').filter(p => p.stato === 'restituita').forEach(p => {
        const c = copie[p.copia_id]; if (!c) return;
        if (c.utente_id === id) dett.prestatore += PUNTI.prestatore;
        else if (p.richiedente_id === id) { dett.richiedente += PUNTI.richiedente; if (String(p.aggiornato).slice(0, 10) <= p.al) dett.puntuale += PUNTI.puntuale; }
      });
      const eventi = byId(all('Eventi'));
      pres.filter(p => p.utente_id === id).forEach(p => {   // vale solo se almeno un'altra persona ha confermato lo stesso tavolo
        const e = eventi[p.evento_id]; if (!e || e.stato === 'annullato') return;
        if (!pres.some(x => x.evento_id === p.evento_id && x.utente_id !== id)) return;
        if (e.creatore_id === id) dett.organizzatore += PUNTI.organizzatore; else dett.partecipante += PUNTI.partecipante;
      });
      const rec = all('Recensioni');
      dett.recensione = rec.filter(r => r.autore_id === id).length * PUNTI.recensione;
      dett.ricevuta = rec.filter(r => r.destinatario_id === id && Number(r.voto) >= 4).length * PUNTI.ricevuta;
      dett.gioco = Math.min(PUNTI.maxGiochi, all('Copie').filter(c => c.utente_id === id && c.stato === 'prestito').length) * PUNTI.gioco;
      const tot = Object.keys(dett).reduce((a, k) => a + dett[k], 0);
      let li = 0; LIVELLI.forEach((l, i) => { if (tot >= l[1]) li = i; });
      const next = LIVELLI[li + 1];
      return { totale: tot, livello: li, nome: LIVELLI[li][0], da: LIVELLI[li][1], prossimo: next ? { nome: next[0], soglia: next[1] } : null, dettaglio: dett };
    }
    function setAvatar(u, d) {
      const img = String(d.img || '');
      if (img && (img.length > 45000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(img))) fail('image_invalid');
      return S.lock(() => { u.avatar = img; S.set('Utenti', u); return { utente: pubUser(u, true) }; });
    }
    function deleteAccount(u, d) {
      if (hashPw(String(d.auth || ''), u.sale) !== u.hash) fail('bad_credentials');
      return S.lock(() => {
        const copie = all('Copie').filter(c => c.utente_id === u.id), mie = {}; copie.forEach(c => { mie[c.id] = 1; });
        const pr = all('Prestiti').filter(p => mie[p.copia_id] || p.richiedente_id === u.id);
        if (pr.some(p => p.stato === 'confermata' || p.stato === 'ritirata')) fail('active_loans');
        delMany('Prestiti', pr); delMany('Copie', copie);
        all('Eventi').filter(e => e.creatore_id === u.id).forEach(e => {
          if (e.stato !== 'annullato' && !pastEvent(e)) { e.stato = 'annullato'; }
          e.creatore_id = ''; S.set('Eventi', e);
        });
        delMany('Iscrizioni', all('Iscrizioni').filter(i => i.utente_id === u.id));
        delMany('Presenze', all('Presenze').filter(i => i.utente_id === u.id));
        delMany('ChiaviEvento', all('ChiaviEvento').filter(k => k.utente_id === u.id));
        delMany('Messaggi', all('Messaggi').filter(m => m.mittente_id === u.id || (m.canale.indexOf('dm:') === 0 && m.canale.split(':').slice(1).indexOf(u.id) >= 0)));
        delMany('Letture', all('Letture').filter(r => r.utente_id === u.id || (r.canale.indexOf('dm:') === 0 && r.canale.split(':').slice(1).indexOf(u.id) >= 0)));
        delMany('Recensioni', all('Recensioni').filter(r => r.destinatario_id === u.id));
        all('Recensioni').filter(r => r.autore_id === u.id).forEach(r => { r.autore_id = ''; S.set('Recensioni', r); });
        delMany('Codici', all('Codici').filter(c => String(c.id).indexOf(u.email + '|') === 0));
        delMany('Sessioni', all('Sessioni').filter(x => x.utente_id === u.id));
        S.del('Utenti', find('Utenti', x => x.id === u.id));
        return {};
      });
    }

    /* ----- richieste cumulative (una sola chiamata invece di 4-5) ----- */
    function bootstrap(u, d) {
      const l = myLoans(u), r = reviewables(u);
      return Object.assign({ utente: pubUser(u, true), eventi: eventsList(u, {}).eventi, inbox: inbox(u),
        pending: l.ricevute.filter(x => x.stato === 'richiesta').length, revTodo: r.daFare + r.daConfermare }, catalogo(u));
    }
    function counts(u) {
      const l = myLoans(u), r = reviewables(u);
      return { pending: l.ricevute.filter(x => x.stato === 'richiesta').length, revTodo: r.daFare + r.daConfermare };
    }
    function mineAll(u) {
      const l = myLoans(u), r = reviewables(u);
      return { copie: myLibrary(u).copie, loans: l, rev: r, pending: l.ricevute.filter(x => x.stato === 'richiesta').length, revTodo: r.daFare + r.daConfermare };
    }

    /* ----- instradamento ----- */
    function handle(d) {
      d = d || {}; clearMemo();
      switch (d.action) {
        case 'register': return register(d);
        case 'verifyEmail': return verifyEmail(d);
        case 'resendCode': return resendCode(d);
        case 'login': return login(d);
        case 'requestReset': return requestReset(d);
        case 'resetStart': return resetStart(d);
        case 'resetFinish': return resetFinish(d);
      }
      const u = userFrom(d.token);
      if (!u) fail('session_expired');
      switch (d.action) {
        case 'me': return { utente: pubUser(u, true) };
        case 'logout': S.lock(() => { const s = find('Sessioni', x => x.token === d.token); if (s) S.del('Sessioni', s); }); return {};
        case 'updateProfile': return updateProfile(u, d);
        case 'bootstrap': return bootstrap(u, d);
        case 'mineAll': return mineAll(u);
        case 'counts': return counts(u);
        case 'gameInfo': return gameInfo(u, d);
        case 'catalogo': return catalogo(u);
        case 'searchBgg': return searchBgg(d);
        case 'addCopy': return addCopy(u, d);
        case 'myLibrary': return myLibrary(u);
        case 'setCopy': return setCopy(u, d);
        case 'removeCopy': return removeCopy(u, d);
        case 'requestLoan': return requestLoan(u, d);
        case 'myLoans': return myLoans(u);
        case 'loanAction': return loanAction(u, d);
        case 'inbox': return inbox(u);
        case 'openDm': return openDm(u, d);
        case 'chatGet': return chatGet(u, d);
        case 'chatSend': return chatSend(u, d);
        case 'events': return eventsList(u, d);
        case 'eventCreate': return eventCreate(u, d);
        case 'eventJoin': return eventJoin(u, d);
        case 'eventLeave': return eventLeave(u, d);
        case 'eventCancel': return eventCancel(u, d);
        case 'eventUpdate': return eventUpdate(u, d);
        case 'eventKeys': return eventKeys(u, d);
        case 'eventConfirm': return eventConfirm(u, d);
        case 'reviewables': return reviewables(u);
        case 'reviewCreate': return reviewCreate(u, d);
        case 'setAvatar': return setAvatar(u, d);
        case 'deleteAccount': return deleteAccount(u, d);
        case 'userProfile': return userProfile(u, d);
      }
      return fail('unknown_action');
    }
    return { handle };
  }

  root.Ludoteca = { TABLES, createApi, sha256 };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Ludoteca;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* ============================================================================
 * Adapter Google Apps Script: Fogli Google = database, Drive = copertine,
 * BoardGameGeek = dati dei giochi. La logica è in core.js (sopra, nello stesso file).
 * ========================================================================== */

const NOME_SITO = 'GAMELOOP';
const BGG = 'https://boardgamegeek.com/xmlapi2/';

/** Da eseguire UNA volta dall'editor: crea schede, cartella copertine e impostazioni. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(Ludoteca.TABLES).forEach(function (name) {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name), cols = Ludoteca.TABLES[name];
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, 1, sh.getMaxRows() - 1, cols.length).setNumberFormat('@');
  });
  ss.getSheets().forEach(function (sh) { if (!Ludoteca.TABLES[sh.getName()] && ss.getSheets().length > 1) ss.deleteSheet(sh); });
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('MAX_GIORNI')) p.setProperty('MAX_GIORNI', '14');
  if (!p.getProperty('MAX_ATTIVE')) p.setProperty('MAX_ATTIVE', '3');
  if (!p.getProperty('FOLDER_ID')) p.setProperty('FOLDER_ID', DriveApp.createFolder(NOME_SITO + ' - copertine').getId());
  if (!p.getProperty('BGG_TOKEN')) Logger.log('ATTENZIONE: manca BGG_TOKEN (Impostazioni progetto > Proprietà dello script). Senza, i giochi si aggiungono solo a mano.');
  Logger.log('Setup completato.');
}

function doGet() { return ContentService.createTextOutput(NOME_SITO + ' API attiva'); }

function doPost(e) {
  let out;
  try {
    out = { ok: true, data: api_().handle(JSON.parse(e.postData.contents)) };
  } catch (err) {
    out = { ok: false, error: String(err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- storage su Fogli ---------- */

function fmtCell_(col, v) {
  if (v instanceof Date) {
    const tz = Session.getScriptTimeZone();
    return Utilities.formatDate(v, tz, col === 'quando' ? "yyyy-MM-dd'T'HH:mm" : (col === 'dal' || col === 'al') ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss");
  }
  return v;
}
let ss_ = null;
function sheet_(name) { if (!ss_) ss_ = SpreadsheetApp.getActiveSpreadsheet(); return ss_.getSheetByName(name); }
function rowOf_(table, o) { return Ludoteca.TABLES[table].map(function (c) { return o[c] === undefined || o[c] === null ? '' : o[c]; }); }

const store_ = {
  all: function (table, from) {
    const sh = sheet_(table), cols = Ludoteca.TABLES[table], last = sh.getLastRow(), start = Math.max(2, from || 2);
    if (last < start) return [];
    return sh.getRange(start, 1, last - start + 1, cols.length).getValues().map(function (r, i) {
      const o = { _row: start + i };
      cols.forEach(function (c, j) { o[c] = fmtCell_(c, r[j]); });
      return o;
    });
  },
  add: function (table, o) { sheet_(table).appendRow(rowOf_(table, o)); },
  set: function (table, o) { sheet_(table).getRange(o._row, 1, 1, Ludoteca.TABLES[table].length).setValues([rowOf_(table, o)]); },
  del: function (table, o) { sheet_(table).deleteRow(o._row); },
  lock: function (fn) {
    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    try { return fn(); } finally { lock.releaseLock(); }
  }
};

/* ---------- BoardGameGeek ---------- */

function bggToken_() { return PropertiesService.getScriptProperties().getProperty('BGG_TOKEN'); }

function bggGet_(path) {
  for (let i = 0; i < 3; i++) {
    const r = UrlFetchApp.fetch(BGG + path, { headers: { Authorization: 'Bearer ' + bggToken_() }, muteHttpExceptions: true });
    const code = r.getResponseCode();
    if (code === 200) return XmlService.parse(r.getContentText()).getRootElement();
    if (code === 202 || code === 429) { Utilities.sleep(1500); continue; }  // BGG: "riprova tra poco"
    throw new Error('bgg_unavailable');
  }
  throw new Error('bgg_unavailable');
}
function attr_(el, name, def) { const a = el && el.getAttribute(name); return a ? a.getValue() : (def === undefined ? '' : def); }
function child_(el, name) { return el.getChild(name); }
function decodeHtml_(s) {
  return String(s || '')
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(Number(n)); })
    .replace(/&#x([0-9a-f]+);/gi, function (m, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n').trim();
}
function parseThing_(item) {
  const names = item.getChildren('name'), prim = names.filter(function (n) { return attr_(n, 'type') === 'primary'; })[0] || names[0];
  const txt = function (n) { const c = child_(item, n); return c ? c.getText() : ''; };
  const cats = item.getChildren('link').filter(function (l) { return attr_(l, 'type') === 'boardgamecategory'; }).map(function (l) { return attr_(l, 'value'); });
  const avg = item.getChild('statistics') ? attr_(item.getChild('statistics').getChild('ratings').getChild('average'), 'value', '') : '';
  const num = function (n) { const v = parseInt(attr_(child_(item, n), 'value', ''), 10); return v > 0 ? v : ''; };
  return {
    bggId: attr_(item, 'id'), titolo: decodeHtml_(attr_(prim, 'value')), anno: num('yearpublished'), descrizione: decodeHtml_(txt('description')),
    giocatoriMin: num('minplayers'), giocatoriMax: num('maxplayers'), durata: num('playingtime') || num('maxplaytime'), eta: num('minage'),
    categorie: cats, voto: parseFloat(avg) || 0, immagineUrl: txt('image').trim(), thumb: txt('thumbnail').trim()
  };
}
const bgg_ = {
  get enabled() { return !!bggToken_(); },
  search: function (q) {
    const cache = CacheService.getScriptCache(), key = 'bs:' + Utilities.base64EncodeWebSafe(q.toLowerCase()).slice(0, 80), hit = cache.get(key);
    if (hit) return JSON.parse(hit);
    const items = bggGet_('search?type=boardgame&query=' + encodeURIComponent(q)).getChildren('item').slice(0, 8);
    if (!items.length) return [];
    const ids = items.map(function (i) { return attr_(i, 'id'); });
    const det = bggGet_('thing?id=' + ids.join(',')).getChildren('item').map(parseThing_);
    const res = det.map(function (t) { return { bggId: t.bggId, titolo: t.titolo, anno: t.anno, thumb: t.thumb }; });
    cache.put(key, JSON.stringify(res), 6 * 3600);
    return res;
  },
  thing: function (id) {
    const items = bggGet_('thing?stats=1&id=' + encodeURIComponent(id)).getChildren('item');
    return items.length ? parseThing_(items[0]) : null;
  }
};

/** Scarica l'immagine di copertina e la salva nella cartella Drive: il sito non dipende più da BGG. */
function saveCover_(url) {
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return '';
  const f = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'))
    .createFile(r.getBlob().setName('copertina-' + Date.now()));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'drive:' + f.getId();
}

/* ---------- ambiente per il nucleo ---------- */

function api_() {
  const p = PropertiesService.getScriptProperties().getProperties(), tz = Session.getScriptTimeZone();
  return Ludoteca.createApi({
    store: store_,
    now: function () { return new Date().toISOString(); },
    today: function () { return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'); },
    nowLocal: function () { return Utilities.formatDate(new Date(), tz, "yyyy-MM-dd'T'HH:mm"); },
    uuid: function () { return Utilities.getUuid(); },
    code: function () { return String(100000 + (parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 900000)); },
    cache: CacheService.getScriptCache(),
    mail: function (to, subject, body) {
      try { MailApp.sendEmail({ to: to, subject: '[' + NOME_SITO + '] ' + subject, body: body, name: NOME_SITO }); } catch (e) { /* quota o indirizzo non valido */ }
    },
    bgg: bgg_,
    // traduzione automatica (servizio Google integrato, gratuito): descrizioni BGG inglese -> italiano
    translate: function (text) { return LanguageApp.translate(String(text).slice(0, 4500), 'en', 'it'); },
    saveCover: saveCover_,
    config: { maxGiorni: Number(p.MAX_GIORNI || 14), maxAttive: Number(p.MAX_ATTIVE || 3) }
  });
}
