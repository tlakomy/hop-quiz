// Hop Quiz: the TV show and the phone controller. Transport lives in net.js.
(() => {
'use strict';

/* Set only for the Claude-hosted copy: its own address, for the join code. */
const GAME_URL = '';

const CATS = window.HOP_CATS, QS = window.HOP_QS;
const SRC = Object.assign({}, QS, { pic: window.HOP_PICS, sort: window.HOP_SORTS, match: window.HOP_MATCH });
const BUN = [
  { n: 'Professor Thistle', c: '#a9b8b0' }, { n: 'Disco Clover', c: '#ff8fc0' },
  { n: 'Captain Radish', c: '#e2684a' },    { n: 'Nova', c: '#5fd6cc' },
  { n: 'Chef Butterbean', c: '#f6dc9c' },   { n: 'Sir Hopsalot', c: '#c3cad6' },
  { n: 'Riot', c: '#b58cf0' },              { n: 'Inspector Burrows', c: '#dcae74' }
];
const POW = [
  { k: 'm', n: 'Carrot Mush', d: 'Buries their answers in goo.', img: 'mush' },
  { k: 'f', n: 'Deep Freeze', d: 'Locks their answers under ice.', img: 'frost' },
  { k: 'n', n: 'Nibbles',     d: 'Chews letters out of their answers.', img: 'nibble' }
];
/* Round order. quiz = vote + question, pic = picture question, sort and match = mini-games. */
const SEQ = ['quiz', 'quiz', 'pic', 'sort', 'quiz', 'match', 'pic', 'quiz', 'quiz'];
const KIND = {
  pic:   { n: 'Picture round', d: 'A picture comes slowly into focus. Name it before your rivals do.' },
  sort:  { n: 'Line \u2019em up', d: 'Put four things in the right order on your phone. 250 points for each one in the right place.' },
  match: { n: 'Perfect pairs', d: 'Match the four pairs on your phone. 250 points for each right pair.' }
};
const LINES = {
  lobby: ['Welcome to Hop Quiz. Phones out, ears up.'],
  vote:  ['Pick a burrow. Democracy, but fluffier.', 'Three burrows. Choose wisely, or at least quickly.', 'Where shall we dig next?'],
  power: ['Dirty tricks time. Choose a victim.', 'Sabotage is not cheating. It is tradition.', 'Who deserves a face full of carrot?'],
  read:  ['Ears up. Here it comes.', 'Listen closely, fluffballs.', 'This one separates hares from rabbits.'],
  ask:   ['Clock is running. Hop to it!', 'Tick tock, cottontails.', 'Fast paws win prizes.'],
  pic:   ['Squint if you must.', 'It gets clearer. Your rivals get faster.'],
  mini:  ['Thumbs at the ready.', 'No peeking at your neighbour.'],
  climb: ['Points bought you a head start. Now climb!'],
  end:   ['What a finish. Take a bow, bunnies.']
};
const TOP = 12, ROUNDS = SEQ.length, MAXP = 8, FINAL_MAX = 8, LET = 'ABCD';
const TIMED = ['vote', 'power', 'ask', 'sort', 'match'];

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const cleanName = v => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 12) : '';
const bunnyIdx = v => Number.isInteger(v) && v >= 0 && v < BUN.length ? v : null;
const isPerm = c => Array.isArray(c) && c.length === 4 && new Set(c).size === 4 && c.every(x => x === 0 || x === 1 || x === 2 || x === 3);
const mini = b => `<img src="img/b${b}.webp" alt="">`;
const anim = (b, state, cls) => `<img ${cls ? `class="${cls}" ` : ''}src="anim/b${b}_${state}.webp" data-fb="img/b${b}.webp" alt="${esc(BUN[b].n)}">`;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Scoring rules (pure). */
function points(right, ms, durMs) { return right ? 500 + Math.round(500 * (1 - clamp(ms / durMs, 0, 1))) : 0; }
function miniPoints(k, ms, durMs) { return 250 * k + (k === 4 ? Math.round(250 * (1 - clamp(ms / durMs, 0, 1))) : 0); }
function headStart(score, best) { return best > 0 ? Math.round(4 * score / best) : 0; }

const onClaude = !!(window.claude && window.claude.use);
let room = null, link = onClaude ? 'wait' : 'on', tts = null, mode = null, net = null;

/* A missing animation falls back to the still picture. */
document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.dataset.fb) { const fb = t.dataset.fb; delete t.dataset.fb; t.classList.add('fb'); t.src = fb; } }, true);

/* ================= TV ================= */
const TV = { G: { v: 0, ph: 'lobby', n: 0, r: 0, fin: false, dur: 0 }, P: new Map(), deck: {}, cur: null, end: 0, t0: 0, rush: false,
  sound: false, muted: false, voice: true, fcount: 0, tick: null, music: 'lobby', barN: -1, host: '' };
const AUD = {};

