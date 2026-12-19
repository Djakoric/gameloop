/* demo.js — modalità demo: lo stesso nucleo (core.js) con dati salvati nel browser e un mini-catalogo BGG finto.
 * Serve solo a provare il sito senza server; con API_URL impostato non viene usato. */
(function () {
  'use strict';
  const KEY = 'ludoteca-demo-v6';
  const MOCK = [
    ['13', 'Catan', 1995, 3, 4, 120, 10, ['Negotiation', 'Economic'], 7.1, 'Settlers compete to build roads, villages and cities on a modular island, trading resources to expand faster than their rivals.'],
    ['822', 'Carcassonne', 2000, 2, 5, 45, 7, ['City Building', 'Medieval'], 7.4, 'Players draw and place landscape tiles to build a medieval map, deploying followers on roads, cities and fields.'],
    ['230802', 'Azul', 2017, 2, 4, 45, 8, ['Abstract Strategy'], 7.8, 'Draft coloured tiles and decorate the palace wall, scoring patterns while avoiding wasted pieces.'],
    ['178900', 'Codenames', 2015, 2, 8, 15, 14, ['Card Game', 'Party Game', 'Word Game'], 7.6, 'Two spymasters give one-word clues so their teams can find their agents without touching the assassin.'],
    ['39856', 'Dixit', 2008, 3, 6, 30, 8, ['Card Game', 'Party Game'], 7.2, 'Tell a story about a dreamlike card: clever enough to be guessed by some, but not by everyone.'],
    ['30549', 'Pandemic', 2008, 2, 4, 45, 8, ['Medical'], 7.6, 'A cooperative race against four spreading diseases: travel, treat, and discover cures before outbreaks overwhelm the world.'],
    ['9209', 'Ticket to Ride', 2004, 2, 5, 60, 8, ['Trains'], 7.4, 'Collect coloured train cards and claim routes across the map to connect your destination cities.'],
    ['173346', '7 Wonders Duel', 2015, 2, 2, 30, 10, ['Ancient', 'Card Game'], 8.1, 'A head-to-head card drafting game: build a civilization and its wonder, or win by military or science.'],
    ['266192', 'Wingspan', 2019, 1, 5, 70, 10, ['Animals', 'Card Game'], 8.1, 'Attract birds to your wildlife preserve, building engines that feed, lay eggs and draw more cards.'],
    ['148228', 'Splendor', 2014, 2, 4, 30, 10, ['Economic', 'Renaissance'], 7.4, 'Become a Renaissance merchant: collect gems, buy mines and workshops, and attract noble patrons.'],
    ['167791', 'Terraforming Mars', 2016, 1, 5, 120, 12, ['Economic', 'Science Fiction'], 8.4, 'Corporations compete to transform Mars into a livable planet by raising temperature, oxygen and oceans.'],
    ['295947', 'Cascadia', 2021, 1, 4, 45, 10, ['Animals', 'Puzzle'], 8.1, 'Draft habitat tiles and wildlife tokens to build the most harmonious Pacific Northwest ecosystem.'],
    ['204583', 'Kingdomino', 2016, 2, 4, 15, 8, ['Medieval', 'Puzzle'], 7.2, 'Domino-like tiles shape a 5x5 kingdom; connect terrains and crowns to score.'],
    ['129622', 'Love Letter', 2012, 2, 4, 20, 10, ['Card Game', 'Deduction'], 7.2, 'A tiny deck of sixteen cards, deduction and bluff: deliver your letter to the princess.'],
    ['199792', 'Everdell', 2018, 1, 4, 80, 13, ['Animals', 'Fantasy'], 8.0, 'Build a woodland city of critters and constructions across four seasons.'],
    ['169786', 'Scythe', 2016, 1, 5, 115, 14, ['Economic', 'Fighting'], 8.2, 'Rebuild Eastern Europe in an alternate 1920s: factions, mechs and engine building.']
  ].map(a => ({ id: a[0], t: a[1], y: a[2], mn: a[3], mx: a[4], d: a[5], a: a[6], c: a[7], v: a[8], desc: a[9] }));
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };

  let db = null; const mem = {};
  function load() {
    if (db) return db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db) { db = {}; Object.keys(Ludoteca.TABLES).forEach(t => { db[t] = []; }); db._seed = false; }
    return db;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ambiente senza storage */ } }

  let n = 0; const outbox = [];
  const env = {
    store: {
      all: (t, from) => load()[t].map((o, i) => Object.assign({ _row: i + 2 }, o)).filter(o => o._row >= (from || 2)),
      add: (t, o) => { load()[t].push(Object.assign({}, o)); },
      set: (t, o) => { const c = Object.assign({}, o); delete c._row; load()[t][o._row - 2] = c; },
      del: (t, o) => { load()[t].splice(o._row - 2, 1); },
      lock: fn => fn()
    },
    now: () => new Date().toISOString(), today: () => ymd(new Date()),
    nowLocal: () => { const d = new Date(); return ymd(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); },
    uuid: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }) + (n++ ? '' : ''),
    cache: { get: k => mem[k], put: (k, v) => { mem[k] = v; }, remove: k => { delete mem[k]; } },
    code: () => { const r = crypto.getRandomValues(new Uint32Array(1))[0]; return String(100000 + (r % 900000)); },
    mail: (to, s, b) => { outbox.push({ to, s, b }); },
    bgg: {
      enabled: true,
      search: q => MOCK.filter(g => norm(g.t).indexOf(norm(q)) >= 0).slice(0, 8).map(g => ({ bggId: g.id, titolo: g.t, anno: g.y, thumb: '' })),
      thing: id => { const g = MOCK.find(x => x.id === String(id)); return g ? { bggId: g.id, titolo: g.t, anno: g.y, descrizione: g.desc, giocatoriMin: g.mn, giocatoriMax: g.mx, durata: g.d, eta: g.a, categorie: g.c, voto: g.v, immagineUrl: '' } : null; }
    },
    saveCover: () => '',
    config: { maxGiorni: 14, maxAttive: 3 }
  };
  const api = Ludoteca.createApi(env);

  const C = window.LudCrypto, enc = (priv, pub, text) => C.shared(priv, pub).then(k => C.encText(k, text));

  async function mkUser(nome, email, citta) {
    const { auth, wrapKey } = await C.fromPassword('demo1234', email), id = await C.newIdentity(), rec = C.newRecoveryCode();
    const chiavePw = await C.wrapPriv(id.pkcs8, wrapKey), chiaveRec = await C.wrapPriv(id.pkcs8, await C.recoveryKey(rec));
    api.handle({ action: 'register', nome, email, citta, auth, pubkey: id.pub, chiavePw, chiaveRec });
    const code = outbox[outbox.length - 1].b.match(/\b\d{6}\b/)[0];
    const r = api.handle({ action: 'verifyEmail', email, codice: code });
    outbox.length = 0;
    return { token: r.token, id: r.utente.id, pub: id.pub, priv: await C.importPriv(id.pkcs8) };
  }
  const H = (u, d) => api.handle(Object.assign({ token: u.token }, d));

  async function doSeed() {
    const D = load(); if (D._seed) return;
    const G = await mkUser('Giulia Rossi', 'giulia@demo.it', 'Padova'), M = await mkUser('Marco Bianchi', 'marco@demo.it', 'Padova'), S = await mkUser('Sofia Verdi', 'sofia@demo.it', 'Albignasego');
    const add = (u, list) => list.forEach(x => H(u, { action: 'addCopy', bggId: x[0], stato: x[1] || 'prestito' }));
    add(G, [['13'], ['822'], ['230802'], ['266192', 'privato']]);
    add(M, [['178900'], ['30549'], ['173346'], ['167791'], ['148228']]);
    add(S, [['39856'], ['9209'], ['295947'], ['204583'], ['129622'], ['199792'], ['169786']]);
    const cat = H(G, { action: 'catalogo' }).giochi, copy = t => cat.find(g => g.titolo === t).copie[0].id;
    const req = H(M, { action: 'requestLoan', copiaId: copy('Catan'), dal: plus(2), al: plus(6) });
    H(M, { action: 'chatSend', canale: req.canale, testo: await enc(M.priv, G.pub, 'Ci vediamo in centro?') });
    H(G, { action: 'loanAction', id: H(G, { action: 'myLoans' }).ricevute[0].id, azione: 'accept' });
    H(G, { action: 'chatSend', canale: req.canale, testo: await enc(G.priv, M.pub, 'Perfetto, giovedì sera va bene?') });
    // scambio già concluso: Marco ha preso Azul da Giulia (lui l'ha già recensita, lei deve ancora farlo)
    const done = H(M, { action: 'requestLoan', copiaId: copy('Azul'), dal: plus(0), al: plus(1) });
    ['accept', 'pickup', 'return'].forEach(a => H(G, { action: 'loanAction', id: done.id, azione: a }));
    H(M, { action: 'reviewCreate', tipo: 'prestito', rif: done.id, destinatario: G.id, voto: 5, testo: 'Azul come nuovo e Giulia gentilissima: ritiro e riconsegna senza intoppi.' });
    H(S, { action: 'requestLoan', copiaId: copy('Azul'), dal: plus(8), al: plus(12) });
    const mk = async (u, d) => {   // crea un tavolo con la sua chiave, avvolta per l'organizzatore
      const k = await C.newEventKey(), r = H(u, Object.assign({ action: 'eventCreate', chiave: await C.wrapEventKey(k, u.priv, u.pub) }, d));
      return { id: r.id, key: k, owner: u };
    };
    const give = async (e, ...users) => H(e.owner, { action: 'eventKeys', evento: e.id, chiavi: await Promise.all(users.map(async u => ({ utenteId: u.id, chiave: await C.wrapEventKey(e.key, e.owner.priv, u.pub) }))) });
    const e1 = await mk(M, { bggId: '178900', titolo: 'Serata Codenames', luogo: 'Birreria Al Ponte', indirizzo: 'Via Roma 25', citta: 'Padova', quando: plus(3) + 'T21:00', posti: 6, descrizione: 'Squadre da tre. Portate qualcosa da bere!' });
    H(G, { action: 'eventJoin', id: e1.id }); await give(e1, G);
    H(M, { action: 'chatSend', canale: 'ev:' + e1.id, testo: await C.encText(e1.key, 'Io porto Codenames, voi i buoni propositi.') });
    await mk(S, { bggId: '9209', luogo: 'Caffè Pedrocchi', indirizzo: 'Via VIII Febbraio 15', citta: 'Padova', quando: plus(5) + 'T18:30', posti: 5, descrizione: 'Principianti benvenuti.' });
    await mk(G, { bggId: '30549', luogo: 'Ludoteca di quartiere', indirizzo: 'Via Roma 1', citta: 'Abano Terme', quando: plus(9) + 'T16:00', posti: 4, descrizione: 'Cooperativo: salviamo il mondo insieme.' });
    // tavolo passato, confermato da tutti e tre; qualche recensione già scritta
    const past = await mk(S, { bggId: '822', titolo: 'Pomeriggio Carcassonne', luogo: 'Caffè Pedrocchi', indirizzo: 'Via VIII Febbraio 15', citta: 'Padova', quando: plus(1) + 'T16:00', posti: 4, descrizione: 'Partita tra amici.' });
    H(G, { action: 'eventJoin', id: past.id }); H(M, { action: 'eventJoin', id: past.id }); await give(past, G, M);
    load().Eventi.find(e => e.id === past.id).quando = plus(-3) + 'T16:00';
    [S, G, M].forEach(u => H(u, { action: 'eventConfirm', id: past.id }));
    H(M, { action: 'reviewCreate', tipo: 'tavolo', rif: past.id, destinatario: S.id, voto: 5, testo: 'Sofia organizza benissimo: tavolo accogliente e regole spiegate con pazienza.' });
    H(S, { action: 'reviewCreate', tipo: 'tavolo', rif: past.id, destinatario: G.id, voto: 5, testo: 'Giocatrice simpatica e leale, mi ha fatto scoprire una strategia nuova.' });
    H(S, { action: 'reviewCreate', tipo: 'tavolo', rif: past.id, destinatario: M.id, voto: 4, testo: 'Bella compagnia, un po’ lento a decidere ma molto divertente.' });
    D._seed = true; save();
  }
  let seeding = null; const ready = () => seeding || (seeding = doSeed());

  window.DemoBackend = {
    ready,
    call: async function (d) { await ready(); try { return JSON.parse(JSON.stringify(api.handle(d))); } finally { save(); } },
    lastMail: () => outbox[outbox.length - 1] || null,
    reset: function () { db = null; seeding = null; try { localStorage.removeItem(KEY); } catch (e) { } }
  };
})();
