/* ============================================================================
 * crypto.js — cifratura end-to-end, tutta nel browser (WebCrypto).
 *
 *  - Password -> due segreti indipendenti (PBKDF2): `auth` va al server per l'accesso,
 *    `wrapKey` resta nel browser e protegge la chiave privata. Il server non vede mai la password.
 *  - Ogni utente ha una coppia di chiavi ECDH P-256. La chiave pubblica sta sul server;
 *    la privata sta sul server SOLO cifrata (con la password e con un codice di recupero).
 *  - Chat private: chiave condivisa ECDH(io, altro) -> AES-GCM. Il server vede solo testo cifrato.
 *  - Chat dei tavoli: una chiave AES per tavolo, consegnata a ogni iscritto cifrata con ECDH.
 * ========================================================================== */
(function (root) {
  'use strict';
  const subtle = root.crypto.subtle, TE = new TextEncoder(), TD = new TextDecoder();
  let ITER = 150000;

  const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  async function pbkdf2(secret, salt) {
    const k = await subtle.importKey('raw', TE.encode(secret), 'PBKDF2', false, ['deriveBits']);
    return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode(salt), iterations: ITER }, k, 256);
  }
  const aes = (bits, usages) => subtle.importKey('raw', bits, 'AES-GCM', false, usages || ['encrypt', 'decrypt']);

  /** Dalla password: `auth` (stringa da inviare al server) e `wrapKey` (resta qui). */
  async function fromPassword(password, email) {
    const e = String(email).trim().toLowerCase();
    const [a, w] = await Promise.all([pbkdf2(password, 'ludoteca-auth:' + e), pbkdf2(password, 'ludoteca-wrap:' + e)]);
    return { auth: b64(a), wrapKey: await aes(w) };
  }
  function newRecoveryCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = root.crypto.getRandomValues(new Uint8Array(20));
    let s = ''; for (let i = 0; i < 20; i++) s += A[r[i] % 32];
    return s.match(/.{5}/g).join('-');
  }
  async function recoveryKey(code) { return aes(await pbkdf2(String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''), 'ludoteca-recovery')); }

  async function seal(key, bytes) {
    const iv = root.crypto.getRandomValues(new Uint8Array(12));
    return b64(iv) + '.' + b64(await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  }
  async function open(key, s) {
    const p = String(s).split('.');
    return new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[0]) }, key, unb64(p[1])));
  }

  /* identità */
  const ECDH = { name: 'ECDH', namedCurve: 'P-256' };
  async function newIdentity() {
    const kp = await subtle.generateKey(ECDH, true, ['deriveKey']);
    return { pub: JSON.stringify(await subtle.exportKey('jwk', kp.publicKey)), pkcs8: new Uint8Array(await subtle.exportKey('pkcs8', kp.privateKey)) };
  }
  const importPriv = pkcs8 => subtle.importKey('pkcs8', pkcs8, ECDH, false, ['deriveKey']);   // non esportabile
  const importPub = jwk => subtle.importKey('jwk', JSON.parse(jwk), ECDH, false, []);
  const wrapPriv = (pkcs8, key) => seal(key, pkcs8);
  const unwrapPriv = (blob, key) => open(key, blob);

  /** Chiave condivisa tra la mia chiave privata e la pubblica di un altro. */
  async function shared(priv, pubJwk) {
    return subtle.deriveKey({ name: 'ECDH', public: await importPub(pubJwk) }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const encText = async (key, text) => 'e1:' + await seal(key, TE.encode(text));
  const decText = async (key, s) => TD.decode(await open(key, String(s).slice(3)));

  /* chiavi dei tavoli */
  const newEventKey = () => subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  async function wrapEventKey(evKey, priv, targetPub) { return seal(await shared(priv, targetPub), new Uint8Array(await subtle.exportKey('raw', evKey))); }
  // estraibile: serve per consegnare la stessa chiave ai nuovi iscritti (resta solo in memoria)
  async function unwrapEventKey(blob, priv, wrapperPub) { return subtle.importKey('raw', await open(await shared(priv, wrapperPub), blob), 'AES-GCM', true, ['encrypt', 'decrypt']); }

  /** Codice di sicurezza della coppia: se coincide su entrambi i telefoni, nessuno si è messo in mezzo. */
  async function fingerprint(pubA, pubB) {
    const h = new Uint8Array(await subtle.digest('SHA-256', TE.encode([pubA, pubB].sort().join('|'))));
    return Array.from(h.slice(0, 10)).map(x => x.toString(16).padStart(2, '0')).join('').match(/.{4}/g).join(' ');
  }

  root.LudCrypto = { fromPassword, newRecoveryCode, recoveryKey, newIdentity, importPriv, wrapPriv, unwrapPriv, shared, encText, decText,
    newEventKey, wrapEventKey, unwrapEventKey, fingerprint, b64, unb64, setIterations: n => { ITER = n; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.LudCrypto;
})(typeof globalThis !== 'undefined' ? globalThis : this);