function sfx(k) { if (!TV.sound || !AUD[k]) return; try { AUD[k].currentTime = 0; AUD[k].play().catch(() => {}); } catch {} }
function music(k) {
  for (const m of ['lobby', 'think']) { const a = AUD[m]; if (!a) continue;
    if (m === k && TV.sound) a.play().catch(() => {}); else a.pause(); }
  TV.music = k;
}
const canSpeak = () => !!tts || !!window.speechSynthesis;
function speak(text) {
  if (!TV.voice || !TV.sound) return;
  if (tts) { tts.speak(text, { voice: 'rounded', rate: 1.05, language: 'en' }).catch(() => {}); return; }
  try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1.05; u.pitch = 1.15; s.speak(u); } catch {}
}
function hush() { try { if (tts) tts.stop(); else if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch {} }
function say(text) { const el = $('#hostSay'); if (el) el.textContent = text; }
function hostPose(state) { if (TV.host === state) return; TV.host = state; const im = $('#hostImg'); im.classList.remove('fb'); im.dataset.fb = 'img/host.webp'; im.src = 'anim/host_' + state + '.webp'; }
function wipe() { const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }

function tvPlayers() { return [...TV.P.values()]; }
function ranking() { return tvPlayers().sort((a, b) => (TV.G.fin ? b.st - a.st : 0) || b.s - a.s); }

function tvPush() {
  const G = TV.G;
  G.pl = tvPlayers().map(p => {
    const o = { id: p.id, nm: p.nm, b: p.b, s: p.s, st: p.st, d: p.d, a: p.done ? 1 : 0, h: p.hit };
    if (G.ph === 'reveal') { o.c = Array.isArray(p.ch) ? -2 : p.ch == null ? -1 : p.ch; if (G.mg) o.k = p.k | 0; }
    return o;
  });
  if (net) net.push(G);
}
function tvPhase(ph, secs, extra) {
  const G = TV.G; G.ph = ph; G.n++; G.dur = secs || 0; Object.assign(G, extra || {});
  TV.t0 = Date.now(); TV.end = secs ? TV.t0 + secs * 1000 : 0; TV.rush = false;
  for (const p of TV.P.values()) p.done = false;
  tvPush(); tvRender();
}
function newPlayer(id, nm, b) { return { id, nm, b, s: 0, st: 0, d: 0, k: 0, ch: null, ms: 0, hit: '', vote: null, pw: null, done: false, here: true }; }
function left(c) { return (TV.deck[c] || (TV.deck[c] = shuffle(SRC[c]))).length; }
function draw(c) { if (!left(c)) TV.deck[c] = shuffle(SRC[c]); return TV.deck[c].pop(); }
function clearRound() { const G = TV.G; for (const k of ['q', 'ok', 'hits', 'cat', 'cats', 'mg', 'sol', 'det']) delete G[k]; }

function tvStart() {
  if (!TV.P.size || TV.G.ph !== 'lobby') return;
  const G = TV.G; G.v = Date.now(); G.r = 0; G.fin = false; delete G.win; clearRound();
  for (const p of TV.P.values()) { p.s = 0; p.st = 0; p.d = 0; p.hit = ''; p.ch = null; }
  TV.fcount = 0; music(null);
  tvPhase('intro', 14); say('Showtime!'); playFilm();
}
function playFilm() {
  const box = $('#film'), v = $('#filmV');
  if (still) return endFilm();
  box.hidden = false; v.src = 'vid/intro.mp4'; v.muted = !TV.sound; v.volume = .9;
  v.onended = endFilm; v.onerror = endFilm;
  v.onloadedmetadata = () => { if (TV.G.ph === 'intro' && isFinite(v.duration)) TV.end = Date.now() + v.duration * 1000 + 600; };
  const p = v.play(); if (p && p.catch) p.catch(endFilm);
}
function endFilm() {
  const box = $('#film'), v = $('#filmV');
  v.onended = v.onerror = v.onloadedmetadata = null; try { v.pause(); } catch {}
  box.hidden = true;
  if (TV.G.ph === 'intro') tvNextRound();
}
function tvNextRound() {
  const G = TV.G; G.r++;
  if (G.r > ROUNDS) return tvClimb();
  clearRound(); G.kind = SEQ[G.r - 1];
  for (const p of TV.P.values()) { p.vote = null; p.hit = ''; p.d = 0; p.ch = null; p.k = 0; }
  music('lobby'); wipe();
  if (G.kind === 'quiz') { G.cats = shuffle(CATS.map(c => c.id)).slice(0, 3); tvPhase('vote', 12); say(pick(LINES.vote)); }
  else { tvPhase('title', 5); say(KIND[G.kind].n + '!'); speak(KIND[G.kind].n + '. ' + KIND[G.kind].d); }
}
function tvEndVote() {
  const G = TV.G, cnt = [0, 0, 0];
  for (const p of TV.P.values()) if (p.vote != null) cnt[p.vote]++;
  const mx = Math.max(...cnt);
  G.cat = G.cats[pick([0, 1, 2].filter(i => cnt[i] === mx))];
  tvMaybePower();
}
function tvAfterTitle() { if (TV.G.kind === 'pic') tvMaybePower(); else tvMini(); }
function tvMaybePower() {
  const G = TV.G;
  if (G.r >= 2 && TV.P.size >= 2) {
    for (const p of TV.P.values()) p.pw = null;
    tvPhase('power', 15); say(pick(LINES.power));
    const me = TV.P.get('local'); if (me) me.done = true;
  } else tvAskNew();
}
function tvEndPower() {
  const G = TV.G, hits = [];
  for (const p of TV.P.values()) {
    const t = p.pw && TV.P.get(p.pw.t);
    if (t) { if (!t.hit.includes(p.pw.k)) t.hit += p.pw.k; hits.push([p.id, t.id, p.pw.k]); }
  }
  G.hits = hits; if (hits.length) sfx('splat');
  tvAskNew();
}
function tvAskNew() {
  const G = TV.G, isPic = !G.fin && G.kind === 'pic';
  if (G.fin) { G.cat = shuffle(CATS.map(c => c.id)).sort((a, b) => left(b) - left(a))[0]; TV.fcount++; }
  const raw = draw(isPic ? 'pic' : G.cat), item = isPic ? raw.slice(1) : raw, order = shuffle([1, 2, 3, 4]);
  G.q = { t: item[0], o: order.map(i => item[i]) }; if (isPic) { G.q.img = raw[0]; G.cat = 'pic'; }
  TV.cur = { ok: order.indexOf(1) }; delete G.ok;
  for (const p of TV.P.values()) { p.ch = null; p.d = 0; p.ms = 0; }
  tvPhase('read', isPic ? 3.2 : clamp(3 + item[0].split(/\s+/).length * 0.3, 4.5, 8.5));
  say(pick(isPic ? LINES.pic : LINES.read)); speak(item[0]);
}
function tvStartAsk() { const G = TV.G; tvPhase('ask', G.fin ? 12 : G.q.img ? 16 : 15); music('think'); say(pick(LINES.ask)); }
function tvEndAsk() {
  const G = TV.G, ok = TV.cur.ok, durMs = G.dur * 1000; let fastest = null, any = false;
  for (const p of TV.P.values()) {
    const right = p.ch === ok; any = any || right;
    if (G.fin) { p.d = right ? 2 : 0; if (right && (!fastest || p.ms < fastest.ms)) fastest = p; }
    else { p.d = points(right, p.ms, durMs); p.s += p.d; }
  }
  if (G.fin) { if (fastest) fastest.d = 3; for (const p of TV.P.values()) p.st = Math.min(TOP, p.st + p.d); }
  G.ok = ok; music('lobby'); sfx(any ? 'correct' : 'wrong');
  tvPhase('reveal', G.fin ? 8 : 7.5);
  say(any ? 'Correct! It was ' + G.q.o[ok] + '.' : 'Nobody? It was ' + G.q.o[ok] + '.');
  speak('The answer is ' + G.q.o[ok] + '.');
}
function tvMini() {
  const G = TV.G, set = draw(G.kind), order = shuffle([0, 1, 2, 3]);
  if (G.kind === 'sort') {
    G.mg = { t: set[0], it: order.map(i => set[1][i][0]) };
    TV.cur = { sol: [0, 1, 2, 3].map(r => order.indexOf(r)), det: order.map(i => set[1][i][1]) };
  } else {
    const ro = shuffle([0, 1, 2, 3]);
    G.mg = { t: set[0], L: order.map(i => set[1][i][0]), R: ro.map(i => set[1][i][1]) };
    TV.cur = { sol: order.map(i => ro.indexOf(i)) };
  }
  for (const p of TV.P.values()) { p.ch = null; p.d = 0; p.ms = 0; p.k = 0; }
  tvPhase(G.kind, G.kind === 'sort' ? 28 : 32); music('think'); say(pick(LINES.mini)); speak(set[0] + '.');
  const me = TV.P.get('local'); if (me) me.done = true;
}
function tvEndMini() {
  const G = TV.G, sol = TV.cur.sol, durMs = G.dur * 1000; let any = false;
  for (const p of TV.P.values()) {
    let k = 0; if (isPerm(p.ch)) for (let i = 0; i < 4; i++) if (p.ch[i] === sol[i]) k++;
    p.k = k; p.d = miniPoints(k, p.ms, durMs); p.s += p.d; any = any || k === 4;
  }
  G.sol = sol; if (TV.cur.det) G.det = TV.cur.det;
  music('lobby'); sfx(any ? 'correct' : 'drumroll');
  tvPhase('reveal', 9.5); say(any ? 'A perfect four. Show-offs.' : 'Here is how it should look.');
}
function tvAfterReveal() {
  const G = TV.G;
  for (const p of TV.P.values()) p.hit = '';
  delete G.hits;
  if (!G.fin) return tvNextRound();
  if (tvPlayers().some(p => p.st >= TOP) || TV.fcount >= FINAL_MAX) return tvEnd();
  tvAskNew();
}
function tvClimb() {
  const G = TV.G; G.fin = true; G.r = ROUNDS; clearRound(); G.kind = 'quiz';
  const best = Math.max(0, ...tvPlayers().map(p => p.s));
  for (const p of TV.P.values()) { p.st = headStart(p.s, best); p.d = 0; p.hit = ''; p.ch = null; }
  TV.fcount = 0;
  const hv = $('#bgHill'); if (!still) { if (!hv.src) hv.src = 'vid/hill.mp4'; hv.play().catch(() => {}); }
  sfx('drumroll'); wipe(); tvPhase('climb', 11); say(pick(LINES.climb));
  speak('Welcome to the Carrot Hill. Your points bought you a head start. Every right answer climbs two steps, and the fastest right answer climbs three. First bunny to the golden carrot wins.');
}
function tvEnd() {
  const G = TV.G; G.win = (ranking()[0] || {}).id || '';
  music(null); sfx('fanfare'); wipe(); tvPhase('end', 0); say(pick(LINES.end)); speak('We have a winner!'); confetti();
}
function tvLobby() {
  const G = TV.G; G.fin = false; G.r = 0; delete G.win; clearRound();
  for (const p of TV.P.values()) { p.s = 0; p.st = 0; p.d = 0; p.hit = ''; p.ch = null; }
  for (const [id, p] of TV.P) if (!p.here) TV.P.delete(id);
  music('lobby'); wipe(); tvPhase('lobby', 0); say(pick(LINES.lobby));
}

function tvAct(p, a) {
  const G = TV.G, c = a.c;
  if (a.k === 'start' && G.ph === 'lobby') return tvStart();
  if (a.k === 'again' && G.ph === 'end') return tvLobby();
  if (p.done) return false;
  if (a.k === 'vote' && G.ph === 'vote' && [0, 1, 2].includes(c)) { p.vote = c; p.done = true; return true; }
  if (a.k === 'pow' && G.ph === 'power') {
    if (c === -1) { p.done = true; return true; }
    if ([0, 1, 2].includes(c) && typeof a.t === 'string' && a.t !== p.id && TV.P.has(a.t)) { p.pw = { k: POW[c].k, t: a.t }; p.done = true; return true; }
  }
  if (a.k === 'ans' && G.ph === 'ask' && [0, 1, 2, 3].includes(c)) { p.ch = c; p.ms = Date.now() - TV.t0; p.done = true; return true; }
  if ((a.k === 'sort' || a.k === 'match') && G.ph === a.k && isPerm(c)) { p.ch = c.slice(); p.ms = Date.now() - TV.t0; p.done = true; return true; }
  return false;
}
function tvPeers() {
  const G = TV.G, seen = new Set(); let changed = false;
  for (const cl of net ? net.clients() : []) {
    const id = cl.id, nm = cleanName(cl.nm), b = bunnyIdx(cl.b);
    if (!nm || b == null) continue;
    let p = TV.P.get(id);
    if (!p) { if (TV.P.size >= MAXP) continue; p = newPlayer(id, nm, b); TV.P.set(id, p); sfx('boing'); changed = true; }
    else if (G.ph === 'lobby' && (p.nm !== nm || p.b !== b)) { p.nm = nm; p.b = b; changed = true; }
    if (!p.here) { p.here = true; changed = true; }
    seen.add(id);
    const a = cl.act, n0 = G.n;
    if (a && typeof a === 'object' && a.n === G.n && tvAct(p, a) === true) changed = true;
    if (G.n !== n0) return;          // the act moved the game on; state already pushed
  }
  for (const [id, p] of TV.P) {
    if (id === 'local' || seen.has(id)) continue;
    if (G.ph === 'lobby') { TV.P.delete(id); changed = true; }
    else if (p.here) { p.here = false; changed = true; }
  }
  const rival = !!(net && net.rival());
  $('#tvWarn').hidden = !rival;
  if (rival) $('#tvWarn').textContent = 'Another screen is already the TV for this game. Use this one as a phone instead.';
  if (changed) { tvPush(); if (G.ph === 'vote' || G.ph === 'power' || G.ph === 'lobby') tvRender(); else tvStrip(); }
}
function tvTick() {
  tvPeers();
  const G = TV.G, now = Date.now(), act = tvPlayers().filter(p => p.here);
  if (act.length && act.every(p => p.done) && !TV.rush && TIMED.includes(G.ph)) { TV.rush = true; TV.end = Math.min(TV.end, now + 900); }
  if (TV.end && now >= TV.end) {
    const ph = G.ph;
    if (ph === 'intro') endFilm(); else if (ph === 'title') tvAfterTitle(); else if (ph === 'vote') tvEndVote(); else if (ph === 'power') tvEndPower();
    else if (ph === 'read') tvStartAsk(); else if (ph === 'ask') tvEndAsk(); else if (ph === 'sort' || ph === 'match') tvEndMini();
    else if (ph === 'reveal') tvAfterReveal(); else if (ph === 'climb') tvAskNew();
  }
  if (TV.end) $('#tvSecs').textContent = Math.max(0, Math.ceil((TV.end - Date.now()) / 1000));
}

/* ---- TV drawing ---- */
function lanes() {
  return '<div class="lanes">' + ranking().map(p => {
    const from = (p.st - (TV.G.ph === 'reveal' ? p.d : 0)) / TOP * 100, to = p.st / TOP * 100;
    return `<div class="lane" style="--c:${BUN[p.b].c}"><span class="ln-nm">${esc(p.nm)}</span>
      <div class="ln-track"><i class="ln-fill" style="width:${from}%" data-to="${to}"></i><span class="ln-av" style="left:${from}%" data-to="${to}">${mini(p.b)}</span></div>
      <span class="ln-n">${p.st}/${TOP}${TV.G.ph === 'reveal' && p.d ? ` <b>+${p.d}</b>` : ''}</span></div>`;
  }).join('') + '<div class="ln-goal"><img src="img/trophy.webp" alt="">Golden carrot</div></div>';
}
function joinUrl() {
  if (net && net.kind === 'peer') return location.origin + location.pathname + '#join-' + net.code;
  return (GAME_URL || location.href.split('#')[0]) + '#play';
}
const VIEW = {
  lobby() {
    const peer = net && net.kind === 'peer', st = peer ? net.status() : link;
    const note = peer
      ? (st === 'on' ? 'The room is open. Anyone with the code can join from their own phone. No account needed.'
        : st === 'wait' ? 'Opening the room\u2026' : 'Cannot reach the room service. Check this screen\u2019s internet connection. You can still play on this screen.')
      : (st === 'on' ? 'Live link ready. Players open this same game on their phones, signed in to Claude, and tap \u201cI\u2019m playing\u201d.'
        : st === 'wait' ? 'Connecting the live link to phones\u2026' : 'The live link to phones is not available in this view. You can still play on this screen.');
    const where = location.host + location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
    return `<div class="lobby">
      <div class="joincard"><div class="qr" id="qr"></div><h2>Grab your phone</h2>
        <ol><li>Scan the code</li><li>Pick your bunny</li></ol>
        ${peer && st === 'on' ? `<p class="roomcode">or open ${esc(where)} and enter<b>${esc(net.code)}</b></p>` : ''}</div>
      <div class="lobby-side">
        <p class="note">${esc(note)}</p>
        <button type="button" class="btn go" data-act="start" ${TV.P.size ? '' : 'disabled'}>Start the game</button>
        <div class="tvbtns">
          <button type="button" class="btn quiet" data-act="sound">${TV.sound ? 'Sound: on' : 'Turn sound on'}</button>
          <button type="button" class="btn quiet" data-act="voice" ${canSpeak() ? '' : 'hidden'}>Host voice: ${TV.voice ? 'on' : 'off'}</button>
          <button type="button" class="btn quiet" data-act="solo">${TV.P.has('local') ? 'Stop playing on this screen' : 'Play on this screen'}</button>
          <button type="button" class="btn quiet" data-act="fs">Full screen</button>
        </div>
      </div></div>`;
  },
  intro() { return ''; },
  title(G) { const k = KIND[G.kind]; return `<div class="titlecard"><p class="qcat">Round ${G.r} of ${ROUNDS}</p><h2 class="huge">${esc(k.n)}</h2><p class="sub">${esc(k.d)}</p></div>`; },
  vote(G) {
    const cnt = [0, 0, 0]; for (const p of TV.P.values()) if (p.vote != null) cnt[p.vote]++;
    return `<h2 class="big">Pick a burrow</h2>
      <div class="cards3">${G.cats.map((id, i) => { const c = CATS.find(x => x.id === id);
        return `<button type="button" class="card3" data-act="vote" data-i="${i}"><img class="art" src="cat/${c.id}.webp" alt=""><span class="num">${i + 1}</span><h3>${esc(c.n)}</h3><p>${esc(c.d)}</p><span class="dots">${'<i></i>'.repeat(cnt[i])}</span></button>`; }).join('')}</div>`;
  },
  power() {
    const all = tvPlayers().filter(p => p.here), done = all.filter(p => p.done).length;
    return `<h2 class="big">Dirty tricks</h2><p class="sub">Choose a trick and a victim on your phone. ${done} of ${all.length} bunnies locked in.</p>
      <div class="cards3">${POW.map(w => `<div class="card3 trick"><img src="img/${w.img}.webp" alt=""><h3>${esc(w.n)}</h3><p>${esc(w.d)}</p></div>`).join('')}</div>`;
  },
  read(G) { return qView(G); }, ask(G) { return qView(G); },
  sort(G) { return miniView(G); }, match(G) { return miniView(G); },
  reveal(G) { return G.mg ? miniView(G) : qView(G); },
  climb() {
    return `<h2 class="big">The Carrot Hill</h2><p class="sub">Your points bought a head start. A right answer climbs 2 steps, the fastest right answer climbs 3. First to the golden carrot wins.</p>${lanes()}`;
  },
  end(G) {
    const r = ranking(), w = TV.P.get(G.win) || r[0];
    if (!w) return '<h2 class="big">Game over</h2>';
    return `<div class="endwrap"><div class="winner"><video class="winfilm" src="vid/win_b${w.b}.mp4" poster="img/win_b${w.b}.webp" ${still ? '' : 'autoplay'} muted loop playsinline></video><h2>${esc(w.nm)} wins!</h2></div>
      <div><h2 class="big">Final burrow standings</h2><ol class="rank">${r.map((p, i) =>
        `<li style="--c:${BUN[p.b].c}"><b>${i + 1}</b><span class="mini">${mini(p.b)}</span><span>${esc(p.nm)}</span><b>${p.st}/${TOP} \u00b7 ${p.s.toLocaleString('en')} pts</b></li>`).join('')}</ol>
      <button type="button" class="btn go" data-act="again">Play again</button></div></div>`;
  }
};
function qView(G) {
  const ph = G.ph, solo = TV.P.has('local'), isPic = !!G.q.img;
  const cat = isPic ? { n: KIND.pic.n } : CATS.find(c => c.id === G.cat) || { n: '' };
  const tiles = G.q.o.map((o, i) => {
    const who = ph === 'reveal' ? tvPlayers().filter(p => p.ch === i).map(p => `<span style="--c:${BUN[p.b].c}">${mini(p.b)}</span>`).join('') : '';
    const cls = ph === 'reveal' ? (i === G.ok ? 'ok' : 'dim') : '';
    return `<button type="button" class="ans a${i} ${cls}" data-act="ans" data-i="${i}" ${ph === 'ask' && solo ? '' : 'tabindex="-1"'}><span class="let">${LET[i]}</span><span class="txt">${esc(o)}</span><span class="who">${who}</span></button>`;
  }).join('');
  const picture = isPic ? `<div class="picwrap ${ph}" style="--dur:${G.dur}s"><img src="pic/${esc(G.q.img)}.webp" alt=""></div>` : '';
  return `<div class="q ${isPic ? 'pic' : ''}">${picture}<p class="qcat">${esc(cat.n)}</p><h2 class="qtext">${esc(G.q.t)}</h2><div class="answers ${ph}">${tiles}</div>${G.fin && ph === 'reveal' ? lanes() : ''}</div>`;
}
function miniView(G) {
  const m = G.mg, done = G.ph === 'reveal';
  if (m.it) {
    const tiles = done
      ? G.sol.map((di, r) => `<div class="stile rank"><span class="let">${r + 1}</span><b>${esc(m.it[di])}</b><small>${esc(G.det[di])}</small></div>`).join('')
      : m.it.map((t, i) => `<div class="stile a${i}"><span class="let">${LET[i]}</span><b>${esc(t)}</b></div>`).join('');
    return `<div class="q"><p class="qcat">${esc(KIND.sort.n)}</p><h2 class="qtext">${esc(m.t)}</h2><div class="sortrow">${tiles}</div></div>`;
  }
  const rows = m.L.map((l, j) => `<div class="mrow"><div class="mcell"><span class="let">${j + 1}</span>${esc(l)}</div><div class="marrow">${done ? '\u2192' : ''}</div><div class="mcell r"><span class="let">${done ? j + 1 : LET[j]}</span>${esc(m.R[done ? G.sol[j] : j])}</div></div>`).join('');
  return `<div class="q"><p class="qcat">${esc(KIND.match.n)}</p><h2 class="qtext">${esc(m.t)}</h2><div class="matchgrid ${done ? 'done' : ''}">${rows}</div></div>`;
}
function tvStrip() {
  const G = TV.G, el = $('#tvStrip'), ps = tvPlayers();
  if (G.ph === 'lobby') {
    el.innerHTML = ps.length ? ps.map(p => `<div class="lb" style="--c:${BUN[p.b].c}">${anim(p.b, 'idle')}<span>${esc(p.nm)}</span></div>`).join('')
      : '<p class="empty-stage">The stage is empty. First bunny in gets the best spot.</p>';
    return;
  }
  if (G.ph === 'reveal' && !G.fin) {
    el.innerHTML = ps.map(p => {
      const label = G.mg ? p.k + ' of 4 \u00b7 +' + p.d : p.d ? '+' + p.d : (p.ch == null ? 'Too slow' : 'Wrong');
      return `<div class="rx ${p.here ? '' : 'away'}" style="--c:${BUN[p.b].c}">${anim(p.b, p.d ? 'cheer' : 'sulk')}<span class="rx-d ${p.d ? 'up' : 'zero'}">${label}</span><span class="rx-nm">${esc(p.nm)} \u00b7 ${p.s.toLocaleString('en')}</span></div>`;
    }).join('');
    return;
  }
  el.innerHTML = ps.map(p => {
    const hit = p.hit ? `<span class="pc-hit">${[...p.hit].map(k => { const w = POW.find(x => x.k === k); return `<img src="img/${w.img}.webp" alt="${esc(w.n)}">`; }).join('')}</span>` : '';
    const tick = p.done && TIMED.includes(G.ph) ? '<span class="pc-tick">In</span>' : '';
    return `<div class="pc ${p.here ? '' : 'away'}" style="--c:${BUN[p.b].c}">${hit}${tick}<div class="pc-av">${mini(p.b)}</div><div class="pc-nm">${esc(p.nm)}</div><div class="pc-sc">${G.fin ? p.st + '/' + TOP : p.s.toLocaleString('en')}</div></div>`;
  }).join('');
}
function tvRender() {
  const G = TV.G, tv = $('#tv');
  tv.dataset.ph = G.ph; tv.classList.toggle('fin', !!G.fin);
  $('#tvRound').textContent = G.ph === 'lobby' || G.ph === 'intro' ? '' : G.ph === 'end' ? 'Final result' : G.ph === 'climb' ? 'The finale'
    : G.fin ? 'Carrot Hill \u00b7 question ' + TV.fcount : 'Round ' + G.r + ' of ' + ROUNDS;
  const timed = TIMED.includes(G.ph), tm = $('#tvTimer');
  tm.hidden = !timed;
  if (timed && TV.barN !== G.n) { TV.barN = G.n; const bar = $('#tvBar'), fresh = bar.cloneNode(false); fresh.style.setProperty('--dur', G.dur + 's'); bar.replaceWith(fresh); $('#tvSecs').textContent = G.dur; }
  hostPose(['title', 'read', 'climb', 'intro'].includes(G.ph) ? 'talk' : G.ph === 'reveal' || G.ph === 'end' ? 'point' : 'idle');
  $('#tvMain').innerHTML = VIEW[G.ph](G);
  tvStrip();
  if (G.ph === 'lobby') drawQR();
  const movers = document.querySelectorAll('#tvMain [data-to]');
  if (movers.length) requestAnimationFrame(() => requestAnimationFrame(() => movers.forEach(m => { m.style[m.classList.contains('ln-fill') ? 'width' : 'left'] = m.dataset.to + '%'; })));
}
function drawQR() {
  const el = $('#qr'); if (!el) return;
  try {
    const q = window.qrcode(0, 'M'); q.addData(joinUrl()); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    el.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR code that opens this game on a phone"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#170a1e"/></svg>`;
  } catch { el.textContent = 'Open this same game on your phone.'; }
}
function confetti() {
  if (still) return;
  const cv = $('#confetti'), cx = cv.getContext('2d'), W = cv.width = cv.clientWidth, H = cv.height = cv.clientHeight;
  const cols = ['#ff8a1f', '#7ddc5c', '#ff8fc0', '#5fd6cc', '#ffd24a'], t0 = performance.now();
  const bits = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: -Math.random() * H, v: 2 + Math.random() * 4, w: 6 + Math.random() * 8, r: Math.random() * 6, c: pick(cols) }));
  (function step(t) {
    cx.clearRect(0, 0, W, H);
    if (t - t0 > 9000 || TV.G.ph !== 'end') return;
    for (const b of bits) { b.y += b.v; b.r += .08; if (b.y > H) b.y = -20;
      cx.save(); cx.translate(b.x + Math.sin(b.r) * 20, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); cx.restore(); }
    requestAnimationFrame(step);
  })(t0);
}
function soundOn() {
  if (TV.sound || TV.muted) return; TV.sound = true;
  const v = $('#filmV'); if (v) v.muted = false;
  if (TV.G.ph !== 'end' && TV.G.ph !== 'intro') music(['ask', 'sort', 'match'].includes(TV.G.ph) ? 'think' : 'lobby');
}
function tvClick(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, i = +b.dataset.i, me = TV.P.get('local'), G = TV.G;
  if (act === 'sound') { if (TV.sound) { TV.sound = false; TV.muted = true; music(TV.music); hush(); } else { TV.muted = false; soundOn(); } return tvRender(); }
  soundOn();
  if (act === 'start') return tvStart();
  if (act === 'skip') return endFilm();
  if (act === 'again') return tvLobby();
  if (act === 'voice') { TV.voice = !TV.voice; if (!TV.voice) hush(); return tvRender(); }
  if (act === 'fs') { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch {} return; }
  if (act === 'solo' && G.ph === 'lobby') {
    if (me) TV.P.delete('local'); else if (TV.P.size < MAXP) { const used = tvPlayers().map(p => p.b); TV.P.set('local', newPlayer('local', 'This screen', [0, 1, 2, 3, 4, 5, 6, 7].find(x => !used.includes(x)) || 0)); sfx('boing'); }
    tvPush(); return tvRender();
  }
  if (me && (act === 'vote' || act === 'ans') && tvAct(me, { k: act, c: i }) === true) { tvPush(); if (act === 'vote') tvRender(); else tvStrip(); }
}
function tvNet() {
  if (net) return;
  if (onClaude) { if (room) net = window.HopNet.roomHost(room); }
  else net = window.HopNet.peerHost(() => { if (mode === 'tv' && TV.G.ph === 'lobby') tvRender(); });
  if (net) tvPush();
}
function tvBoot() {
  for (const k of ['lobby', 'think', 'correct', 'wrong', 'splat', 'fanfare', 'boing', 'drumroll']) { const a = new Audio('audio/' + k + '.mp3'); a.preload = 'auto'; AUD[k] = a; }
  AUD.lobby.loop = AUD.think.loop = true; AUD.lobby.volume = .35; AUD.think.volume = .4;
  $('#tv').hidden = false; $('#tv').addEventListener('click', tvClick);
  if (!still) { const bg = $('#bgStage'); bg.src = 'vid/stage.mp4'; bg.play().catch(() => {}); }
  addEventListener('keydown', e => { const me = TV.P.get('local'); if (!me || TV.G.ph !== 'ask') return;
    const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    if (i >= 0 && tvAct(me, { k: 'ans', c: i }) === true) { tvPush(); tvStrip(); } });
  tvNet(); say(pick(LINES.lobby)); tvPush(); tvRender();
  TV.tick = setInterval(tvTick, 200);
}

/* ================= Phone ================= */
const PH = { id: '', nm: '', b: null, joined: false, act: null, key: '', view: '', G: null, sel: null, stage: 0, pk: null, pick: [], sab: null, nib: null, code: '', head: '', iv: null };

function phSend(act) {
  if (act !== undefined) PH.act = act;
  if (net) net.send({ id: PH.id, nm: PH.joined ? PH.nm : null, b: PH.joined ? PH.b : null, act: PH.act });
}
function phNet() {
  if (net) return;
  if (onClaude) { if (room) net = window.HopNet.roomJoin(room); }
  else if (PH.code) net = window.HopNet.peerJoin(PH.code, () => { if (mode === 'phone') phSync(); });
  if (net) phSend();
}
function phMe() { const G = PH.G; return G && Array.isArray(G.pl) ? G.pl.find(p => p && p.id === PH.id) : null; }
function others() { const G = PH.G; return G && Array.isArray(G.pl) ? G.pl.filter(p => p && p.id !== PH.id) : []; }
function takenBunnies() { return others().map(p => p.b); }
function maskOf(text) { const m = [...text].map(ch => !/[\p{L}\p{N}]/u.test(ch)); const idx = shuffle(m.map((v, i) => v ? -1 : i).filter(i => i >= 0)); idx.slice(0, Math.max(1, Math.ceil(idx.length * .45))).forEach(i => { m[i] = true; }); return m; }
function masked(text, m) { return [...text].map((ch, i) => m[i] ? ch : '\u00b7').join(''); }

function phSync() {
  const G = PH.G = net ? net.state() : null;
  let view;
  if (onClaude && !room) view = link === 'wait' ? 'wait' : 'nolink';
  else if (!onClaude && !PH.code) view = 'code';
  else if (!G) { const st = net ? net.status() : 'wait'; view = onClaude ? 'notv' : st === 'nocode' ? 'nocode' : st === 'off' ? 'offline' : 'finding'; }
  else if (!PH.joined) view = 'join';
  else if (G.ph !== 'lobby' && !phMe()) view = 'hopping';
  else view = G.ph;
  if (!PV[view]) view = 'wait';
  const key = G ? G.v + ':' + G.n : '';
  if (view !== PH.view || (key !== PH.key && view !== 'join')) {
    if (key !== PH.key) { PH.sel = null; PH.stage = 0; PH.pk = null; PH.pick = []; PH.sab = null; }
    PH.view = view; PH.key = key; phRender();
  } else phLive();
}
function phLive() {
  const me = phMe(), G = PH.G;
  const head = PH.joined && me ? `<span>${esc(cleanName(me.nm))}</span><b>${G.fin ? (+me.st || 0) + '/' + TOP : (+me.s || 0).toLocaleString('en')}</b><span class="mini" style="--c:${BUN[bunnyIdx(me.b) ?? 0].c}">${mini(bunnyIdx(me.b) ?? 0)}</span>` : '';
  if (head !== PH.head) { PH.head = head; $('#phMe').innerHTML = head; }
  if (PH.view === 'join') { const t = takenBunnies();
    if (PH.b != null && t.includes(PH.b)) PH.b = null;
    document.querySelectorAll('.bgrid button').forEach(b => { const i = +b.dataset.i; b.disabled = t.includes(i); b.classList.toggle('on', i === PH.b); });
    const j = $('#joinBtn'); if (j) j.disabled = !(cleanName($('#nm').value) && PH.b != null); }
  if (PH.view === 'lobby') { const c = $('#inCount'); if (c && G) c.textContent = (G.pl || []).length; }
}
const tvLink = '<button type="button" class="linkbtn" data-act="tv">Use this screen as the TV instead</button>';
const PV = {
  wait: () => `<div class="center"><h2>Connecting\u2026</h2><p class="lead">Finding the game's live link.</p></div>`,
  nolink: () => `<div class="center"><h2>No live link here</h2><p class="lead">Open this game from its own page while signed in to Claude. If it was shared with you, ask the owner to invite you to it.</p>${tvLink}</div>`,
  notv: () => `<div class="center"><img class="hero" src="img/host.webp" alt=""><h2>Looking for the TV\u2026</h2><p class="lead">Open Hop Quiz on the big screen and choose \u201cThis is the TV\u201d. This phone joins by itself.</p>${tvLink}</div>`,
  code: () => `<div class="center"><img class="hero small" src="img/host.webp" alt=""><h2>Join a game</h2><label for="codeIn">Room code from the TV</label>
      <input type="text" class="code" id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD">
      <button type="button" class="btn" data-act="code">Connect</button>${tvLink}</div>`,
  finding: () => `<div class="center"><img class="hero small" src="img/host.webp" alt=""><h2>Knocking on room ${esc(PH.code)}\u2026</h2><p class="lead">Keep the TV page open. This usually takes a few seconds.</p><button type="button" class="linkbtn" data-act="recode">Use a different code</button></div>`,
  nocode: () => `<div class="center"><h2>No room ${esc(PH.code)} yet</h2><p class="lead">Check the code on the TV. The TV page has to be open before phones can join. Trying again\u2026</p><button type="button" class="btn" data-act="recode">Enter another code</button></div>`,
  offline: () => `<div class="center"><h2>Cannot reach the room</h2><p class="lead">Check this phone\u2019s internet connection. Trying again\u2026</p><button type="button" class="linkbtn" data-act="recode">Use a different code</button></div>`,
  hopping: () => `<div class="center"><h2>Hopping in\u2026</h2><p class="lead">A game is running. You join at the next question, or the burrow is full (8 bunnies).</p></div>`,
  join() {
    return `<h2>Pick your bunny</h2>
      <div><label for="nm">Your name</label><input type="text" id="nm" maxlength="12" autocomplete="off" placeholder="Up to 12 letters" value="${esc(PH.nm)}"></div>
      <div class="bgrid">${BUN.map((b, i) => `<button type="button" data-act="bun" data-i="${i}"><img src="img/b${i}.webp" alt=""><span>${esc(b.n)}</span></button>`).join('')}</div>
      <button type="button" class="btn" id="joinBtn" data-act="join" disabled>Hop in</button>`;
  },
  lobby() {
    return `<div class="center">${anim(PH.b, 'idle', 'hero')}<h2>You're in, ${esc(PH.nm)}!</h2>
      <p class="lead"><span class="pill"><span id="inCount">${(PH.G.pl || []).length}</span> on stage</span> Start when everyone can see their bunny on the TV.</p>
      <button type="button" class="btn" data-act="start">Start the game</button>
      <button type="button" class="linkbtn" data-act="rename">Change name or bunny</button></div>`;
  },
  intro: () => `<div class="center">${anim(PH.b, 'idle', 'hero')}<h2>Showtime!</h2><p class="lead">Watch the TV. Down the rabbit hole we go.</p></div>`,
  title(G) { const k = KIND[G.kind] || KIND.pic; return `<div class="center"><h2 class="result yes">${esc(k.n)}</h2><p class="lead">${esc(k.d)}</p></div>`; },
  vote(G) {
    return `<h2>Pick a burrow</h2>${PH.sel == null ? `<div class="pbar" style="--dur:${+G.dur || 12}s"></div>` : ''}<div class="stack">${(G.cats || []).map((id, i) => { const c = CATS.find(x => x.id === id) || { id: 'odd', n: '?', d: '' };
      return `<button type="button" class="opt o${i} ${PH.sel === i ? 'picked' : PH.sel != null ? 'faded' : ''}" data-act="vote" data-i="${i}" ${PH.sel != null ? 'disabled' : ''}><img class="th" src="cat/${c.id}.webp" alt=""><span class="txt">${esc(c.n)}<small>${esc(c.d)}</small></span></button>`; }).join('')}</div>
      ${PH.sel != null ? '<p class="lead">Vote in. Watch the TV.</p>' : ''}`;
  },
  power(G) {
    if (PH.stage === 2) return `<div class="center"><h2>Trick set</h2><p class="lead">Keep a straight face.</p></div>`;
    if (PH.stage === 1) return `<h2>Who gets the ${esc(POW[PH.pk].n)}?</h2><div class="stack">${others().map(p => { const b = bunnyIdx(p.b) ?? 0;
        return `<button type="button" class="opt plain" data-act="tgt" data-id="${esc(p.id)}"><span class="mini" style="--c:${BUN[b].c};width:48px;height:48px;border-radius:50%;overflow:hidden;flex:none">${mini(b)}</span><span class="txt">${esc(cleanName(p.nm))}<small>${(+p.s || 0).toLocaleString('en')} pts</small></span></button>`; }).join('')}</div>
      <button type="button" class="linkbtn" data-act="back">Back</button>`;
    return `<h2>Dirty tricks</h2><div class="pbar" style="--dur:${+G.dur || 15}s"></div><div class="stack">${POW.map((w, i) =>
      `<button type="button" class="opt plain" data-act="pow" data-i="${i}"><img class="ic" src="img/${w.img}.webp" alt=""><span class="txt">${esc(w.n)}<small>${esc(w.d)}</small></span></button>`).join('')}</div>
      <button type="button" class="linkbtn" data-act="skip">Play nice this round</button>`;
  },
  read(G) {
    const mine = (G.hits || []).filter(h => Array.isArray(h) && h[1] === PH.id);
    return `<div class="center"><h2>Eyes on the TV</h2><p class="lead">Answers land here in a moment.</p>
      ${mine.length ? `<div class="hitlist">${mine.map(h => { const w = POW.find(x => x.k === h[2]) || POW[0], from = (G.pl || []).find(p => p.id === h[0]);
        return `<div><img src="img/${w.img}.webp" alt=""><span>${esc(w.n)} from ${esc(cleanName(from && from.nm) || 'a rival')}</span></div>`; }).join('')}</div>` : ''}</div>`;
  },
  ask(G) {
    const me = phMe(), hit = (me && typeof me.h === 'string') ? me.h : '', o = (G.q && G.q.o) || [];
    if (!PH.sab) PH.sab = { m: hit.includes('m') ? [4, 4, 4, 4] : null, f: hit.includes('f') ? 10 : 0, n: hit.includes('n') ? o.map(t => maskOf(String(t))) : null };
    const S = PH.sab, locked = PH.sel != null;
    const btns = o.map((t, i) => { t = String(t);
      const txt = S.n && !locked ? masked(t, S.n[i]) : t;
      const mush = S.m && S.m[i] > 0 && !locked ? `<span class="mush" data-act="mush" data-i="${i}" style="transform:scale(${.55 + S.m[i] * .1125})"><img src="img/mush.webp" alt="Carrot mush. Tap to wipe."></span>` : '';
      return `<button type="button" class="opt o${i} ${locked ? (PH.sel === i ? 'picked' : 'faded') : ''}" data-act="ans" data-i="${i}" ${locked ? 'disabled' : ''}><span class="let">${LET[i]}</span><span class="txt" id="pt${i}">${esc(txt)}</span>${mush}</button>`; }).join('');
    const ice = S.f > 0 && !locked ? `<button type="button" class="ice" data-act="ice"><img src="img/frost.webp" alt=""><span>Frozen! Tap to smash: <span id="iceN">${S.f}</span></span></button>` : '';
    return `${locked ? '' : `<div class="pbar" style="--dur:${+G.dur || 15}s"></div>`}<div class="icewrap"><div class="stack">${btns}</div>${ice}</div>
      <p class="lead">${locked ? 'Locked in. No take-backs.' : G.q && G.q.img ? 'Watch the picture on the TV. Tap when you know.' : 'Tap your answer. Faster is worth more.'}</p>`;
  },
  sort(G) {
    const it = (G.mg && G.mg.it) || [], locked = PH.sel != null;
    return `<h2>${esc(String((G.mg && G.mg.t) || ''))}</h2>${locked ? '' : `<div class="pbar" style="--dur:${+G.dur || 28}s"></div>`}
      <div class="stack">${it.map((t, i) => { const r = PH.pick.indexOf(i);
        return `<button type="button" class="opt plain" data-act="sortpick" data-i="${i}" ${locked ? 'disabled' : ''}><span class="let ${r >= 0 ? 'set' : ''}">${r >= 0 ? r + 1 : ''}</span><span class="txt">${esc(String(t))}</span></button>`; }).join('')}</div>
      ${locked ? '<p class="lead">Locked in. Watch the TV.</p>' : `<p class="lead">Tap them in order, first to last. Tap again to undo.</p><button type="button" class="btn" data-act="sortlock" ${PH.pick.length === 4 ? '' : 'disabled'}>Lock it in</button>`}`;
  },
  match(G) {
    const m = G.mg || {}, L = m.L || [], R = m.R || [], j = PH.pick.length, locked = PH.sel != null;
    if (locked) return `<div class="center"><h2>Pairs locked</h2><div class="hitlist">${L.map((l, i) => `<div><span>${esc(String(l))} \u2192 ${esc(String(R[PH.pick[i]] ?? ''))}</span></div>`).join('')}</div><p class="lead">Watch the TV.</p></div>`;
    return `<div class="pbar" style="--dur:${+G.dur || 32}s"></div><div class="matchq"><small>Pair ${j + 1} of 4. Which one goes with\u2026</small>${esc(String(L[j] ?? ''))}</div>
      <div class="stack">${R.map((t, i) => `<button type="button" class="opt o${i} ${PH.pick.includes(i) ? 'faded' : ''}" data-act="matchpick" data-i="${i}" ${PH.pick.includes(i) ? 'disabled' : ''}><span class="let">${LET[i]}</span><span class="txt">${esc(String(t))}</span></button>`).join('')}</div>
      ${j ? '<button type="button" class="linkbtn" data-act="matchreset">Start over</button>' : ''}`;
  },
  reveal(G) {
    const me = phMe() || {}, b = PH.b ?? 0;
    if (G.mg) { const k = +me.k || 0;
      return `<div class="center">${anim(b, me.d ? 'cheer' : 'sulk', 'hero small')}<h2 class="result ${k >= 2 ? 'yes' : 'no'}">${k} of 4 right</h2>
        <p class="pill">+${+me.d || 0} \u00b7 ${(+me.s || 0).toLocaleString('en')} pts</p></div>`; }
    const right = me.c === G.ok, o = (G.q && G.q.o) || [];
    return `<div class="center">${anim(b, right ? 'cheer' : 'sulk', 'hero small')}<h2 class="result ${right ? 'yes' : 'no'}">${right ? 'Correct!' : me.c === -1 ? 'Too slow' : 'Wrong'}</h2>
      <p class="lead">It was <b>${esc(String(o[G.ok] ?? ''))}</b>.</p>
      <p class="pill">${G.fin ? (me.d ? 'Up ' + me.d + ' steps' : 'No climb') + ' \u00b7 step ' + (+me.st || 0) + ' of ' + TOP : (me.d ? '+' + me.d : '+0') + ' \u00b7 ' + (+me.s || 0).toLocaleString('en') + ' pts'}</p></div>`;
  },
  climb() { const me = phMe() || {};
    return `<div class="center">${anim(PH.b ?? 0, 'idle', 'hero')}<h2>The Carrot Hill</h2><p class="lead">You start on step <b>${+me.st || 0}</b> of ${TOP}. Right answers climb 2, the fastest right answer climbs 3.</p></div>`; },
  end(G) {
    const pl = (G.pl || []).slice().sort((a, b) => (b.st - a.st) || (b.s - a.s)), place = pl.findIndex(p => p.id === PH.id) + 1, won = G.win === PH.id;
    return `<div class="center">${anim(PH.b ?? 0, won ? 'cheer' : place <= 2 ? 'idle' : 'sulk', 'hero')}<h2 class="result ${won ? 'yes' : ''}">${won ? 'You win!' : 'You came ' + place + ordinal(place)}</h2>
      <p class="lead">${won ? 'Top of the hill. The golden carrot is yours.' : 'So close to the carrot.'}</p><button type="button" class="btn" data-act="again">Play again</button></div>`;
  }
};
function ordinal(n) { return n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'; }
function phRender() {
  clearInterval(PH.nib); PH.nib = null;
  $('#phMain').innerHTML = (PV[PH.view] || PV.wait)(PH.G || {});
  phLive();
  if (PH.view === 'join') $('#nm').addEventListener('input', phLive);
  if (PH.view === 'ask' && PH.sab && PH.sab.n && PH.sel == null) PH.nib = setInterval(() => {
    const o = (PH.G && PH.G.q && PH.G.q.o) || [];
    PH.sab.n.forEach((m, i) => { const hid = m.map((v, j) => v ? -1 : j).filter(j => j >= 0); if (hid.length) m[pick(hid)] = true;
      const el = $('#pt' + i); if (el) el.textContent = masked(String(o[i]), m); });
  }, 650);
}
function phClick(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, i = +b.dataset.i, G = PH.G, n = G ? G.n : 0;
  if (act === 'tv') return setMode('tv');
  if (act === 'code') { const c = ($('#codeIn').value || '').toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) return;
    PH.code = c; try { location.hash = 'join-' + c; } catch {} phNet(); PH.view = ''; return phSync(); }
  if (act === 'recode') { if (net) { net.leave(); net = null; } PH.code = ''; try { location.hash = 'play'; } catch {} PH.view = ''; return phSync(); }
  if (act === 'bun') { PH.b = i; return phLive(); }
  if (act === 'join') { const nm = cleanName($('#nm').value); if (!nm || PH.b == null) return;
    PH.nm = nm; PH.joined = true; store.set('hopquiz.nm', nm); store.set('hopquiz.b', String(PH.b)); phSend(); PH.view = ''; return phSync(); }
  if (act === 'rename') { PH.joined = false; phSend(); PH.view = ''; return phSync(); }
  if (act === 'start') return phSend({ n, k: 'start' });
  if (act === 'again') return phSend({ n, k: 'again' });
  if (act === 'vote' && PH.sel == null) { PH.sel = i; phSend({ n, k: 'vote', c: i }); return phRender(); }
  if (act === 'pow') { PH.pk = i; PH.stage = 1; return phRender(); }
  if (act === 'back') { PH.stage = 0; return phRender(); }
  if (act === 'skip') { PH.stage = 2; phSend({ n, k: 'pow', c: -1 }); return phRender(); }
  if (act === 'tgt') { PH.stage = 2; phSend({ n, k: 'pow', c: PH.pk, t: b.dataset.id }); return phRender(); }
  if (act === 'mush') { e.stopPropagation(); const S = PH.sab; if (!S || !S.m) return; S.m[i]--; if (S.m[i] <= 0) b.remove(); else b.style.transform = `scale(${.55 + S.m[i] * .1125})`; return; }
  if (act === 'ice') { const S = PH.sab; if (!S) return; S.f--; if (S.f <= 0) b.remove(); else $('#iceN').textContent = S.f; return; }
  if (act === 'ans' && PH.sel == null) { PH.sel = i; phSend({ n, k: 'ans', c: i }); return phRender(); }
  if (act === 'sortpick' && PH.sel == null) { const at = PH.pick.indexOf(i); if (at >= 0) PH.pick.splice(at, 1); else if (PH.pick.length < 4) PH.pick.push(i); return phRender(); }
  if (act === 'sortlock' && PH.sel == null && PH.pick.length === 4) { PH.sel = 1; phSend({ n, k: 'sort', c: PH.pick.slice() }); return phRender(); }
  if (act === 'matchpick' && PH.sel == null && !PH.pick.includes(i)) { PH.pick.push(i);
    if (PH.pick.length === 4) { PH.sel = 1; phSend({ n, k: 'match', c: PH.pick.slice() }); } return phRender(); }
  if (act === 'matchreset' && PH.sel == null) { PH.pick = []; return phRender(); }
}
function phBoot() {
  PH.id = store.get('hopquiz.pid') || ('p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36));
  store.set('hopquiz.pid', PH.id);
  if (!PH.nm) PH.nm = cleanName(store.get('hopquiz.nm') || '');
  if (PH.b == null) PH.b = bunnyIdx(+(store.get('hopquiz.b') ?? NaN));
  const m = /^#join-([A-Za-z]{4})$/.exec(location.hash); if (m) PH.code = m[1].toUpperCase();
  $('#ph').hidden = false; $('#ph').addEventListener('click', phClick);
  $('#ph').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'codeIn') { e.preventDefault(); const b = document.querySelector('[data-act=code]'); if (b) b.click(); } });
  phNet(); phSync(); PH.iv = setInterval(phSync, 300);
}

