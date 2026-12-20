// Carrot Clash live link. Two ways to connect the TV and the phones:
//  - "peer": a normal website. The TV opens a room with a 4-letter code and phones connect
//    to it directly, browser to browser (WebRTC through the public PeerJS broker). No accounts.
//  - "room": the page is running as a Claude artifact and uses its built-in room.
// Both expose the same small interface to game.js:
//   host:  { kind, code, status(), push(state), clients() -> [{id,nm,b,act}], rival() }
//   join:  { kind, status(), state() -> state or null, send({id,nm,b,act}), leave() }
(() => {
'use strict';
const clone = o => JSON.parse(JSON.stringify(o));
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const PREFIX = 'hopquiz-v2-';
const mkCode = () => Array.from({ length: 4 }, () => LETTERS[Math.random() * LETTERS.length | 0]).join('');
const mem = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} } };

/* ---------- Claude artifact room ---------- */
function roomHost(room) {
  const since = Date.now(); let rival = false;
  return {
    kind: 'room', code: '', status: () => 'on', rival: () => rival,
    push(g) { room.presence({ role: 'tv', since, g: clone(g) }).catch(() => {}); },
    clients() {
      const out = []; rival = false;
      for (const peer of room.peers()) {
        const pr = peer.presence || {};
        if (pr.role === 'tv' && !peer.sameTab && (+pr.since || 0) < since) rival = true;
        if (pr.role !== 'p' || typeof pr.id !== 'string' || !pr.id) continue;
        out.push({ id: pr.id.slice(0, 24), nm: pr.nm, b: pr.b, act: pr.act });
      }
      return out;
    }
  };
}
function roomJoin(room) {
  return {
    kind: 'room', status: () => 'on',
    state() {
      let best = null;
      for (const p of room.peers()) { const pr = p.presence;
        if (pr && pr.role === 'tv' && pr.g && typeof pr.g === 'object' && (!best || (+pr.since || 0) < (+best.since || 0))) best = pr; }
      return best ? best.g : null;
    },
    send(m) { room.presence({ role: 'p', id: m.id, nm: m.nm, b: m.b, act: m.act }).catch(() => {}); },
    leave() { room.presence({ role: null, id: null, nm: null, b: null, act: null }).catch(() => {}); }
  };
}

/* ---------- Website: peer-to-peer ---------- */
/* keep: reuse the stored room code (a game is being resumed after a reload); otherwise every load gets a new one. */
function peerHost(onChange, keep) {
  const H = { code: keep && (mem.get('hopquiz.code') || '').match(/^[A-Z]{4}$/) ? mem.get('hopquiz.code') : mkCode(), st: 'wait', map: new Map(), last: null, peer: null };
  function open() {
    H.st = 'wait'; mem.set('hopquiz.code', H.code);
    let peer;
    try { peer = H.peer = new window.Peer(PREFIX + H.code, { debug: 0 }); } catch { H.st = 'off'; onChange(); return; }
    peer.on('open', () => { H.st = 'on'; onChange(); });
    peer.on('connection', conn => {
      conn.on('open', () => { if (H.last) { try { conn.send({ t: 's', g: H.last }); } catch {} } });
      conn.on('data', m => {
        if (!m || typeof m !== 'object' || m.t !== 'h' || typeof m.id !== 'string' || !m.id) return;
        const id = m.id.slice(0, 24), old = H.map.get(id);
        if (old && old.conn !== conn) { try { old.conn.close(); } catch {} }
        H.map.set(id, { conn, nm: m.nm, b: m.b, act: m.act, seen: Date.now() });
        if (!old) onChange();
      });
      conn.on('error', () => {});
    });
    peer.on('disconnected', () => { H.st = 'wait'; onChange(); setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 2000); });
    peer.on('error', e => {
      const type = e && e.type;
      if (type === 'unavailable-id') { try { peer.destroy(); } catch {} H.code = mkCode(); open(); onChange(); }
      else if (type === 'network' || type === 'server-error' || type === 'socket-error' || type === 'socket-closed' || type === 'browser-incompatible') {
        H.st = 'off'; onChange();
        setTimeout(() => { try { if (peer.destroyed) open(); else if (peer.disconnected) peer.reconnect(); } catch {} }, 4000);
      }
    });
  }
  if (!window.Peer) H.st = 'off'; else open();
  setInterval(() => { if (!H.last) return; for (const c of H.map.values()) if (c.conn.open) { try { c.conn.send({ t: 's', g: H.last }); } catch {} } }, 2000);
  return {
    kind: 'peer', get code() { return H.code; }, status: () => H.st, rival: () => false,
    push(g) { H.last = clone(g); for (const c of H.map.values()) if (c.conn.open) { try { c.conn.send({ t: 's', g: H.last }); } catch {} } },
    clients() { const now = Date.now(), out = [];
      for (const [id, c] of H.map) if (c.conn.open && now - c.seen < 8000) out.push({ id, nm: c.nm, b: c.b, act: c.act });
      return out; }
  };
}
function peerJoin(code, onChange) {
  const C = { st: 'wait', g: null, conn: null, peer: null, last: null, timer: null, gone: false, seen: 0 };
  const retry = ms => { clearTimeout(C.timer); if (!C.gone) C.timer = setTimeout(() => { if (!(C.conn && C.conn.open)) connect(); }, ms); };
  function connect() {
    if (C.gone) return;
    if (!C.peer || C.peer.destroyed) return boot();
    if (C.peer.disconnected) { try { C.peer.reconnect(); } catch {} return retry(2500); }
    let conn;
    try { conn = C.conn = C.peer.connect(PREFIX + code, { reliable: true }); } catch { return retry(3000); }
    conn.on('open', () => { C.st = 'on'; C.seen = Date.now(); if (C.last) { try { conn.send(C.last); } catch {} } onChange(); });
    conn.on('data', m => { C.seen = Date.now(); if (m && m.t === 's' && m.g && typeof m.g === 'object') { C.g = m.g; onChange(); } });
    conn.on('close', () => { if (C.conn === conn) { C.g = null; if (C.st === 'on') C.st = 'wait'; onChange(); retry(1500); } });
    conn.on('error', () => {});
    retry(9000);                      // watchdog: try again if nothing opens
  }
  function boot() {
    let peer;
    try { peer = C.peer = new window.Peer({ debug: 0 }); } catch { C.st = 'off'; onChange(); return; }
    peer.on('open', connect);
    peer.on('disconnected', () => retry(2000));
    peer.on('error', e => { C.st = e && e.type === 'peer-unavailable' ? 'nocode' : 'off'; onChange(); retry(3000); });
  }
  if (!window.Peer) C.st = 'off'; else boot();
  const beat = setInterval(() => {
    if (!(C.conn && C.conn.open)) return;
    /* The TV repeats its state every 2 s. Silence for 9 s means the link is dead (TV reloaded, Wi-Fi blip): reconnect. */
    if (Date.now() - C.seen > 9000) { const old = C.conn; C.conn = null; C.g = null; C.st = 'wait'; try { old.close(); } catch {} onChange(); return connect(); }
    if (C.last) { try { C.conn.send(C.last); } catch {} }
  }, 2000);
  return {
    kind: 'peer', status: () => C.st,
    state: () => (C.conn && C.conn.open ? C.g : null),
    send(m) { C.last = { t: 'h', id: m.id, nm: m.nm, b: m.b, act: m.act == null ? null : clone(m.act) }; if (C.conn && C.conn.open) { try { C.conn.send(C.last); } catch {} } },
    leave() { C.gone = true; clearInterval(beat); clearTimeout(C.timer); try { C.peer && C.peer.destroy(); } catch {} }
  };
}

window.HopNet = { roomHost, roomJoin, peerHost, peerJoin };
})();