/* ================= Shared start-up ================= */
function setMode(m) {
  if (mode === m) return;
  if (mode === 'phone') {
    clearInterval(PH.iv); clearInterval(PH.nib); $('#ph').hidden = true;
    if (net) { net.leave(); net = null; }
    try { location.hash = ''; } catch {}
  }
  mode = m; $('#chooser').hidden = true;
  if (m === 'phone') { try { if (!/^#join-/.test(location.hash)) location.hash = 'play'; } catch {} phBoot(); } else tvBoot();
}
function refresh() { if (mode === 'tv' && TV.G.ph === 'lobby') tvRender(); if (mode === 'phone') phSync(); }
async function connect() {
  if (!onClaude) return;
  let r = null;
  try { r = await window.claude.use('room'); } catch {}
  room = r; link = r ? 'on' : 'off';
  if (r) {
    r.onPeers(() => { if (mode === 'phone') phSync(); }, () => { room = null; net = null; link = 'off'; refresh(); });
    if (mode === 'tv') tvNet(); if (mode === 'phone') phNet();
  }
  refresh();
  try { tts = await window.claude.use('tts'); } catch {}
  refresh();
}
function start(saved) {
  saved = saved || {};
  if (typeof saved.nm === 'string') { PH.nm = cleanName(saved.nm); PH.b = bunnyIdx(saved.b); PH.joined = !!saved.joined && !!PH.nm && PH.b != null; }
  $('#chooser').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  const guess = matchMedia('(max-width:760px)').matches ? 'phone' : 'tv';
  $(guess === 'phone' ? '#pickPhone' : '#pickTv').classList.add('suggest');
  const want = saved.mode || (location.hash === '#play' || /^#join-/.test(location.hash) ? 'phone' : null);
  if (want) setMode(want);
  connect();
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ mode, nm: PH.nm, b: PH.b, joined: PH.joined }));
}
const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
