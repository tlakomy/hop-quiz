// Carrot Clash: the TV show and the phone controller. Transport lives in net.js, texts in i18n.js.
(() => {
'use strict';

/* Set only for the Claude-hosted copy: its own address, for the join code. */
const GAME_URL = '';

const L = window.HOP_L, PLD = window.HOP_PL || {};
const BUNC = ['#a9b8b0', '#ff8fc0', '#e2684a', '#5fd6cc', '#f6dc9c', '#c3cad6', '#b58cf0', '#dcae74', '#e23d5b', '#ffd23f', '#d94fd0', '#a6e22e', '#2fa866', '#ff9d2e', '#a5744a'];
const BUN_EN = ['Professor Thistle', 'Disco Clover', 'Captain Radish', 'Nova', 'Chef Butterbean', 'Sir Hopsalot', 'Riot', 'Inspector Burrows', 'Queen Marzipan', 'Doctor Petunia', 'Bonny Bramble', 'Coach Pepper', 'Par-Tee Pete', 'Frankie Mustard', 'Miss Spud'];
const NB = BUNC.length;
const XM = window.HOP_XMAS || {}, BV = window.HOP_BV || {};
const xsrc = X => X ? { xmas: X.qs, pic: X.pics, sort: X.sorts, match: X.match, tf: X.tf, guess: X.guess } : {};
const DATA = {
  en: { cats: window.HOP_CATS, bun: BUN_EN, vo: window.HOP_VO || {}, dir: 'audio/vo/', x: XM.en, xs: xsrc(XM.en), bv: BV.en || [],
    src: Object.assign({}, window.HOP_QS, { pic: window.HOP_PICS, sort: window.HOP_SORTS, match: window.HOP_MATCH, tf: window.HOP_TF, guess: window.HOP_GUESS, top: window.HOP_TOP || [] }) },
  pl: { cats: PLD.cats, bun: PLD.bun, vo: window.HOP_VO_PL || {}, dir: 'audio/vo_pl/', x: XM.pl, xs: xsrc(XM.pl), bv: BV.pl || [],
    src: Object.assign({}, PLD.qs, { pic: PLD.pics, sort: PLD.sorts, match: PLD.match, tf: PLD.tf, guess: PLD.guess, top: PLD.top || [] }) }
};
const POW = [{ k: 'm', img: 'mush' }, { k: 'f', img: 'frost' }, { k: 'n', img: 'nibble' }, { k: 's', img: 'spin' }, { k: 'd', img: 'torch' }, { k: 'u', img: 'flip' }];
/* Arcade mini-games: the phone keeps the score itself (no network lag in the way) and reports it. */
const ARC = ['whack', 'reflex', 'tug', 'stop', 'throw'], ARC_WAIT = 3000, WH = { dur: 15000, step: 620, show: 820, mole: .22 }, TUG_DUR = 15000, TUG_WIN = 12, REFLEX_N = 3, THROW_N = 3;
const MINIS = ['sort', 'match', 'tf', 'guess', 'dash', 'top'].concat(ARC);
const TITLE_VO = { pic: 'pict', sort: 'sortt', match: 'matcht', tf: 'tft', guess: 'guesst', dash: 'dasht', top: 'topt', whack: 'whackt', reflex: 'reflext', tug: 'tugt', stop: 'stopt', throw: 'throwt' };
const LEN = { s: 8, m: 16, l: 24 };
/* A game is as long as the clock says, not a fixed number of rounds: quick groups get more rounds.
   The finale, the awards and the winner's screen take about FIN_RESERVE minutes of the total. */
const MINS = { s: 15, m: 30, l: 45 }, FIN_RESERVE = 6.5, SEQ_N = 180, VERSION = '1.7.2';
/* Seconds for each decision. */
const SEC = { vote: 20, cat: 3.2, power: 25, ask: 22, pic: 24, fin: 16, title: 7, sort: 45, match: 50, tf: 45, guess: 30, dash: 18, top: 40, whack: 20, reflex: 26, tug: 19, stop: 15, throw: 26, reveal: 8.5, climb: 17 };
const TOP = 50, HEAD = 20, GOLD_EVERY = 5, TAIL_GAP = 6, MAXP = 8, BADGE_MAX = 6, FINAL_MAX = 22, LET = 'ABCD', DASH_GOAL = 60, DASH_WAIT = 3000;
const TIMED = ['vote', 'power', 'ask', 'sort', 'match', 'tf', 'guess', 'dash', 'top'].concat(ARC);
/* Looping music beds and their volumes. */
const MUS = { lobby: .35, lobby2: .35, xmas: .35, think: .4, mini: .38, dash: .45, fin: .6, gala: .4 };
/* Every category has its own tune, played from the moment it is chosen until the answer is revealed. */
for (const c of ['hole', 'patch', 'hist', 'wild', 'star', 'globe', 'screen', 'odd', 'music', 'sport', 'tech', 'myth', 'games', 'y90', 'y00', 'body']) MUS['c_' + c] = .38;
/* Special awards: [name, player statistic, smallest value that earns it]. */
const AWARDS = [['fast', 'fastN', 1], ['brain', 'okN', 1], ['sab', 'pwN', 1], ['streak', 'maxStr', 3], ['mini', 'miniPts', 1], ['victim', 'hitN', 1], ['slow', 'slowN', 2]];
const STATS = { okN: 0, fastN: 0, pwN: 0, hitN: 0, maxStr: 0, miniPts: 0, slowN: 0 };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const cleanName = v => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 12) : '';
const bunnyIdx = v => Number.isInteger(v) && v >= 0 && v < NB ? v : null;
const isPerm = c => Array.isArray(c) && c.length === 4 && new Set(c).size === 4 && c.every(x => x === 0 || x === 1 || x === 2 || x === 3);
const isBits = c => Array.isArray(c) && c.length === 6 && c.every(x => x === 0 || x === 1);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Light effects for weak screens (many TVs): if the page keeps drawing under
   24 frames a second, looping decorations stop and confetti gets lighter.
   The choice is remembered on that device; ?fx=full or ?fx=lite overrides it. */
const FXQ = (() => {
  const root = document.documentElement, key = 'hopquiz.fx', want = new URLSearchParams(location.search).get('fx');
  const get = () => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(key, v); } catch (e) {} };
  if (want === 'full' || want === 'lite') set(want);
  const q = { lite: get() === 'lite' };
  root.classList.toggle('lowfx', q.lite);
  if (want !== 'full' && !q.lite && !still) {
    let n = 0, t0 = 0, prev = 0, slow = 0;
    const tick = t => {
      if (q.lite) return;
      if (!t0 || t - prev > 1000 || document.hidden) { t0 = t; n = 0; }
      prev = t; n++;
      if (t - t0 >= 3000) {
        const fps = n * 1000 / (t - t0); t0 = t; n = 0;
        slow = fps < 24 ? slow + 1 : 0;
        if (slow >= 2) { q.lite = true; root.classList.add('lowfx'); set('lite'); if (q.onLite) q.onLite(); return; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return q;
})();

/* Language: the TV chooses it and phones follow the TV. */
let LG = store.get('hopquiz.lg'); if (LG !== 'en' && LG !== 'pl') LG = /^pl/i.test(navigator.language || '') ? 'pl' : 'en';
const t = (k, ...a) => { const d = L[LG] || L.en, s = k in d ? d[k] : L.en[k]; return typeof s === 'function' ? s(...a) : s == null ? k : s; };
const D = () => DATA[LG] || DATA.en;
const bname = b => (D().bun && D().bun[b]) || BUN_EN[b] || '';
const catOf = id => (id === 'xmas' && D().x ? D().x.cat : (D().cats || []).find(c => c.id === id)) || { id, n: '', d: '' };
const num = v => (+v || 0).toLocaleString(LG);
const mini = b => `<img src="img/b${b}.webp" alt="">`;
/* Bump ANIM_V whenever animation files are replaced, so screens do not keep showing cached old ones. */
const ANIM_V = 3;
const winUrl = b => 'anim/win_b' + b + '.webp?a=' + ANIM_V;
const anim = (b, state, cls) => `<img ${cls ? `class="${cls}" ` : ''}src="anim/b${b}_${state}.webp?a=${ANIM_V}" data-fb="img/b${b}.webp" alt="${esc(bname(b))}">`;
const ICP = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  pad: '<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="12" r="1.2"/>',
  fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n]}</svg>`;
const chip = (act, icon, label, on) => `<button type="button" class="btn quiet chip ${on === true ? 'on' : ''}" data-act="${act}">${ic(icon)}<span>${esc(label)}</span>${on == null ? '' : '<i class="lamp"></i>'}</button>`;
function applyStatic() {
  showVersion();
  document.documentElement.lang = LG;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-lang]').forEach(el => el.classList.toggle('on', el.dataset.lang === LG));
}

/* Scoring rules (pure). */
function points(right, ms, durMs) { return right ? 500 + Math.round(500 * (1 - clamp(ms / durMs, 0, 1))) : 0; }
function miniPoints(k, ms, durMs) { return 250 * k + (k === 4 ? Math.round(250 * (1 - clamp(ms / durMs, 0, 1))) : 0); }
function tfPoints(k, ms, durMs) { return 150 * k + (k === 6 ? Math.round(100 * (1 - clamp(ms / durMs, 0, 1))) : 0); }
/* Top five: any five picks out of eight contain at least two hits, so every hit still counts the same. */
function topPoints(k, ms, durMs) { return 200 * k + (k === 5 ? Math.round(200 * (1 - clamp(ms / durMs, 0, 1))) : 0); }
function isPick5(c) { return Array.isArray(c) && c.length === 5 && c.every(i => Number.isInteger(i) && i >= 0 && i < 8) && new Set(c).size === 5; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
/* Every phone gets the same burrows in the same order: [{ h: burrow 0-8, m: mole? }]. */
function whackSeq(seed) { const r = mulberry(seed), n = Math.floor(WH.dur / WH.step), out = []; let last = -1;
  for (let i = 0; i < n; i++) { let h = Math.floor(r() * 9); if (h === last) h = (h + 1 + Math.floor(r() * 7)) % 9; const m = r() < WH.mole && i > 0; out.push({ h, m }); last = h; } return out; }
const fmtSec = ms => (ms / 1000).toFixed(2).replace('.', LG === 'pl' ? ',' : '.') + ' s';
const tugOk = () => tvPlayers().filter(p => p.here && p.id !== 'local').length >= 2;
function rankPoints(rank, table, rest) { return rank <= table.length ? table[rank - 1] : rest; }
/* A small thank-you for a run of right answers: +20 for the second in a row, up to +100. */
function streakBonus(n) { return n >= 2 ? Math.min(100, 20 * (n - 1)) : 0; }
/* The finale: the points leader starts on step HEAD of TOP, everyone else in proportion to their points.
   A right answer climbs 2; the fastest right answer climbs 2 more and the second fastest 1 more; anyone
   TAIL_GAP or more steps behind the leader gets a tailwind of 1; every GOLD_EVERY-th question counts double. */
function headStart(score, best) { return best > 0 ? Math.round(HEAD * score / best) : 0; }
function buildSeq(n) {
  const minis = []; while (minis.length < n) { const more = shuffle(MINIS); if (minis.length && more[0] === minis[minis.length - 1]) more.push(more.shift()); minis.push(...more); }
  const pat = ['quiz', 'mini', 'quiz', 'pic', 'quiz', 'mini'], seq = []; let mi = 0;
  for (let i = 0; i < n; i++) seq.push(pat[i % 6] === 'mini' ? minis[mi++] : pat[i % 6]);
  return seq;
}

const onClaude = !!(window.claude && window.claude.use);
let room = null, link = onClaude ? 'wait' : 'on', mode = null, net = null, wake = null;

/* A missing animation falls back to the still picture. */
document.addEventListener('error', e => { const el = e.target; if (el && el.tagName === 'IMG' && el.dataset.fb) { const fb = el.dataset.fb; delete el.dataset.fb; el.classList.add('fb'); el.src = fb; } }, true);

/* Keep the page from zooming, scrolling away or going to sleep in the middle of a game. */
function guardPage() {
  const stop = e => e.preventDefault();
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  /* A second tap within 320 ms would be a double tap (zoom). It is cancelled, and passed on as a click
     by hand, so that quick tapping still counts every tap. */
  let last = 0, sx = 0, sy = 0;
  document.addEventListener('touchstart', e => { const p = e.touches && e.touches[0]; if (p) { sx = p.clientX; sy = p.clientY; } }, { passive: true });
  document.addEventListener('touchend', e => { const now = Date.now(), el = e.target, tag = el && el.tagName;
    if (now - last < 320 && tag !== 'INPUT') { e.preventDefault();
      const p = e.changedTouches && e.changedTouches[0];
      if (p && !(e.touches && e.touches.length) && Math.abs(p.clientX - sx) < 14 && Math.abs(p.clientY - sy) < 14 && el && typeof el.click === 'function') el.click(); }
    last = now; }, { passive: false });
  document.addEventListener('contextmenu', e => { if (!(e.target && e.target.tagName === 'INPUT')) e.preventDefault(); });
  addEventListener('beforeunload', e => {
    const busy = mode === 'tv' ? TV.P.size && !['lobby', 'end'].includes(TV.G.ph) : mode === 'phone' && PH.joined && PH.G && !['lobby', 'end'].includes(PH.G.ph);
    if (busy) { e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') stayAwake(); });
}
function stayAwake() { try { if (navigator.wakeLock && (!wake || wake.released)) navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => {}); } catch {} }
function buzz(p) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch {} }

/* ================= TV ================= */
const TV = { G: { v: 0, ph: 'lobby', n: 0, r: 0, rt: LEN.l, fin: false, dur: 0, lg: LG, len: 'm', pk: 'c' }, P: new Map(), deck: {}, deckN: {}, seq: [], cur: null, end: 0, t0: 0, rush: false,
  sound: false, muted: false, voice: true, fcount: 0, tick: null, music: 'lobby', barN: -1, host: '', lastSec: -1, cd: '' };
const AUD = {};

/* ---- sound ----
   Everything is mixed in one Web Audio output. Many TV browsers can play only one <audio> element at a time,
   which silenced the music and cut voices off; mixing the sound here avoids that.
   Where Web Audio is missing, plain <audio> elements are used instead. */
const SFX = ['correct', 'wrong', 'splat', 'fanfare', 'boing', 'drumroll'];
const SND = { ac: null, ok: false, buf: new Map(), wait: new Map(), tr: {}, pos: {}, out: null, bus: null };
function sndInit() {
  if (SND.ac) { try { if (SND.ac.state !== 'running' && !TV.G.pz) SND.ac.resume(); } catch {} return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && window.fetch) try {
    const ac = SND.ac = new AC();
    SND.out = ac.createGain(); SND.out.connect(ac.destination);
    SND.bus = ac.createGain(); SND.bus.connect(SND.out);            // music; dips while the host speaks
    SND.ok = true; if (ac.state !== 'running') ac.resume();
    document.addEventListener('visibilitychange', () => { try { if (!document.hidden && ac.state !== 'running' && !TV.G.pz) ac.resume(); } catch {} });
    for (const k of SFX) sndLoad('audio/' + k + '.mp3', true).catch(() => {});
  } catch { SND.ok = false; }
  if (!SND.ok && !AUD.correct) {
    for (const k of SFX) { const a = new Audio('audio/' + k + '.mp3'); a.preload = 'auto'; AUD[k] = a; }
    for (const k of Object.keys(MUS)) { const a = new Audio('audio/' + k + '.mp3'); a.preload = k.indexOf('c_') ? 'auto' : 'none'; a.loop = true; a.volume = 0; AUD[k] = a; }
  }
}
function sndLoad(url, keep) {
  if (SND.buf.has(url)) return Promise.resolve(SND.buf.get(url));
  if (SND.wait.has(url)) return SND.wait.get(url);
  const p = fetch(url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
    .then(ab => new Promise((res, rej) => { try { const q = SND.ac.decodeAudioData(ab, res, rej); if (q && q.catch) q.catch(rej); } catch (e) { rej(e); } }))
    .then(b => { SND.wait.delete(url); if (keep) SND.buf.set(url, b); return b; }, e => { SND.wait.delete(url); throw e; });
  SND.wait.set(url, p); return p;
}
/* Plays one clip. Returns a handle with stop(); onend runs once, also when the clip could not be played. */
function sndPlay(url, vol, onend, keep) {
  const h = { off: false, src: null, stop() { h.off = true; try { if (h.src) h.src.stop(); } catch {} } };
  const end = () => { if (onend) { const f = onend; onend = null; f(); } };
  sndLoad(url, keep).then(b => {
    if (h.off || !TV.sound) return end();
    const ac = SND.ac, src = h.src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = b; g.gain.value = vol == null ? 1 : vol; src.connect(g); g.connect(SND.out);
    src.onended = end; src.start();
  }).catch(end);
  return h;
}
const isMusic = u => { const m = /audio\/(\w+)\.mp3$/.exec(u); return !!m && MUS[m[1]] != null; };
function catTrack() { const G = TV.G; return G.fin ? 'fin' : G.kind !== 'quiz' ? 'think' : G.cat === 'xmas' ? 'xmas' : MUS['c_' + G.cat] ? 'c_' + G.cat : 'think'; }
function sndMusic() {
  const ac = SND.ac, want = TV.sound ? TV.music : null, now = ac.currentTime;
  for (const k of Object.keys(SND.tr)) if (k !== want) { const tr = SND.tr[k]; delete SND.tr[k];
    SND.pos[k] = (tr.off + now - tr.at) % tr.src.buffer.duration;          // come back where it left off
    try { tr.g.gain.cancelScheduledValues(now); tr.g.gain.setValueAtTime(tr.g.gain.value, now); tr.g.gain.linearRampToValueAtTime(0, now + .6); tr.src.stop(now + .65); } catch {} }
  if (!want || SND.tr[want] || !MUS[want]) return;
  const url = 'audio/' + want + '.mp3';
  sndLoad(url, true).then(b => {
    if (TV.music !== want || !TV.sound || SND.tr[want]) return;
    const src = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime, off = (SND.pos[want] || 0) % b.duration;
    src.buffer = b; src.loop = true; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(MUS[want], t0 + .6);
    src.connect(g); g.connect(SND.bus); src.start(0, off); SND.tr[want] = { src, g, at: t0, off };
    /* Decoded music is large, so only the tracks likely to return soon stay in memory. */
    const keep = new Set([url, 'audio/' + bed() + '.mp3', 'audio/think.mp3', 'audio/fin.mp3']);
    for (const u of [...SND.buf.keys()]) if (isMusic(u) && !keep.has(u)) SND.buf.delete(u);
  }).catch(() => {});
}
function sfx(k) {
  if (!TV.sound) return;
  if (SND.ok) return void sndPlay('audio/' + k + '.mp3', 1, null, true);
  if (AUD[k]) try { AUD[k].currentTime = 0; AUD[k].play().catch(() => {}); } catch {}
}
/* Music: one track is wanted at a time. Tracks fade in and out over about half a second instead of
   stopping dead, and all of them dip while the host speaks. */
const MIX = { lv: {}, dk: 1, dkWant: 1, t: null };
function mixStep() {
  let moving = false;
  if (Math.abs(MIX.dk - MIX.dkWant) > .02) { MIX.dk += (MIX.dkWant - MIX.dk) * .3; moving = true; } else MIX.dk = MIX.dkWant;
  for (const m of Object.keys(MUS)) { const a = AUD[m]; if (!a) continue;
    const want = TV.sound && TV.music === m && !TV.G.pz ? 1 : 0, cur = MIX.lv[m] || 0;
    const next = Math.abs(want - cur) <= .1 ? want : cur + (want > cur ? .1 : -.1);
    MIX.lv[m] = next; if (next !== want) moving = true;
    try { a.volume = Math.max(0, Math.min(1, MUS[m] * next * MIX.dk)); } catch {}
    if (want && a.paused) a.play().catch(() => {});
    if (!want && next === 0 && !a.paused) a.pause();
  }
  if (!moving && MIX.t) { clearInterval(MIX.t); MIX.t = null; }
}
function mixKick() { if (!MIX.t) MIX.t = setInterval(mixStep, 50); mixStep(); }
function music(k) { TV.music = k; if (SND.ok) sndMusic(); else mixKick(); }
function duck(on) {
  const low = TV.G.fin && TV.G.ph !== 'end' ? .62 : .3;      // the finale keeps its music up under the host
  if (SND.ok) { try { SND.bus.gain.setTargetAtTime(on ? low : 1, SND.ac.currentTime, .08); } catch {} return; }
  MIX.dkWant = on ? low : 1; mixKick();
}
function bed() { return TV.G.pk === 'x' && D().x ? 'xmas' : TV.bedTrack || 'lobby'; }
/* Runs f later in the same phase. While the game is paused it waits. */
function later(ms, f) { const n = TV.G.n; (function go(w) { setTimeout(() => { if (TV.G.n !== n) return; if (TV.G.pz) return go(300); f(); }, w); })(ms); }
/* ---- pause: any phone or the TV can stop the clock; nothing is lost and every timer picks up where it was ---- */
const canPause = () => !['lobby', 'end'].includes(TV.G.ph);
function pzShow() {
  const G = TV.G, on = !!G.pz, b = $('#tvPzBtn');
  $('#tv').classList.toggle('pz', on); $('#tvPz').hidden = !on; $('#tvPzBy').textContent = on && G.pzBy ? t('pausedBy', G.pzBy) : '';
  if (b) b.hidden = on || ['lobby', 'end', 'intro'].includes(G.ph);
}
function tvPause(on, by) {
  const G = TV.G, now = Date.now(); on = !!on;
  if (on === !!G.pz || (on && !canPause()) || now - (TV.pzT || 0) < 700) return false;
  TV.pzT = now;
  if (on) { G.pz = 1; G.pzBy = by || ''; TV.pzAt = now; }
  else { const d = now - TV.pzAt; delete G.pz; delete G.pzBy; TV.t0 += d; if (TV.end) TV.end += d; if (TV.g0) TV.g0 += d; }
  if (SND.ok) { try { if (on) SND.ac.suspend(); else SND.ac.resume(); } catch {} } else mixKick();
  const v = $('#filmV'); if (G.ph === 'intro' && v && v.getAttribute('src')) try { if (on) v.pause(); else { const q = v.play(); if (q && q.catch) q.catch(() => {}); } } catch {}
  tvPush(); pzShow();
  return true;
}
/* Each bunny has its own voice: a hello, two cheers, two groans and a winner's line. */
function bsay(b, key) {
  const set = (D().bv || [])[b]; if (!set || !set[key]) return '';
  const url = 'audio/bv/' + LG + '/b' + b + '_' + key + '.mp3';
  if (TV.sound) quiet(() => { if (!TV.sound) return;
    if (SND.ok) sndPlay(url, .95); else try { const a = new Audio(url); a.volume = .95; a.play().catch(() => {}); } catch {} });
  return set[key];
}
/* A bunny waits (up to about four seconds) for the host to finish, so two voices don't talk over each other. */
function quiet(f, n) { if (!TV.voOn || (n | 0) > 26) return f(); setTimeout(() => quiet(f, (n | 0) + 1), 150); }
function hostLobby() { host(TV.G.pk === 'x' && D().x ? 'xmas' : 'lobby'); }
/* Small synthesised blips for the countdown and the score counters. */
function beep(freq, dur, vol, type) {
  if (!TV.sound) return;
  try {
    const ac = SND.ac || TV.ac || (TV.ac = new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime;
    o.type = type || 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(vol || .08, now); g.gain.exponentialRampToValueAtTime(.0001, now + dur);
    o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + dur + .02);
  } catch {}
}
/* The host speaks in recorded clips. Each group is played in shuffled order, so lines don't repeat back to back. */
function voice(key) {
  if (!TV.voice || !TV.sound) return say(D().vo[key]);
  /* A line that is still being spoken is allowed to finish; the newest waiting line follows it. */
  if (TV.voOn && Date.now() - TV.voAt < 12000) { TV.voNext = { key, at: Date.now() }; return; }
  voPlay(key);
}
function voPlay(key) {
  let fin = false; const url = D().dir + key + '.mp3', done = () => {
    if (fin) return; fin = true;
    TV.voOn = false; const q = TV.voNext; TV.voNext = null;
    if (q && Date.now() - q.at < 3500 && TV.voice && TV.sound) voPlay(q.key); else duck(false); };
  TV.voNext = null; TV.voOn = true; TV.voAt = Date.now(); TV.voKill = () => { fin = true; }; say(D().vo[key]); duck(true);
  if (SND.ok) { TV.voH = sndPlay(url, 1, done); return; }
  const a = TV.vo || (TV.vo = new Audio());
  a.onended = a.onerror = done; a.onpause = () => { if (!a.ended && !fin) { fin = true; TV.voOn = false; duck(false); } };
  try { a.src = url; const p = a.play(); if (p && p.catch) p.catch(done); } catch { done(); }
}
function hush() {
  TV.voNext = null; TV.voOn = false; if (TV.voKill) TV.voKill();
  if (TV.voH) { TV.voH.stop(); TV.voH = null; }
  try { if (TV.vo) TV.vo.pause(); } catch {}
  duck(false);
}
function host(group) {
  const VO = D().vo, all = Object.keys(VO).filter(k => k.replace(/\d+$/, '') === group); if (!all.length) return;
  TV.bag = TV.bag || {}; const bk = LG + group;
  if (!TV.bag[bk] || !TV.bag[bk].length) TV.bag[bk] = shuffle(all);
  voice(TV.bag[bk].pop());
}
function say(text) { const el = $('#hostSay'); if (el) { el.textContent = text; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }
function hostPose(state) { if (TV.host === state) return; TV.host = state; const im = $('#hostImg'); im.classList.remove('fb'); im.dataset.fb = 'img/host.webp'; im.src = 'anim/host_' + state + '.webp?a=' + ANIM_V; }
function wipe() { const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
function flash(cls) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.classList.add('go', cls || 'w'); }

/* ---- confetti ---- */
const FX = { bits: [], on: false };
const FXC = ['#ff8a1f', '#7ddc5c', '#ff8fc0', '#5fd6cc', '#ffd24a', '#fff2da'];
function fxSize() { const cv = $('#confetti'); if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; } return cv; }
function burst(x, y, n, power) {
  if (still) return; if (FXQ.lite) n = Math.ceil(n / 3); const cv = fxSize(), W = cv.width, H = cv.height, pw = (power || 1) * H / 60;
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = pw * (.35 + Math.random());
    FX.bits.push({ x: x * W, y: y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pw * .7, w: H / 110 * (1 + Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * .5, c: pick(FXC), life: 90 + Math.random() * 50 }); }
  fxRun();
}
function rain(n) {
  if (still) return; if (FXQ.lite) n = Math.ceil(n / 3); const cv = fxSize(), W = cv.width, H = cv.height;
  for (let i = 0; i < n; i++) FX.bits.push({ x: Math.random() * W, y: -Math.random() * H * 1.4, vx: (Math.random() - .5) * 2, vy: H / 260 * (1 + Math.random() * 1.6), w: H / 100 * (1 + Math.random()), r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: pick(FXC), life: 520, fall: true });
  fxRun();
}
function fxRun() {
  if (FX.on) return; FX.on = true;
  const cv = $('#confetti'), cx = cv.getContext('2d');
  (function step() {
    const H = cv.height; cx.clearRect(0, 0, cv.width, H);
    FX.bits = FX.bits.filter(b => b.life > 0 && b.y < H + 40);
    for (const b of FX.bits) { b.x += b.vx; b.y += b.vy; if (!b.fall) { b.vy += H / 2600; b.vx *= .985; } b.r += b.vr; b.life--;
      cx.save(); cx.globalAlpha = Math.min(1, b.life / 25); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); cx.restore(); }
    if (FX.bits.length) requestAnimationFrame(step); else { FX.on = false; cx.clearRect(0, 0, cv.width, H); }
  })();
}
function burstAt(el, n, power) { if (!el) return; const r = el.getBoundingClientRect(), b = $('#tv').getBoundingClientRect(); burst((r.left + r.width / 2 - b.left) / b.width, (r.top + r.height / 2 - b.top) / b.height, n, power); }
function countUp() {
  document.querySelectorAll('#tv [data-cu]').forEach(el => {
    const [a, b] = el.dataset.cu.split(',').map(Number); delete el.dataset.cu;
    if (a === b || still) { el.textContent = num(b); return; }
    const t0 = performance.now(), dur = 1100; let lastBeep = 0;
    (function step(now) { const k = clamp((now - t0) / dur, 0, 1), v = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)));
      el.textContent = num(v); if (now - lastBeep > 90 && k < 1) { lastBeep = now; beep(520 + 500 * k, .05, .025, 'square'); }
      if (k < 1 && el.isConnected) requestAnimationFrame(step); })(t0);
  });
}

function tvPlayers() { return [...TV.P.values()]; }
function ranking() { return tvPlayers().sort((a, b) => (TV.G.fin ? (b.ov || b.st) - (a.ov || a.st) : 0) || b.s - a.s); }
function tvSave() {
  try { sessionStorage.setItem('hopquiz.tv', JSON.stringify({ at: Date.now(), G: TV.G, P: tvPlayers(), cur: TV.cur, deck: TV.deck, seq: TV.seq, fc: TV.fcount, ge: Date.now() - (TV.g0 || Date.now()), left: TV.end ? TV.end - Date.now() : 0, el: Date.now() - TV.t0, lg: LG })); } catch {}
}
function tvRestore() {
  try {
    const s = JSON.parse(sessionStorage.getItem('hopquiz.tv') || 'null');
    if (!s || Date.now() - s.at > 15 * 60e3 || !s.G || ['lobby', 'end'].includes(s.G.ph) || !Array.isArray(s.P) || !s.P.length) return false;
    if (s.lg === 'en' || s.lg === 'pl') LG = s.lg;
    TV.G = s.G; delete TV.G.pz; delete TV.G.pzBy; TV.P = new Map(s.P.map(p => [p.id, Object.assign(p, { here: p.id === 'local' })]));
    TV.cur = s.cur; TV.deck = s.deck || TV.deck || {}; TV.seq = s.seq || buildSeq(SEQ_N); TV.fcount = s.fc | 0; TV.g0 = Date.now() - (+s.ge || 0);
    TV.t0 = Date.now() - (+s.el || 0); TV.end = s.left > 0 ? Date.now() + Math.max(+s.left, 4000) : 0;
    if (TV.G.ph === 'intro') TV.end = Date.now() + 600;
    return true;
  } catch { return false; }
}
function tvPush() {
  const G = TV.G; G.lg = LG;
  G.pl = tvPlayers().map(p => {
    const o = { id: p.id, nm: p.nm, b: p.b, s: p.s, st: p.st, ov: p.ov | 0, d: p.d, a: p.done ? 1 : 0, h: p.hit, x: p.str | 0 };
    if (G.ph === 'reveal') {
      o.c = Array.isArray(p.ch) ? -2 : p.ch == null ? -1 : p.ch; o.k = p.k | 0; o.rk = p.rk | 0;
      if ((G.kind === 'guess' || G.kind === 'stop') && !G.fin) { o.g = typeof p.ch === 'number' ? p.ch : null; o.c = -2; }
    }
    return o;
  });
  if (net) net.push(G);
  tvSave();
}
function tvPhase(ph, secs, extra) {
  const G = TV.G; G.ph = ph; G.n++; G.dur = secs || 0; Object.assign(G, extra || {});
  TV.t0 = Date.now(); TV.end = secs ? TV.t0 + secs * 1000 : 0; TV.rush = false; TV.lastSec = -1; TV.cd = '';
  for (const p of TV.P.values()) p.done = false;
  tvPush(); tvRender();
}
function newPlayer(id, nm, b) { return Object.assign({ id, nm, b, s: 0, st: 0, d: 0, k: 0, rk: 0, str: 0, ch: null, ms: 0, hit: '', vote: null, pw: null, done: false, here: true }, STATS); }
function pool(c) { return D().src[c] || []; }
/* Decks are remembered on this screen between games and evenings, so nothing comes round again
   until everything else has been played. New content joins a deck that is already running. */
function deckLoad() {
  try { const o = JSON.parse(store.get('hopquiz.deck') || 'null'); if (!o || typeof o.d !== 'object' || typeof o.n !== 'object') return;
    for (const k of Object.keys(o.d)) if (Array.isArray(o.d[k]) && o.d[k].every(Number.isInteger)) { TV.deck[k] = o.d[k]; TV.deckN[k] = o.n[k] | 0; }
  } catch {}
}
function deckSave() { store.set('hopquiz.deck', JSON.stringify({ d: TV.deck, n: TV.deckN })); }
function left(c) {
  const key = LG + c, n = pool(c).length; let d = TV.deck[key];
  if (!d || d.some(i => i >= n)) d = TV.deck[key] = shuffle(pool(c).map((_, i) => i));
  else if (TV.deckN[key] && TV.deckN[key] < n) { const add = []; for (let i = TV.deckN[key]; i < n; i++) add.push(i); d = TV.deck[key] = shuffle(d.concat(add)); }
  TV.deckN[key] = n; return d.length;
}
function draw(c) {
  const xs = TV.G.pk === 'x' ? (D().xs || {})[c] : null;
  if (xs && xs.length) {             // Christmas mode: festive sets come first
    const kx = LG + 'x' + c; if (!TV.deck[kx] || (!TV.deck[kx].length && c === 'xmas')) TV.deck[kx] = shuffle(xs.map((_, i) => i));
    if (TV.deck[kx].length) return xs[TV.deck[kx].pop()];
  }
  const key = LG + c; if (!left(c)) TV.deck[key] = shuffle(pool(c).map((_, i) => i)); const it = pool(c)[TV.deck[key].pop()]; deckSave(); return it;
}
function clearRound() { const G = TV.G; for (const k of ['q', 'ok', 'hits', 'cat', 'cats', 'mg', 'sol', 'det', 'rnk', 'ans', 'fast', 'gold', 'tw']) delete G[k]; }
function resetScores() { for (const p of TV.P.values()) Object.assign(p, { s: 0, st: 0, ov: 0, tw: 0, d: 0, hit: '', ch: null, str: 0, k: 0, rk: 0 }, STATS); delete TV.G.aw; TV.say = null; }

function tvStart() {
  if (!TV.P.size || TV.G.ph !== 'lobby') return;
  const G = TV.G; G.v = Date.now(); G.r = 0; G.fin = false; G.rt = 0; delete G.win; delete G.left; clearRound();
  TV.seq = buildSeq(SEQ_N); resetScores(); TV.g0 = Date.now();
  TV.fcount = 0; music(null); stayAwake();
  tvPhase('intro', 14); say(''); hush(); playFilm();
}
function playFilm() {
  const box = $('#film'), v = $('#filmV');
  if (still) return endFilm();
  box.hidden = false; vidFree($('#bgStage')); vidFree($('#bgHill'));
  const n = TV.G.n;
  setTimeout(() => {                 // give the screen a moment to let go of the background film
    if (TV.G.n !== n || TV.G.ph !== 'intro') return;
    v.src = 'vid/intro.mp4'; v.muted = !TV.sound; v.volume = .9;
    v.onended = endFilm; v.onerror = endFilm;
    v.onloadedmetadata = () => { if (TV.G.ph === 'intro' && isFinite(v.duration)) TV.end = Date.now() + v.duration * 1000 + 600; };
    const p = v.play(); if (p && p.catch) p.catch(endFilm);
  }, 300);
}
function endFilm() {
  const box = $('#film'), v = $('#filmV');
  v.onended = v.onerror = v.onloadedmetadata = null; vidFree(v);
  box.hidden = true;
  if (TV.G.ph === 'intro') tvNextRound();
}
function tvNextRound() {
  const G = TV.G; G.r++;
  if (G.r === 1) TV.g0 = Date.now();
  const el = Date.now() - TV.g0, budget = ((MINS[G.len] || MINS.m) - FIN_RESERVE) * 60000, avg = G.r > 1 ? el / (G.r - 1) : 0;
  if (G.r > 4 && (el + avg * .5 >= budget || G.r > TV.seq.length)) { G.r--; return tvClimb(); }
  G.left = Math.max(0, Math.round((budget - el) / 60000));
  if (G.r === 2 && SND.ok) sndLoad('audio/fin.mp3', true).catch(() => {});      // have the finale music ready
  clearRound(); G.kind = TV.seq[G.r - 1] || 'quiz'; if (G.kind === 'tug' && !tugOk()) G.kind = 'whack';
  for (const p of TV.P.values()) { p.vote = null; p.hit = ''; p.d = 0; p.ch = null; p.k = 0; p.rk = 0; }
  music(bed()); wipe(); TV.say = null;
  if (G.kind === 'quiz') { const ids = shuffle(D().cats.map(c => c.id)); G.cats = G.pk === 'x' && D().x ? shuffle(['xmas', ids[0], ids[1]]) : ids.slice(0, 3); tvPhase('vote', SEC.vote); host(G.r === 1 ? 'start' : 'vote'); }
  else { tvPhase('title', SEC.title); host(TITLE_VO[G.kind]); sfx('boing'); }
}
function tvEndVote() {
  const G = TV.G, cnt = [0, 0, 0];
  for (const p of TV.P.values()) if (p.vote != null) cnt[p.vote]++;
  const mx = Math.max(...cnt);
  G.cat = G.cats[pick([0, 1, 2].filter(i => cnt[i] === mx))];
  music(catTrack()); tvPhase('cat', SEC.cat); host('cat'); sfx('boing'); burst(.56, .45, 40, 1.1);
}
function tvAfterTitle() { if (TV.G.kind === 'pic') tvAskNew(); else tvMini(); }
function tvMaybePower() {
  const G = TV.G;
  if (G.r >= 2 && TV.P.size >= 2) {
    for (const p of TV.P.values()) p.pw = null;
    tvPhase('power', SEC.power); host('power');
    const me = TV.P.get('local'); if (me) me.done = true;
  } else tvAskNew();
}
function tvEndPower() {
  const G = TV.G, hits = [];
  for (const p of TV.P.values()) {
    const v = p.pw && TV.P.get(p.pw.t);
    if (v) { if (!v.hit.includes(p.pw.k)) v.hit += p.pw.k; hits.push([p.id, v.id, p.pw.k]); p.pwN = (p.pwN | 0) + 1; v.hitN = (v.hitN | 0) + 1; }
  }
  G.hits = hits; if (hits.length) sfx('splat');
  tvAskNew();
}
function tvAskNew() {
  const G = TV.G, isPic = !G.fin && G.kind === 'pic';
  if (G.fin) { G.cat = shuffle(D().cats.map(c => c.id)).sort((a, b) => left(b) - left(a))[0]; TV.fcount++; G.gold = TV.fcount % GOLD_EVERY === 0; if (G.pk === 'x' && D().x && TV.fcount % 2) G.cat = 'xmas'; }
  const raw = draw(isPic ? 'pic' : G.cat), item = isPic ? raw.slice(1) : raw, order = shuffle([1, 2, 3, 4]);
  G.q = { t: item[0], o: order.map(i => item[i]) }; if (isPic) { G.q.img = raw[0]; G.cat = 'pic'; }
  TV.cur = { ok: order.indexOf(1) }; delete G.ok; delete G.fast;
  for (const p of TV.P.values()) { p.ch = null; p.d = 0; p.ms = 0; }
  tvPhase('read', isPic ? 3.2 : clamp(3 + item[0].split(/\s+/).length * 0.3, 4.5, 8.5));
  host(isPic ? 'pica' : 'read');
}
function tvStartAsk() { const G = TV.G; if (G.fin && G.gold) sfx('fanfare'); tvPhase('ask', G.fin ? SEC.fin : G.q.img ? SEC.pic : SEC.ask); music(catTrack()); host(G.fin ? 'fin' : 'ask'); }
function tvEndAsk() {
  const G = TV.G, ok = TV.cur.ok, durMs = G.dur * 1000; let fastest = null, any = false, hot = false;
  for (const p of TV.P.values()) {
    const right = p.ch === ok; any = any || right;
    if (right) p.okN = (p.okN | 0) + 1; else if (p.ch == null) p.slowN = (p.slowN | 0) + 1;
    if (right && (!fastest || p.ms < fastest.ms)) fastest = p;
    if (G.fin) { p.tw = 0; p.d = 0; }
    else { p.str = right ? (p.str | 0) + 1 : 0; p.d = points(right, p.ms, durMs) + streakBonus(p.str); p.s += p.d; hot = hot || p.str >= 3; p.maxStr = Math.max(p.maxStr | 0, p.str); }
  }
  if (G.fin) {
    const solo = TV.P.size < 2, lead = Math.max(...tvPlayers().map(p => p.st)), mult = G.gold ? 2 : 1;
    const rights = tvPlayers().filter(p => p.ch === ok).sort((a, b) => a.ms - b.ms);
    rights.forEach((p, i) => { p.tw = !solo && lead - p.st >= TAIL_GAP ? 1 : 0; p.d = ((solo ? 3 : 2) + p.tw + (solo || i > 1 ? 0 : 2 - i)) * mult; });
    for (const p of TV.P.values()) { p.ov = p.st + p.d; p.st = Math.min(TOP, p.ov); }
  }
  G.ok = ok; G.fast = fastest && TV.P.size > 1 ? fastest.id : '';
  if (fastest && TV.P.size > 1) fastest.fastN = (fastest.fastN | 0) + 1;
  const who = fastest || pick(tvPlayers().filter(p => p.here)) || tvPlayers()[0];
  TV.say = who ? { id: who.id, text: bsay(who.b, fastest ? pick(['c1', 'c2']) : pick(['s1', 's2'])) } : null;
  music(G.fin ? 'fin' : bed()); sfx(any ? 'correct' : 'wrong');
  tvPhase('reveal', G.fin ? 8 : SEC.reveal);
  later(1500, () => host(!any ? 'no' : hot && Math.random() < .6 ? 'streak' : 'ok'));
  if (any) { flash('g'); setTimeout(() => burstAt(document.querySelector('#tvMain .ans.ok'), 70, 1.2), 250); } else flash('r');
}
function tvMini() {
  const G = TV.G; if (G.kind === 'tug' && !tugOk()) G.kind = 'whack';
  const kind = G.kind;
  for (const p of TV.P.values()) { p.ch = null; p.d = 0; p.ms = 0; p.k = 0; p.rk = 0; }
  if (kind === 'sort') {
    const set = draw('sort'), order = shuffle([0, 1, 2, 3]);
    G.mg = { t: set[0], it: order.map(i => set[1][i][0]) };
    TV.cur = { sol: [0, 1, 2, 3].map(r => order.indexOf(r)), det: order.map(i => set[1][i][1]) };
  } else if (kind === 'match') {
    const set = draw('match'), order = shuffle([0, 1, 2, 3]), ro = shuffle([0, 1, 2, 3]);
    G.mg = { t: set[0], L: order.map(i => set[1][i][0]), R: ro.map(i => set[1][i][1]) };
    TV.cur = { sol: order.map(i => ro.indexOf(i)) };
  } else if (kind === 'tf') {
    const set = draw('tf'), order = shuffle([0, 1, 2, 3, 4, 5]);
    G.mg = { t: set[0], st: order.map(i => set[1][i][0]) };
    TV.cur = { sol: order.map(i => set[1][i][1] ? 1 : 0) };
  } else if (kind === 'guess') {
    const q = draw('guess');
    G.mg = { t: q[0], lo: q[2], hi: q[3], step: q[4], u: q[5] || '' };
    TV.cur = { ans: q[1] };
  } else if (kind === 'top') {
    const set = draw('top'), all = set[1].map((x, i) => [x[0], x[1], i + 1]).concat(set[2].map(x => [x[0], x[1], 0])), order = shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
    G.mg = { t: set[0], it: order.map(i => all[i][0]) };
    TV.cur = { rnk: order.map(i => all[i][2]), det: order.map(i => all[i][1]) };
  } else if (ARC.includes(kind)) {
    TV.cur = {};
    if (kind === 'whack') G.mg = { seed: 1 + Math.floor(Math.random() * 1e9) };
    else if (kind === 'tug') { const tm = {}; shuffle(tvPlayers().filter(p => p.here && p.id !== 'local').map(p => p.id)).forEach((id, i) => { tm[id] = i % 2; }); G.mg = { tm }; }
    else if (kind === 'stop') G.mg = { tg: pick([4, 5, 6, 7]) * 1000 };
    else G.mg = { n: kind === 'reflex' ? REFLEX_N : THROW_N };
  } else { G.mg = { goal: DASH_GOAL }; TV.cur = {}; }
  tvPhase(kind, SEC[kind]); music(kind === 'dash' || ARC.includes(kind) ? 'dash' : 'mini');
  if (kind === 'dash' || kind === 'whack' || kind === 'tug') later(DASH_WAIT - 300, () => host('go')); else host('mini');
  const me = TV.P.get('local'); if (me && kind !== 'dash') me.done = true;
}
function tvEndMini() {
  const G = TV.G, kind = G.kind, cur = TV.cur || {}, durMs = G.dur * 1000, ps = tvPlayers(); let any = false;
  if (kind === 'sort' || kind === 'match') {
    for (const p of ps) { let k = 0; if (isPerm(p.ch)) for (let i = 0; i < 4; i++) if (p.ch[i] === cur.sol[i]) k++;
      p.k = k; p.d = miniPoints(k, p.ms, durMs); any = any || k === 4; }
    G.sol = cur.sol; if (cur.det) G.det = cur.det;
  } else if (kind === 'tf') {
    for (const p of ps) { let k = 0; if (isBits(p.ch)) for (let i = 0; i < 6; i++) if (p.ch[i] === cur.sol[i]) k++;
      p.k = k; p.d = tfPoints(k, p.ms, durMs); any = any || k === 6; }
    G.sol = cur.sol;
  } else if (kind === 'guess') {
    const got = ps.filter(p => typeof p.ch === 'number').sort((a, b) => Math.abs(a.ch - cur.ans) - Math.abs(b.ch - cur.ans) || a.ms - b.ms);
    for (const p of ps) { p.rk = 0; p.d = 0; }
    got.forEach((p, i) => { const same = i > 0 && Math.abs(got[i - 1].ch - cur.ans) === Math.abs(p.ch - cur.ans);
      p.rk = same ? got[i - 1].rk : i + 1; p.d = rankPoints(p.rk, [1000, 750, 550, 400], 300); any = any || p.ch === cur.ans; });
    G.ans = cur.ans;
  } else if (kind === 'top') {
    for (const p of ps) { let k = 0; const ok = isPick5(p.ch); if (ok) for (const i of p.ch) if (cur.rnk[i]) k++;
      p.k = k; p.d = ok ? topPoints(k, p.ms, durMs) : 0; any = any || k === 5; }
    G.rnk = cur.rnk; G.det = cur.det;
  } else if (ARC.includes(kind)) {
    for (const p of ps) { p.rk = 0; p.d = 0; }
    if (kind === 'tug') {
      const tm = G.mg.tm, avg = s => { const m = ps.filter(p => tm[p.id] === s); return m.length ? m.reduce((a, p) => a + p.k, 0) / m.length : 0; };
      const a0 = avg(0), a1 = avg(1), win = a0 === a1 ? -1 : a0 > a1 ? 0 : 1; G.tw = win;
      for (const p of ps) if (p.id in tm && p.k > 0) { p.rk = win < 0 ? 0 : tm[p.id] === win ? 1 : 2; p.d = win < 0 ? 600 : tm[p.id] === win ? 900 : 300; }
      any = win >= 0;
    } else {
      const tg = G.mg.tg, val = p => kind === 'stop' ? Math.abs(p.ch - tg) : p.k;
      const got = kind === 'stop' ? ps.filter(p => typeof p.ch === 'number').sort((a, b) => val(a) - val(b) || a.ms - b.ms)
        : kind === 'reflex' ? ps.filter(p => p.k > 0).sort((a, b) => a.k - b.k) : ps.filter(p => p.k > 0).sort((a, b) => b.k - a.k || a.ms - b.ms);
      got.forEach((p, i) => { p.rk = i > 0 && val(got[i - 1]) === val(p) ? got[i - 1].rk : i + 1; p.d = rankPoints(p.rk, [1000, 800, 650, 550], 450); });
      if (kind === 'stop') G.ans = tg;
      any = got.length > 0;
    }
  } else {
    const fin = ps.filter(p => p.k >= DASH_GOAL).sort((a, b) => a.ms - b.ms);
    for (const p of ps) { p.rk = 0; p.d = Math.round(400 * clamp(p.k / DASH_GOAL, 0, 1)); }
    fin.forEach((p, i) => { p.rk = i + 1; p.d = rankPoints(i + 1, [1000, 800, 650, 550], 450); });
    any = fin.length > 0;
  }
  for (const p of ps) { p.s += p.d; p.miniPts = (p.miniPts | 0) + p.d; }
  const top = ps.slice().sort((a, b) => b.d - a.d)[0], who = top && top.d ? top : pick(ps);
  TV.say = who ? { id: who.id, text: bsay(who.b, top && top.d ? pick(['c1', 'c2']) : pick(['s1', 's2'])) } : null;
  music(bed()); sfx(any ? 'correct' : 'drumroll');
  tvPhase('reveal', kind === 'guess' ? 11 : kind === 'dash' ? 8.5 : kind === 'top' ? 12.5 : ARC.includes(kind) ? 9.5 : 10.5);
  later(1500, () => host(kind === 'guess' ? 'guessr' : kind === 'dash' ? 'dashr' : kind === 'top' ? 'topr' : ARC.includes(kind) ? 'arcr' : any ? 'perf' : 'mrev'));
  if (any) { flash('g'); burst(.55, .4, 90, 1.3); }
}
function tvAfterReveal() {
  const G = TV.G;
  for (const p of TV.P.values()) p.hit = '';
  delete G.hits;
  if (!G.fin) return tvNextRound();
  if (tvPlayers().some(p => p.st >= TOP) || TV.fcount >= FINAL_MAX) return tvGala();
  tvAskNew();
}
function tvClimb() {
  const G = TV.G; G.fin = true; clearRound(); G.kind = 'quiz';
  const best = Math.max(0, ...tvPlayers().map(p => p.s));
  for (const p of TV.P.values()) { p.st = headStart(p.s, best); p.ov = p.st; p.d = 0; p.tw = 0; p.hit = ''; p.ch = null; }
  TV.fcount = 0;
  bgSync();
  sfx('drumroll'); wipe(); music('fin'); tvPhase('climb', SEC.climb); host('climb');
}
/* Before the winner is crowned: up to four special awards, worked out from how the game went. */
function tvGala() {
  const G = TV.G, ps = tvPlayers(), list = [], got = new Set();
  if (ps.length < 2) return tvEnd();
  for (const pass of [0, 1]) for (const [k, f, min] of AWARDS) {
    if (list.length >= 4 || list.some(a => a.k === k)) continue;
    const best = Math.max(...ps.map(p => p[f] | 0)); if (best < min) continue;
    const c = ps.filter(p => (p[f] | 0) === best), w = c.find(p => !got.has(p.id)) || (pass ? c[0] : null);
    if (!w) continue; got.add(w.id); list.push({ k, id: w.id, v: best });
  }
  if (!list.length) return tvEnd();
  G.aw = list; TV.say = null; music('gala'); wipe(); tvPhase('gala', 3.5 + 3.4 * list.length); host('gala');
  /* Fetch the winner's animation ahead of time. */
  const top1 = ranking()[0]; if (top1 && !still) { TV.winPre = new Image(); TV.winPre.src = winUrl(top1.b); }
  list.forEach((a, i) => later(2200 + 3400 * i, () => { const p = TV.P.get(a.id); sfx('correct'); if (p) bsay(p.b, pick(['c1', 'c2'])); burstAt(document.querySelector(`#tvMain .aw[data-i="${i}"]`), 50, 1.1); }));
}
function tvEnd() {
  const G = TV.G; G.win = (ranking()[0] || {}).id || ''; TV.winFilm = false; TV.winSay = '';
  music(null); sfx('fanfare'); wipe(); tvPhase('end', 0); host('end'); rain(220); burst(.3, .45, 120, 1.6); flash('y');
  later(3200, () => { const w = TV.P.get(G.win), el = $('#winSay'); if (w) { TV.winSay = bsay(w.b, 'win'); if (el) { el.textContent = TV.winSay; el.classList.add('pop'); } } });
  winParty();
}
/* The winner's celebration is an animated picture, not a film: some TVs show a film inside a small frame
   as an empty hole. Until it has loaded, the winner's cheering cut-out dances in the frame. */
function winParty() {
  const n = TV.G.n, w = TV.P.get(TV.G.win);
  if (w && !still) { const url = winUrl(w.b), im = new Image();
    im.onload = () => { if (TV.G.n !== n) return; TV.winFilm = true;
      const f = document.querySelector('.winfilm'), box = document.querySelector('.winshow'); if (f) f.src = url; if (box) box.classList.remove('nofilm'); };
    im.src = url; }
  let k = 0; const iv = setInterval(() => {
    if (TV.G.n !== n || ++k > 16) return clearInterval(iv);
    burst(.15 + Math.random() * .7, .15 + Math.random() * .3, 46, 1.25); }, 2600);
}
function tvLobby() {
  const G = TV.G; G.fin = false; G.r = 0; delete G.win; clearRound(); resetScores();
  for (const [id, p] of TV.P) if (!p.here) TV.P.delete(id);
  TV.bedTrack = TV.bedTrack === 'lobby2' ? 'lobby' : 'lobby2';
  music(bed()); wipe(); tvPhase('lobby', 0); hostLobby();
}

function tvAct(p, a) {
  const G = TV.G, c = a.c;
  if (a.k === 'start' && G.ph === 'lobby') return tvStart();
  if (a.k === 'again' && G.ph === 'end') return tvLobby();
  if (p.done) return false;
  const lock = () => { p.ms = Date.now() - TV.t0; p.done = true; return true; };
  if (a.k === 'vote' && G.ph === 'vote' && [0, 1, 2].includes(c)) { p.vote = c; p.done = true; return true; }
  if (a.k === 'pow' && G.ph === 'power') {
    if (c === -1) { p.done = true; return true; }
    if (Number.isInteger(c) && c >= 0 && c < POW.length && typeof a.t === 'string' && a.t !== p.id && TV.P.has(a.t)) { p.pw = { k: POW[c].k, t: a.t }; p.done = true; return true; }
  }
  if (a.k === 'ans' && G.ph === 'ask' && [0, 1, 2, 3].includes(c)) { p.ch = c; return lock(); }
  if ((a.k === 'sort' || a.k === 'match') && G.ph === a.k && isPerm(c)) { p.ch = c.slice(); return lock(); }
  if (a.k === 'tf' && G.ph === 'tf' && isBits(c)) { p.ch = c.slice(); return lock(); }
  if (a.k === 'top' && G.ph === 'top' && isPick5(c)) { p.ch = c.slice(); return lock(); }
  if (a.k === 'guess' && G.ph === 'guess' && typeof c === 'number' && isFinite(c)) { p.ch = clamp(c, G.mg.lo, G.mg.hi); return lock(); }
  if (a.k === 'arc' && ARC.includes(G.ph) && typeof c === 'number' && isFinite(c)) {
    const el = Date.now() - TV.t0, v = Math.round(c), fin = a.f === 1;
    if (G.ph === 'whack') { p.k = clamp(v, 0, Math.max(0, Math.ceil((el - ARC_WAIT + 900) / WH.step))); return fin ? lock() : 'live'; }
    if (G.ph === 'tug') { if (!G.mg.tm || !(p.id in G.mg.tm)) return false; const k = clamp(v, 0, el <= ARC_WAIT - 600 ? 0 : Math.floor((el - ARC_WAIT + 600) / 1000 * 18) + 3); if (k > p.k) p.k = k; return 'live'; }
    if (G.ph === 'reflex') { if (v >= 90 && v <= 5000 && (!p.k || v < p.k)) p.k = v; return fin ? lock() : 'live'; }
    if (G.ph === 'stop') { p.ch = clamp(v, 0, 60000); return lock(); }
    if (G.ph === 'throw') { p.k = clamp(v, 0, 100 * THROW_N); return fin ? lock() : 'live'; }
  }
  if (a.k === 'dash' && G.ph === 'dash' && Number.isInteger(c)) {
    const el = Date.now() - TV.t0 - (DASH_WAIT - 600), cap = el <= 0 ? 0 : Math.floor(el / 1000 * 18) + 3;
    const k = clamp(c, 0, Math.min(DASH_GOAL, cap));
    if (k > p.k) p.k = k;
    if (p.k >= DASH_GOAL) return lock();
    return 'live';
  }
  return false;
}
function tvPeers() {
  const G = TV.G, seen = new Set(); let changed = false;
  for (const cl of net ? net.clients() : []) {
    const id = cl.id, nm = cleanName(cl.nm), b = bunnyIdx(cl.b);
    if (!nm || b == null) continue;
    let p = TV.P.get(id);
    if (!p) { if (TV.P.size >= MAXP) continue; p = newPlayer(id, nm, b); TV.P.set(id, p); sfx('boing'); changed = true; if (G.ph === 'lobby') { TV.say = { id, text: bsay(b, 'hi') }; later(3500, () => { TV.say = null; tvStrip(); }); } if (G.ph === 'lobby') setTimeout(() => burstAt(document.querySelector(`#tvStrip [data-id="${CSS.escape(id)}"]`), 26, .8), 60); }
    else if (G.ph === 'lobby' && (p.nm !== nm || p.b !== b)) { p.nm = nm; p.b = b; changed = true; }
    if (!p.here) { p.here = true; changed = true; }
    seen.add(id);
    const a = cl.act, n0 = G.n;
    if (a && typeof a === 'object' && a.k === 'pz') { if (a.id && a.id !== p.pzId) { p.pzId = a.id; tvPause(!!a.v, p.nm); } }
    else if (!G.pz && a && typeof a === 'object' && a.n === G.n && tvAct(p, a) === true) changed = true;
    if (G.n !== n0) return;          // the act moved the game on; state already pushed
  }
  for (const [id, p] of TV.P) {
    if (id === 'local' || seen.has(id)) continue;
    if (G.ph === 'lobby') { TV.P.delete(id); changed = true; }
    else if (p.here) { p.here = false; changed = true; }
  }
  const rival = !!(net && net.rival());
  $('#tvWarn').hidden = !(rival || TV.needTap);
  if (rival || TV.needTap) $('#tvWarn').textContent = rival ? t('rival') : t(TV.needTap === 'first' ? 'tapFirst' : 'tapSound');
  if (changed) { tvPush(); if (['vote', 'power', 'lobby'].includes(G.ph)) tvRender(); else { tvStrip(); lockLive(); } }
}
function lockLive() { const el = document.querySelector('#tvMain .lockn'); if (!el) return; const all = tvPlayers().filter(p => p.here); el.textContent = t('lockedN', all.filter(p => p.done).length, all.length); }
function tvTick() {
  tvPeers();
  if (TV.G.pz) return;                 // paused: the clock stands still
  const G = TV.G, now = Date.now(), act = tvPlayers().filter(p => p.here);
  if (act.length && act.every(p => p.done) && !TV.rush && TIMED.includes(G.ph)) { TV.rush = true; TV.end = Math.min(TV.end, now + 900); }
  if (G.ph === 'dash') dashLive(); else if (ARC.includes(G.ph)) arcLive();
  if (TV.end && now >= TV.end) {
    const ph = G.ph;
    if (ph === 'intro') endFilm(); else if (ph === 'title') tvAfterTitle(); else if (ph === 'vote') tvEndVote(); else if (ph === 'cat') tvMaybePower(); else if (ph === 'power') tvEndPower();
    else if (ph === 'read') tvStartAsk(); else if (ph === 'ask') tvEndAsk(); else if (MINIS.includes(ph)) tvEndMini();
    else if (ph === 'reveal') tvAfterReveal(); else if (ph === 'climb') tvAskNew(); else if (ph === 'gala') tvEnd();
  }
  if (TV.end) {
    const sec = Math.max(0, Math.ceil((TV.end - Date.now()) / 1000)), timed = TIMED.includes(TV.G.ph);
    $('#tvSecs').textContent = sec;
    const hurry = timed && sec <= 5 && !TV.rush; $('#tvTimer').classList.toggle('hurry', hurry);
    if (hurry && sec !== TV.lastSec && sec > 0) beep(sec <= 2 ? 990 : 740, .09, .06);
    TV.lastSec = sec;
  }
}
/* ---- arcade mini-games on the TV ---- */
function arcVal(kind, p, G) {
  if (kind === 'reflex') return p.k ? p.k + ' ms' : '\u2013';
  if (kind === 'stop') return typeof p.ch === 'number' ? (G.ph === 'reveal' ? fmtSec(p.ch) : '\u2713') : '\u2013';
  return String(p.k);
}
function arcPc(kind, p, G) {
  if (kind === 'whack') return clamp(p.k / 18, 0, 1) * 100;
  if (kind === 'throw') return clamp(p.k / (100 * THROW_N), 0, 1) * 100;
  if (kind === 'reflex') return p.k ? clamp((750 - p.k) / 600, .06, 1) * 100 : 0;
  if (kind === 'stop') return typeof p.ch === 'number' ? (G.ph === 'reveal' ? clamp(1 - Math.abs(p.ch - G.mg.tg) / 2000, .06, 1) * 100 : 100) : 0;
  return 0;
}
function tugLead(G) {
  const tm = (G.mg && G.mg.tm) || {}, avg = s => { const m = tvPlayers().filter(p => tm[p.id] === s); return m.length ? m.reduce((a, p) => a + p.k, 0) / m.length : 0; };
  return clamp((avg(1) - avg(0)) / TUG_WIN, -1, 1);
}
function arcView(G, head, done) {
  const kind = G.kind, m = G.mg || {};
  if (kind === 'tug') {
    const tm = m.tm || {}, lead = tugLead(G);
    const team = s => `<div class="tugteam t${s} ${done && G.tw === s ? 'won' : ''}"><h3>${esc(t(s ? 'teamB' : 'teamA'))}</h3><div class="tugbuns">${tvPlayers().filter(p => tm[p.id] === s).map(p => `<span class="tugb" data-id="${esc(p.id)}" style="--c:${BUNC[p.b]}">${mini(p.b)}<b>${esc(p.nm)}</b><i>${p.k}</i></span>`).join('')}</div></div>`;
    return `<div class="q tugq">${head}<h2 class="qtext">${esc(!done ? t('arcGo_tug') : G.tw < 0 ? t('tugDraw') : t('tugWon', t(G.tw ? 'teamB' : 'teamA')))}</h2>${done ? '' : '<div class="go321" id="go321"></div>'}
      <div class="tugfield">${team(0)}<div class="rope"><i class="ropeline"></i><b class="ropemid"></b><span class="ropeflag" id="ropeFlag" style="left:${50 + lead * 44}%"></span></div>${team(1)}</div></div>`;
  }
  const ps = tvPlayers().slice(); if (done) ps.sort((a, b) => (a.rk || 99) - (b.rk || 99));
  const rows = ps.map(p => { const pc = arcPc(kind, p, G), v = arcVal(kind, p, G);
    return `<div class="dl ${done && p.rk === 1 ? 'fin' : ''}" data-id="${esc(p.id)}" style="--c:${BUNC[p.b]}"><span class="dl-nm">${esc(p.nm)}</span>
      <div class="dl-tr"><i class="dl-fill" style="width:${pc}%"></i><span class="dl-av" style="left:${pc}%">${mini(p.b)}</span></div><span class="dl-n">${esc(done && p.rk ? '#' + p.rk + ' \u00b7 ' + v : v)}</span></div>`; }).join('');
  const title = kind === 'stop' ? t(done ? 'arcStopDone' : 'arcStopGo', fmtSec(m.tg)) : t((done ? 'arcDone_' : 'arcGo_') + kind);
  return `<div class="q dashq arcq">${head}<h2 class="qtext">${esc(title)}</h2>${kind === 'whack' && !done ? '<div class="go321" id="go321"></div>' : ''}<div class="dlanes">${rows}</div></div>`;
}
function arcLive() {
  const G = TV.G, kind = G.ph, el = Date.now() - TV.t0;
  if (kind === 'whack' || kind === 'tug') {
    const cd = el < 1000 ? '3' : el < 2000 ? '2' : el < ARC_WAIT ? '1' : el < ARC_WAIT + 900 ? t('go') : '';
    if (cd !== TV.cd) { TV.cd = cd; const c = $('#go321'); if (c) { c.textContent = cd; c.classList.remove('pop'); void c.offsetWidth; if (cd) c.classList.add('pop'); }
      if (cd) beep(cd === t('go') ? 1180 : 620, cd === t('go') ? .35 : .12, .09, 'square'); }
  }
  if (kind === 'tug') {
    const lead = tugLead(G), f = $('#ropeFlag'); if (f) f.style.left = (50 + lead * 44) + '%';
    document.querySelectorAll('#tvMain .tugb').forEach(x => { const p = TV.P.get(x.dataset.id), i = x.querySelector('i'); if (p && i && i.textContent !== String(p.k)) i.textContent = p.k; });
    if (Math.abs(lead) >= 1 && el > ARC_WAIT + 2000 && !TV.rush) { TV.rush = true; TV.end = Math.min(TV.end, Date.now() + 500); }   // pulled all the way over
    return;
  }
  document.querySelectorAll('#tvMain .dl').forEach(row => {
    const p = TV.P.get(row.dataset.id); if (!p) return; const pc = arcPc(kind, p, G), v = arcVal(kind, p, G), n = row.querySelector('.dl-n');
    row.querySelector('.dl-fill').style.width = pc + '%'; row.querySelector('.dl-av').style.left = pc + '%'; if (n.textContent !== v) n.textContent = v; });
}
function dashLive() {
  const el = Date.now() - TV.t0, cd = el < 1000 ? '3' : el < 2000 ? '2' : el < DASH_WAIT ? '1' : el < DASH_WAIT + 900 ? t('go') : '';
  if (cd !== TV.cd) { TV.cd = cd; const c = $('#go321'); if (c) { c.textContent = cd; c.classList.remove('pop'); void c.offsetWidth; if (cd) c.classList.add('pop'); }
    if (cd) beep(cd === t('go') ? 1180 : 620, cd === t('go') ? .35 : .12, .09, 'square'); }
  const order = tvPlayers().filter(p => p.k >= DASH_GOAL).sort((a, b) => a.ms - b.ms).map(p => p.id);
  document.querySelectorAll('#tvMain .dl').forEach(row => {
    const p = TV.P.get(row.dataset.id); if (!p) return; const pc = clamp(p.k / DASH_GOAL, 0, 1) * 100;
    const av = row.querySelector('.dl-av'), old = +row.dataset.k || 0;
    row.querySelector('.dl-fill').style.width = pc + '%'; av.style.left = pc + '%';
    if (p.k !== old) { row.dataset.k = p.k; av.classList.remove('hop'); void av.offsetWidth; av.classList.add('hop'); }
    const rk = order.indexOf(p.id) + 1;
    row.querySelector('.dl-n').textContent = rk ? '#' + rk : p.k;
    if (rk && !row.classList.contains('fin')) { row.classList.add('fin'); burstAt(row.querySelector('.dl-goal'), 40, 1); sfx('correct'); }
  });
}

/* ---- TV drawing ---- */
function lanes() {
  return '<div class="lanes">' + ranking().map(p => {
    const was = TV.G.ph === 'reveal' ? Math.max(0, (p.ov || p.st) - p.d) : p.st, from = was / TOP * 100, to = p.st / TOP * 100;
    return `<div class="lane" style="--c:${BUNC[p.b]}"><span class="ln-nm">${esc(p.nm)}</span>
      <div class="ln-track"><i class="ln-fill" style="width:${from}%" data-to="${to}"></i><span class="ln-av" style="left:${from}%" data-to="${to}">${mini(p.b)}</span></div>
      <span class="ln-n">${p.st}/${TOP}${TV.G.ph === 'reveal' && p.d ? ` <b>+${p.d}</b>` : ''}${TV.G.ph === 'reveal' && p.tw ? ` <em class="ln-tw">${esc(t('tail'))}</em>` : ''}</span></div>`;
  }).join('') + `<div class="ln-goal"><img src="img/trophy.webp" alt="">${esc(t('goldCarrot'))}</div></div>`;
}
function joinUrl() {
  if (net && net.kind === 'peer') return location.origin + location.pathname + '#join-' + net.code;
  return (GAME_URL || location.href.split('#')[0]) + '#play';
}
const VIEW = {
  lobby(G) {
    const peer = net && net.kind === 'peer', st = peer ? net.status() : link;
    const note = peer ? (st === 'on' ? t('roomOpen') : st === 'wait' ? t('roomWait') : t('roomOff'))
      : (st === 'on' ? t('linkOn') : st === 'wait' ? t('linkWait') : t('linkOff'));
    const where = location.host + location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
    return `<div class="lobby">
      <div class="joincard"><div class="qr" id="qr"></div><h2>${esc(t('grab'))}</h2>
        <ol><li>${esc(t('scan'))}</li><li>${esc(t('pickBunny'))}</li></ol>
        ${peer && st === 'on' ? `<p class="roomcode">${esc(t('orOpen', where))}<span class="codetiles" data-code="${esc(net.code)}">${[...net.code].map((c, i) => `<b style="--i:${i}">${esc(c)}</b>`).join('')}</span></p>` : ''}</div>
      <div class="lobby-side">
        <p class="note">${esc(note)}</p>
        <button type="button" class="btn go" data-act="start" style="--n:${(TV.P.size ? t('start') : t('waitPlayers')).length}" ${TV.P.size ? '' : 'disabled'}>${ic('play')}<span>${esc(TV.P.size ? t('start') : t('waitPlayers'))}</span></button>
      </div>
      <div class="tvbtns">
          ${chip('lang', 'globe', t('langBtn'))}
          ${chip('len', 'clock', t('lenBtn', t('len_' + (G.len || 'l'))))}
          ${D().x ? chip('pack', 'gift', t('packBtn'), G.pk === 'x') : ''}
          ${chip('sound', 'sound', TV.sound ? t('soundOn') : t('soundOff'), TV.sound)}
          ${chip('voice', 'mic', TV.voice ? t('voiceOn') : t('voiceOff'), TV.voice)}
          ${chip('solo', 'pad', TV.P.has('local') ? t('soloOff') : t('soloOn'), TV.P.has('local'))}
          ${chip('fs', 'fs', t('fs'))}
      </div></div>`;
  },
  intro() { return ''; },
  title(G) { return `<div class="titlecard k-${G.kind}"><div class="rays"></div><p class="qcat">${esc(t('roundOf', G.r, G.left))}</p><h2 class="huge">${esc(t('k_' + G.kind))}</h2><p class="sub">${esc(t('kd_' + G.kind))}</p></div>`; },
  vote(G) {
    const cnt = [0, 0, 0]; for (const p of TV.P.values()) if (p.vote != null) cnt[p.vote]++;
    return `<h2 class="big">${esc(t('pickBurrow'))}</h2>
      <div class="cards3">${G.cats.map((id, i) => { const c = catOf(id);
        return `<button type="button" class="card3" data-act="vote" data-i="${i}"><img class="art" src="cat/${c.id}.webp" alt=""><span class="num">${i + 1}</span><h3>${esc(c.n)}</h3><p>${esc(c.d)}</p><span class="dots">${'<i></i>'.repeat(cnt[i])}</span></button>`; }).join('')}</div>`;
  },
  cat(G) { const c = catOf(G.cat); return `<div class="catpick"><div class="rays"></div><img class="art" src="cat/${c.id}.webp" alt=""><div><p class="qcat">${esc(t('burrowIs'))}</p><h2 class="huge">${esc(c.n)}</h2><p class="sub">${esc(c.d)}</p></div></div>`; },
  power() {
    const all = tvPlayers().filter(p => p.here), done = all.filter(p => p.done).length;
    return `<h2 class="big">${esc(t('tricks'))}</h2><p class="sub">${esc(t('tricksSub', done, all.length))}</p>
      <div class="cards3 six">${POW.map(w => `<div class="card3 trick"><img src="img/${w.img}.webp" alt=""><h3>${esc(t('pw_' + w.k))}</h3><p>${esc(t('pwd_' + w.k))}</p></div>`).join('')}</div>`;
  },
  read(G) { return qView(G); }, ask(G) { return qView(G); },
  sort(G) { return miniView(G); }, match(G) { return miniView(G); }, tf(G) { return miniView(G); }, guess(G) { return miniView(G); }, dash(G) { return miniView(G); }, top(G) { return miniView(G); },
  whack(G) { return miniView(G); }, reflex(G) { return miniView(G); }, tug(G) { return miniView(G); }, stop(G) { return miniView(G); }, throw(G) { return miniView(G); },
  reveal(G) { return G.mg ? miniView(G) : qView(G); },
  climb() { return `<h2 class="big">${esc(t('hill'))}</h2><p class="sub">${esc(t('hillSub'))}</p>${lanes()}`; },
  gala(G) {
    return `<h2 class="big">${esc(t('galaTitle'))}</h2><div class="awards">${(G.aw || []).map((a, i) => { const p = TV.P.get(a.id); if (!p) return '';
      return `<div class="aw" data-i="${i}" style="--c:${BUNC[p.b]};animation-delay:${2.2 + 3.4 * i}s">${anim(p.b, 'dance')}<div><p class="aw-t">${esc(t('aw_' + a.k))}</p><h3>${esc(p.nm)}</h3><p class="aw-d">${esc(t('awd_' + a.k, a.v))}</p></div></div>`; }).join('')}</div>`;
  },
  end(G) {
    const r = ranking(), w = TV.P.get(G.win) || r[0];
    if (!w) return `<h2 class="big">${esc(t('gameOver'))}</h2>`;
    return `<div class="endwrap"><div class="winner"><div class="winshow ${TV.winFilm ? '' : 'nofilm'}"><img class="winfilm" src="${TV.winFilm ? winUrl(w.b) : 'img/win_b' + w.b + '.webp'}" alt=""><span class="wincheer">${anim(w.b, 'dance')}</span></div><h2>${esc(t('wins', w.nm))}</h2><p class="winsay ${TV.winSay ? 'pop' : ''}" id="winSay">${esc(TV.winSay || '')}</p></div>
      <div><h2 class="big">${esc(t('standings'))}</h2><ol class="rank">${r.map((p, i) =>
        `<li style="--c:${BUNC[p.b]};animation-delay:${.15 * i}s"><b>${i + 1}</b><span class="mini">${mini(p.b)}</span><span>${esc(p.nm)}</span><b>${p.st}/${TOP} \u00b7 ${num(p.s)} ${esc(t('pts'))}</b></li>`).join('')}</ol>
      <button type="button" class="btn go" data-act="again">${esc(t('again'))}</button></div></div>`;
  }
};
function qView(G) {
  const ph = G.ph, solo = TV.P.has('local'), isPic = !!G.q.img;
  const cat = isPic ? { n: t('k_pic') } : catOf(G.cat);
  const tiles = G.q.o.map((o, i) => {
    const who = ph === 'reveal' ? tvPlayers().filter(p => p.ch === i).map(p => `<span style="--c:${BUNC[p.b]}">${mini(p.b)}</span>`).join('') : '';
    const cls = ph === 'reveal' ? (i === G.ok ? 'ok' : 'dim') : '';
    return `<button type="button" class="ans a${i} ${cls}" data-act="ans" data-i="${i}" ${ph === 'ask' && solo ? '' : 'tabindex="-1"'}><span class="let">${LET[i]}</span><span class="txt">${esc(o)}</span><span class="who">${who}</span></button>`;
  }).join('');
  const picture = isPic ? `<div class="picwrap ${ph}"><canvas class="piccv" data-src="pic/${esc(G.q.img)}.webp" width="480" height="360"></canvas></div>` : '';
  const gold = G.fin && G.gold ? `<p class="goldq">${esc(t('goldQ'))}</p>` : '';
  return `<div class="q ${isPic ? 'pic' : ''}">${picture}${gold}<p class="qcat">${esc(cat.n)}</p><h2 class="qtext">${esc(G.q.t)}</h2><div class="answers ${ph}">${tiles}</div>${G.fin && ph === 'reveal' ? lanes() : ''}</div>`;
}
/* The picture starts as a few soft blobs, zoomed in, and comes into focus as the clock runs. It is redrawn
   from the clock, so it looks the same after the screen is redrawn and needs no CSS filters. */
const PIC = { img: null, src: '', t: null, off: null };
function picDraw() {
  const cv = document.querySelector('#tvMain .piccv'), G = TV.G;
  if (!cv || !G.q || !G.q.img) { if (PIC.t) { clearInterval(PIC.t); PIC.t = null; } return; }
  if (!PIC.t) PIC.t = setInterval(picDraw, 110);
  const src = cv.dataset.src;
  if (PIC.src !== src) { PIC.src = src; PIC.img = new Image(); PIC.img.onload = picDraw; PIC.img.src = src; }
  const im = PIC.img; if (!im || !im.complete || !im.naturalWidth) return;
  const W = cv.width, H = cv.height, c = cv.getContext('2d');
  const p = G.ph === 'read' ? 0 : G.ph === 'ask' ? clamp(((G.pz ? TV.pzAt : Date.now()) - TV.t0) / Math.max(1, G.dur * 1000) / .85, 0, 1) : 1;
  const zoom = 3 - 2 * p, sw0 = im.naturalWidth, sh0 = im.naturalHeight;
  let sw = sw0, sh = sw0 * H / W; if (sh > sh0) { sh = sh0; sw = sh0 * W / H; }      // cover the 4:3 frame
  sw /= zoom; sh /= zoom; const sx = (sw0 - sw) / 2, sy = (sh0 - sh) / 2;
  c.imageSmoothingEnabled = true; try { c.imageSmoothingQuality = 'high'; } catch {}
  if (p >= 1) { c.drawImage(im, sx, sy, sw, sh, 0, 0, W, H); return; }
  const w = Math.max(4, Math.round(5 * Math.pow(W / 5, Math.pow(p, 1.6)))), h = Math.max(3, Math.round(w * H / W));
  const off = PIC.off || (PIC.off = document.createElement('canvas')); off.width = w; off.height = h;
  const oc = off.getContext('2d'); oc.imageSmoothingEnabled = true; try { oc.imageSmoothingQuality = 'high'; } catch {}
  oc.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
  c.drawImage(off, 0, 0, w, h, 0, 0, W, H);
}
function fmtG(v, u) { return (Math.abs(v) < 10000 ? String(v) : num(v)) + (u ? (u === '%' ? '%' : ' ' + u) : ''); }
function miniView(G) {
  const m = G.mg, done = G.ph === 'reveal', kind = G.kind, head = `<p class="qcat">${esc(t('k_' + kind))}</p>`;
  const all = tvPlayers().filter(p => p.here), locked = `<p class="sub lockn">${esc(t('lockedN', all.filter(p => p.done).length, all.length))}</p>`;
  if (kind === 'sort') {
    const tiles = done
      ? G.sol.map((di, r) => `<div class="stile rank"><span class="let">${r + 1}</span><b>${esc(m.it[di])}</b><small>${esc(G.det[di])}</small></div>`).join('')
      : m.it.map((x, i) => `<div class="stile a${i}"><span class="let">${LET[i]}</span><b>${esc(x)}</b></div>`).join('');
    return `<div class="q">${head}<h2 class="qtext">${esc(m.t)}</h2><div class="sortrow">${tiles}</div>${done ? '' : locked}</div>`;
  }
  if (kind === 'match') {
    const rows = m.L.map((l, j) => `<div class="mrow"><div class="mcell"><span class="let">${j + 1}</span>${esc(l)}</div><div class="marrow">${done ? '\u2192' : ''}</div><div class="mcell r"><span class="let">${done ? j + 1 : LET[j]}</span>${esc(m.R[done ? G.sol[j] : j])}</div></div>`).join('');
    return `<div class="q">${head}<h2 class="qtext">${esc(m.t)}</h2><div class="matchgrid ${done ? 'done' : ''}">${rows}</div></div>`;
  }
  if (kind === 'tf') {
    const rows = m.st.map((s, i) => `<div class="tfrow ${done ? (G.sol[i] ? 'yes' : 'no') : ''}" style="animation-delay:${done ? .55 * i : .08 * i}s"><span class="let">${i + 1}</span><span class="txt">${esc(s)}</span>${done ? `<b class="tfv">${esc(G.sol[i] ? t('true') : t('false'))}</b>` : ''}</div>`).join('');
    return `<div class="q tfq">${head}<h2 class="qtext">${esc(m.t)}</h2><div class="tflist">${rows}</div>${done ? '' : locked}</div>`;
  }
  if (ARC.includes(kind)) return arcView(G, head, done);
  if (kind === 'top') {
    const idx = m.it.map((_, i) => i); if (done) idx.sort((a, b) => (G.rnk[a] || 9) - (G.rnk[b] || 9));
    const tiles = idx.map((i, n) => { const r = done ? G.rnk[i] : 0;
      return `<div class="toptile ${done ? (r ? 'in' : 'out') : ''}" style="animation-delay:${done ? (r ? .55 * (r - 1) : 3.1) : .06 * n}s"><span class="let">${done ? (r || '\u2715') : 'ABCDEFGH'[i]}</span><b>${esc(m.it[i])}</b>${done ? `<small>${esc(G.det[i])}</small>` : ''}</div>`; }).join('');
    return `<div class="q topq">${head}<h2 class="qtext">${esc(m.t)}</h2><div class="topgrid">${tiles}</div>${done ? '' : locked}</div>`;
  }
  if (kind === 'guess') {
    if (!done) return `<div class="q guessq">${head}<h2 class="qtext">${esc(m.t)}</h2><div class="gbig">?</div>${locked}</div>`;
    const got = tvPlayers().filter(p => typeof p.ch === 'number'), vals = got.map(p => p.ch).concat(G.ans);
    let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max((hi - lo) * .12, m.step * 2); lo -= pad; hi += pad;
    const pos = v => clamp((v - lo) / (hi - lo) * 100, 0, 100);
    const pins = got.sort((a, b) => b.rk - a.rk).map((p, i) => `<span class="gpin" style="--c:${BUNC[p.b]};left:${pos(p.ch)}%;animation-delay:${.25 * i}s"><i>${mini(p.b)}</i><b>${esc(fmtG(p.ch, ''))}</b></span>`).join('');
    return `<div class="q guessq">${head}<h2 class="qtext">${esc(m.t)}</h2>
      <div class="gline"><div class="gtrack"></div>${pins}<span class="gans" style="left:${pos(G.ans)}%;animation-delay:${.25 * got.length + .5}s"><b>${esc(fmtG(G.ans, m.u))}</b><img src="img/trophy.webp" alt=""></span></div></div>`;
  }
  const order = tvPlayers().filter(p => p.rk).sort((a, b) => a.rk - b.rk).map(p => p.id);
  const rows = tvPlayers().map(p => { const pc = clamp(p.k / DASH_GOAL, 0, 1) * 100, rk = order.indexOf(p.id) + 1;
    return `<div class="dl ${done && rk ? 'fin' : ''}" data-id="${esc(p.id)}" data-k="${p.k}" style="--c:${BUNC[p.b]}"><span class="dl-nm">${esc(p.nm)}</span>
      <div class="dl-tr"><i class="dl-fill" style="width:${pc}%"></i><span class="dl-av" style="left:${pc}%">${mini(p.b)}</span><img class="dl-goal" src="img/trophy.webp" alt=""></div><span class="dl-n">${done && rk ? '#' + rk : p.k}</span></div>`; }).join('');
  return `<div class="q dashq">${head}<h2 class="qtext">${esc(done ? t('dashDone') : t('dashGo'))}</h2><div class="go321" id="go321"></div><div class="dlanes">${rows}</div>
    ${!done && TV.P.has('local') ? `<button type="button" class="btn" data-act="hop">${esc(t('hop'))} (Space)</button>` : ''}</div>`;
}
function tvStrip() {
  const G = TV.G, el = $('#tvStrip'), ps = tvPlayers();
  if (G.ph === 'lobby') {
    el.innerHTML = ps.length ? ps.map(p => `<div class="lb" data-id="${esc(p.id)}" style="--c:${BUNC[p.b]}">${TV.say && TV.say.id === p.id && TV.say.text ? `<em class="bsay">${esc(TV.say.text)}</em>` : ''}${anim(p.b, TV.say && TV.say.id === p.id ? 'wave' : 'idle')}<span>${esc(p.nm)}</span></div>`).join('')
      : `<p class="empty-stage">${esc(t('emptyStage'))}</p>`;
    return;
  }
  const best = Math.max(0, ...ps.map(p => p.s)), firsts = ps.filter(p => p.s === best), top = ps.length > 1 && best > 0 && firsts.length === 1 ? firsts[0].id : '';
  if (G.ph === 'reveal' && !G.fin) {
    el.innerHTML = ps.map(p => {
      const k = G.kind; let label;
      if (k === 'sort' || k === 'match') label = p.k + '/4 \u00b7 +' + p.d;
      else if (k === 'tf') label = p.k + '/6 \u00b7 +' + p.d;
      else if (k === 'top') label = p.k + '/5 \u00b7 +' + p.d;
      else if (ARC.includes(k)) label = (k !== 'tug' && p.rk ? '#' + p.rk + ' \u00b7 ' : '') + '+' + p.d;
      else if (k === 'guess') label = typeof p.ch === 'number' ? '#' + p.rk + ' \u00b7 +' + p.d : t('noGuess');
      else if (k === 'dash') label = (p.rk ? '#' + p.rk : p.k + '/' + DASH_GOAL) + ' \u00b7 +' + p.d;
      else label = p.d ? '+' + p.d : (p.ch == null ? t('slow') : t('wrong'));
      const badge = !G.mg && p.str >= 2 ? `<span class="rx-b fire">${esc(t('streak', p.str))}</span>` : !G.mg && G.fast === p.id && p.d ? `<span class="rx-b">${esc(t('fastest'))}</span>` : '';
      return `<div class="rx ${p.here ? '' : 'away'}" style="--c:${BUNC[p.b]}">${TV.say && TV.say.id === p.id && TV.say.text ? `<em class="bsay">${esc(TV.say.text)}</em>` : ''}${anim(p.b, p.d ? (G.fast === p.id || p.str >= 3 ? 'dance' : 'cheer') : 'sulk')}${badge}<span class="rx-d ${p.d ? 'up' : 'zero'}">${esc(label)}</span><span class="rx-nm">${top === p.id ? '<img class="crown" src="img/trophy.webp" alt="">' : ''}${esc(p.nm)} \u00b7 <b data-cu="${p.s - p.d},${p.s}">${num(p.s - p.d)}</b></span></div>`;
    }).join('');
    countUp(); return;
  }
  el.innerHTML = ps.map(p => {
    const hit = p.hit ? `<span class="pc-hit">${[...p.hit].map(k => { const w = POW.find(x => x.k === k); return `<img src="img/${w.img}.webp" alt="${esc(t('pw_' + k))}">`; }).join('')}</span>` : '';
    const tick = p.done && TIMED.includes(G.ph) ? `<span class="pc-tick">${esc(t('in'))}</span>` : '';
    const fire = !G.fin && p.str >= 2 ? `<span class="pc-fire">\u00d7${p.str}</span>` : '';
    return `<div class="pc ${p.here ? '' : 'away'} ${top === p.id && !G.fin ? 'lead' : ''}" style="--c:${BUNC[p.b]}">${hit}${tick}${fire}<div class="pc-av">${mini(p.b)}</div><div class="pc-nm">${esc(p.nm)}</div><div class="pc-sc">${G.fin ? p.st + '/' + TOP : num(p.s)}</div></div>`;
  }).join('');
}
/* Many TVs can decode only one film at a time, and they draw it on a layer under the page. A film that is
   merely paused keeps that layer, and the next film then shows as a see-through hole. So at most one
   background film is loaded, and none while the intro or the winner's film is on, or in light-effects mode:
   the others are unloaded and show their still picture. */
function vidFree(v) { if (!v) return; try { v.pause(); } catch {} if (v.getAttribute('src')) { v.removeAttribute('src'); try { v.load(); } catch {} } }
function bgSync() {
  const G = TV.G, off = still || FXQ.lite || G.ph === 'end' || G.ph === 'intro', want = off ? '' : G.fin ? 'bgHill' : 'bgStage';
  for (const id of ['bgStage', 'bgHill']) { const v = $('#' + id); if (!v) continue;
    if (id === want) { if (!v.getAttribute('src')) v.src = id === 'bgHill' ? 'vid/hill.mp4' : 'vid/stage.mp4'; if (v.paused) v.play().catch(() => {}); }
    else vidFree(v); }
}
function tvRender() {
  const G = TV.G, tv = $('#tv');
  bgSync();
  tv.dataset.ph = G.ph; tv.dataset.kind = G.kind || ''; tv.classList.toggle('fin', !!G.fin); tv.classList.toggle('xmas', G.pk === 'x');
  document.body.classList.toggle('crowd', TV.P.size >= BADGE_MAX); // a full row of bunnies needs the badge's corner
  $('#tvRound').textContent = G.ph === 'lobby' || G.ph === 'intro' ? '' : G.ph === 'end' ? t('finalResult') : G.ph === 'gala' ? t('galaTitle') : G.ph === 'climb' ? t('finale')
    : G.fin ? t('hillQ', TV.fcount) + (G.gold ? ' \u00b7 ' + t('goldTag') : '') : t('roundOf', G.r, G.left);
  const timed = TIMED.includes(G.ph), tm = $('#tvTimer');
  tm.hidden = !timed; if (!timed) tm.classList.remove('hurry');
  if (timed && TV.barN !== G.n) { TV.barN = G.n; const bar = $('#tvBar'), fresh = bar.cloneNode(false); fresh.style.setProperty('--dur', G.dur + 's'); bar.replaceWith(fresh); $('#tvSecs').textContent = G.dur; }
  hostPose(['title', 'read', 'climb', 'intro', 'cat'].includes(G.ph) ? 'talk' : G.ph === 'reveal' ? (tvPlayers().some(p => p.d) ? 'cheer' : 'shrug')
    : ['end', 'gala'].includes(G.ph) ? 'point' : TIMED.includes(G.ph) ? 'wait' : 'idle');
  pzShow();
  const main = $('#tvMain'); main.innerHTML = VIEW[G.ph](G); picDraw();
  if (TV.shown !== G.n) { TV.shown = G.n; main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); const n = G.n; setTimeout(() => { if (TV.shown === n) main.classList.remove('enter'); }, 5000); }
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
    el.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="${esc(t('qrAlt'))}"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#170a1e"/></svg>`;
  } catch { el.textContent = t('qrFail'); }
}
function soundOn() {
  TV.needTap = false;
  if (TV.sound || TV.muted) return; TV.sound = true; sndInit();
  const v = $('#filmV'); if (v) v.muted = false;
  if (TV.G.ph !== 'end' && TV.G.ph !== 'intro') music(TV.music || bed());
  if (TV.G.ph === 'lobby') hostLobby();
}
function localHop() { const me = TV.P.get('local'); if (!me || TV.G.ph !== 'dash' || me.done || Date.now() - TV.t0 < DASH_WAIT) return; me.k++; if (me.k >= DASH_GOAL) { me.ms = Date.now() - TV.t0; me.done = true; tvPush(); } }
function tvClick(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, i = +b.dataset.i, me = TV.P.get('local'), G = TV.G;
  if (act === 'sound') {
    if (Date.now() - (TV.autoAt || 0) < 700) return tvRender();        // this very press has just switched the sound on
    if (TV.sound) { TV.sound = false; TV.muted = true; music(TV.music); hush(); } else { TV.muted = false; soundOn(); }
    store.set('hopquiz.mute', TV.muted ? '1' : ''); return tvRender(); }
  soundOn(); stayAwake();
  if (act === 'pause') return void tvPause(true, '');
  if (act === 'resume') return void tvPause(false);
  if (act === 'start') return tvStart();
  if (act === 'skip') return endFilm();
  if (act === 'again') return tvLobby();
  if (act === 'hop') return localHop();
  if (act === 'voice') { TV.voice = !TV.voice; if (!TV.voice) hush(); return tvRender(); }
  if (act === 'lang' && G.ph === 'lobby') { LG = LG === 'pl' ? 'en' : 'pl'; store.set('hopquiz.lg', LG); applyStatic(); hush(); music(bed()); tvPush(); tvRender(); return hostLobby(); }
  if (act === 'pack' && G.ph === 'lobby') { G.pk = G.pk === 'x' ? 'c' : 'x'; store.set('hopquiz.pk', G.pk); hush(); music(bed()); tvPush(); tvRender(); return hostLobby(); }
  if (act === 'len' && G.ph === 'lobby') { G.len = G.len === 'l' ? 's' : G.len === 's' ? 'm' : 'l'; store.set('hopquiz.mins', G.len); tvPush(); return tvRender(); }
  if (act === 'fs') { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch {} return; }
  if (act === 'solo' && G.ph === 'lobby') {
    if (me) TV.P.delete('local'); else if (TV.P.size < MAXP) { const used = tvPlayers().map(p => p.b); let free = 0; while (free < NB - 1 && used.includes(free)) free++; TV.P.set('local', newPlayer('local', t('thisScreen'), free)); sfx('boing'); TV.say = { id: 'local', text: bsay(free, 'hi') }; later(3500, () => { TV.say = null; tvStrip(); }); }
    tvPush(); return tvRender();
  }
  if (me && (act === 'vote' || act === 'ans') && tvAct(me, { k: act, c: i }) === true) { tvPush(); if (act === 'vote') tvRender(); else tvStrip(); }
}
function tvNet() {
  if (net) return;
  if (onClaude) { if (room) net = window.HopNet.roomHost(room); }
  else net = window.HopNet.peerHost(() => { if (mode === 'tv' && TV.G.ph === 'lobby') tvRender(); }, !!TV.keepCode);
  if (net) tvPush();
}
function showVersion() { const el = $('#ver'); if (el) el.textContent = 'v' + VERSION; }
function tvBoot() {
  if (store.get('hopquiz.pk') === 'x') TV.G.pk = 'x';
  const len = store.get('hopquiz.mins'); if (MINS[len]) TV.G.len = len;
  deckLoad();
  const back = tvRestore(); applyStatic(); TV.needTap = back; TV.keepCode = back;
  $('#tv').hidden = false; $('#tv').addEventListener('click', e => { if (TV.needTap) soundOn(); tvClick(e); });
  addEventListener('keydown', e => { if (!e.repeat && ['p', 'P', 'Pause', 'MediaPlayPause'].includes(e.key)) { e.preventDefault(); tvPause(!TV.G.pz, ''); } });
  addEventListener('keydown', e => { const me = TV.P.get('local'); if (!me) return;
    if (TV.G.ph === 'dash' && (e.key === ' ' || e.code === 'Space')) { e.preventDefault(); if (!e.repeat) localHop(); return; }
    if (TV.G.ph !== 'ask') return;
    const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    if (i >= 0 && tvAct(me, { k: 'ans', c: i }) === true) { tvPush(); tvStrip(); } });
  TV.music = back ? null : bed();
  tvNet(); if (!back) hostLobby(); tvPush(); tvRender();
  FXQ.onLite = bgSync;
  TV.tick = setInterval(tvTick, 200);
  autoSound();
}
/* Sound is on by default. Browsers let a page make sound only after a key press, click or touch, so it
   starts at once where that is allowed (choosing "TV" is such a click) and otherwise at the first press
   of anything. Switching it off by hand is remembered. */
function autoSound() {
  TV.muted = store.get('hopquiz.mute') === '1';
  if (TV.muted) return;
  const go = () => {
    if (TV.sound || TV.muted) return;
    TV.autoAt = Date.now(); soundOn();
    const el = document.querySelector('#tvMain [data-act="sound"]'); if (el) el.outerHTML = chip('sound', 'sound', t('soundOn'), true);
    if (!(net && net.rival())) $('#tvWarn').hidden = true;
  };
  for (const ev of ['pointerdown', 'keydown', 'touchend', 'click']) document.addEventListener(ev, go, true);
  const ua = navigator.userActivation;
  if (ua && ua.hasBeenActive) return go();
  sndInit();
  if (SND.ok && SND.ac.state === 'running') return go();               // screens that allow sound without a press
  if (!TV.needTap) TV.needTap = 'first';
}

/* ================= Phone ================= */
const PH = { id: '', nm: '', b: null, joined: false, act: null, key: '', view: '', G: null, sel: null, stage: 0, pk: null, pick: [], sab: null, nib: null, code: '', head: '', iv: null,
  guard: 0, tap: 0, sent: 0, sentAt: 0, goAt: 0, gv: null, seenRes: '' };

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
function inKey() { return onClaude ? 'room' : PH.code; }

const KNOCK_HELP = 5000;
/* Chrome asks before a site may reach devices on the local network; a phone that said no cannot link to a TV on the same Wi-Fi. */
function lnaLook() {
  try { navigator.permissions.query({ name: 'local-network' }).then(s => { PH.lna = s.state; if (PH.view === 'findhelp') { PH.view = ''; } }, () => { PH.lna = ''; }); } catch { PH.lna = ''; }
}
function phSync() {
  const G = PH.G = net ? net.state() : null;
  if (G && (G.lg === 'en' || G.lg === 'pl') && G.lg !== LG) { LG = G.lg; applyStatic(); PH.view = ''; PH.head = ''; }
  $('#ph').classList.toggle('xmas', !!G && G.pk === 'x');
  phPz();
  let view;
  if (onClaude && !room) view = link === 'wait' ? 'wait' : 'nolink';
  else if (!onClaude && !PH.code) view = 'code';
  else if (!G) { const st = net ? net.status() : 'wait'; view = onClaude ? 'notv' : st === 'nocode' ? 'nocode' : st === 'off' ? 'offline' : 'finding';
    /* Knocking for more than 5 s: show what usually helps. The browser's local-network permission is looked up once. */
    if (view === 'finding') { if (!PH.findAt) { PH.findAt = Date.now(); lnaLook(); } if (Date.now() - PH.findAt > KNOCK_HELP) view = 'findhelp'; } }
  else if (!PH.joined) view = 'join';
  else if (G.ph !== 'lobby' && !phMe()) view = 'hopping';
  else view = G.ph;
  if (view !== 'finding' && view !== 'findhelp') PH.findAt = 0;
  if (!PV[view]) view = 'wait';
  const key = G ? G.v + ':' + G.n : '';
  if (view !== PH.view || (key !== PH.key && view !== 'join')) {
    if (key !== PH.key) { PH.sel = null; PH.stage = 0; PH.pk = null; PH.pick = []; PH.sab = null; PH.offer = null; PH.guard = 0; PH.tap = 0; PH.sent = 0; PH.gv = null; PH.arc = null; PH.goAt = view === 'dash' ? Date.now() + DASH_WAIT : 0; }
    PH.view = view; PH.key = key; phRender(true);
    if (ARC.includes(view) && !PH.arc) arcStart();
    if (view === 'reveal' && PH.seenRes !== key) { PH.seenRes = key; const me = phMe() || {}; buzz(me.d ? [40, 60, 90] : 160); }
  } else phLive();
}
/* Pause on the phone: an overlay covers the controls, and the phone's own clocks wait too. */
function phPz() {
  const G = PH.G, on = !!(G && G.pz && PH.joined), now = Date.now();
  if (on !== !!PH.pz) {
    PH.pz = on; $('#ph').classList.toggle('pz', on); $('#phPz').hidden = !on;
    if (on) { PH.pzAt = now; $('#phPzBy').textContent = G.pzBy ? t('pausedBy', G.pzBy) : ''; }
    else if (PH.pzAt) { const d = now - PH.pzAt; if (PH.goAt) PH.goAt += d; if (PH.guard) PH.guard += d; PH.pzAt = 0; }
  }
  const b = $('#phPzBtn'); if (b) b.hidden = !(PH.joined && G && phMe() && !['lobby', 'end'].includes(G.ph) && !G.pz);
  /* Once the TV has taken the request (or ignored it for three seconds), the last real action goes back on the wire. */
  const a = PH.act; if (a && a.k === 'pz' && (!G || !!G.pz === !!a.v || now - a.t > 3000)) { const prev = PH.actPrev || null; PH.actPrev = null; phSend(prev); }
}
function phLive() {
  const me = phMe(), G = PH.G;
  const head = PH.joined && me ? `<span>${esc(cleanName(me.nm))}</span><b>${G.fin ? (+me.st || 0) + '/' + TOP : num(me.s)}</b><span class="mini" style="--c:${BUNC[bunnyIdx(me.b) ?? 0]}">${mini(bunnyIdx(me.b) ?? 0)}</span>` : '';
  if (head !== PH.head) { PH.head = head; $('#phMe').innerHTML = head; }
  if (PH.view === 'join') { const tk = takenBunnies();
    if (PH.b != null && tk.includes(PH.b)) PH.b = null;
    document.querySelectorAll('.bgrid button').forEach(b => { const i = +b.dataset.i; b.disabled = tk.includes(i); b.classList.toggle('on', i === PH.b); });
    const j = $('#joinBtn'); if (j) j.disabled = !(cleanName($('#nm').value) && PH.b != null); }
  if (PH.view === 'lobby') { const c = $('#inCount'); if (c && G) c.textContent = (G.pl || []).length; }
  if (PH.view === 'dash') dashPhone();
}
function dashPhone() {
  const goal = (PH.G && PH.G.mg && PH.G.mg.goal) || DASH_GOAL, wait = PH.goAt - Date.now(), h = $('#dashH'), btn = $('#hopBtn');
  if (!h || !btn) return;
  const done = PH.tap >= goal;
  h.textContent = done ? t('dashFin') : wait > 0 ? String(Math.ceil(wait / 1000)) : t('tapTap');
  btn.disabled = wait > 0 || done; btn.classList.toggle('ready', wait <= 0 && !done);
  $('#dashFill').style.width = clamp(PH.tap / goal, 0, 1) * 100 + '%'; $('#dashN').textContent = PH.tap + ' / ' + goal;
  if (PH.tap !== PH.sent && (done || Date.now() - PH.sentAt > (net && net.kind === 'room' ? 450 : 180))) { PH.sent = PH.tap; PH.sentAt = Date.now(); phSend({ n: PH.G.n, k: 'dash', c: PH.tap }); }
}
const tvLink = () => `<button type="button" class="linkbtn" data-act="tv">${esc(t('useAsTv'))}</button>`;
const PV = {
  wait: () => `<div class="center"><h2>${esc(t('connecting'))}</h2><p class="lead">${esc(t('findingLink'))}</p></div>`,
  nolink: () => `<div class="center"><h2>${esc(t('noLink'))}</h2><p class="lead">${esc(t('noLinkSub'))}</p>${tvLink()}</div>`,
  notv: () => `<div class="center"><img class="hero" src="img/host.webp" alt=""><h2>${esc(t('lookTv'))}</h2><p class="lead">${esc(t('lookTvSub'))}</p>${tvLink()}</div>`,
  code: () => `<div class="center"><img class="hero small" src="img/host.webp" alt=""><h2>${esc(t('joinGame'))}</h2><label for="codeIn">${esc(t('codeLabel'))}</label>
      <input type="text" class="code" id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD">
      <button type="button" class="btn" data-act="code">${esc(t('connect'))}</button>${tvLink()}</div>`,
  finding: () => `<div class="center"><img class="hero small" src="img/host.webp" alt=""><h2>${esc(t('knocking', PH.code))}</h2><p class="lead">${esc(t('knockSub'))}</p><button type="button" class="linkbtn" data-act="recode">${esc(t('otherCode'))}</button></div>`,
  findhelp: () => `<div class="center"><h2>${esc(t('knockLong', PH.code))}</h2><p class="lead">${esc(t('knockHelp'))}</p>
    <ul class="tips">${PH.lna === 'denied' ? `<li class="hot">${esc(t('tipBlocked'))}</li>` : `<li>${esc(t('tipAllow'))}</li>`}<li>${esc(t('tipWifi'))}</li><li>${esc(t('tipVpn'))}</li></ul>
    <a class="btn" href="check.html#${esc(PH.code)}">${esc(t('runCheck'))}</a><button type="button" class="linkbtn" data-act="recode">${esc(t('otherCode'))}</button></div>`,
  nocode: () => `<div class="center"><h2>${esc(t('noRoom', PH.code))}</h2><p class="lead">${esc(t('noRoomSub'))}</p><button type="button" class="btn" data-act="recode">${esc(t('enterOther'))}</button></div>`,
  offline: () => `<div class="center"><h2>${esc(t('cantReach'))}</h2><p class="lead">${esc(t('cantReachSub'))}</p><a class="btn" href="check.html#${esc(PH.code)}">${esc(t('runCheck'))}</a><button type="button" class="linkbtn" data-act="recode">${esc(t('otherCode'))}</button></div>`,
  hopping: () => `<div class="center"><h2>${esc(t('hopping'))}</h2><p class="lead">${esc(t('hoppingSub'))}</p></div>`,
  join() {
    return `<h2>${esc(t('pickYour'))}</h2>
      <div><label for="nm">${esc(t('yourName'))}</label><input type="text" id="nm" maxlength="12" autocomplete="off" placeholder="${esc(t('namePh'))}" value="${esc(PH.nm)}"></div>
      <div class="bgrid">${BUNC.map((c, i) => `<button type="button" data-act="bun" data-i="${i}"><img src="img/b${i}.webp" alt=""><span>${esc(bname(i))}</span></button>`).join('')}</div>
      <button type="button" class="btn" id="joinBtn" data-act="join" disabled>${esc(t('hopIn'))}</button>`;
  },
  lobby() {
    return `<div class="center">${anim(PH.b, 'wave', 'hero')}<h2>${esc(t('youreIn', PH.nm))}</h2>
      <p class="lead"><span class="pill"><span id="inCount">${(PH.G.pl || []).length}</span> ${esc(t('onStage'))}</span> ${esc(t('startWhen'))}</p>
      <button type="button" class="btn" data-act="start">${esc(t('start'))}</button>
      <button type="button" class="linkbtn" data-act="rename">${esc(t('change'))}</button></div>`;
  },
  intro: () => `<div class="center">${anim(PH.b, 'idle', 'hero')}<h2>${esc(t('showtime'))}</h2><p class="lead">${esc(t('showtimeSub'))}</p></div>`,
  title(G) { const k = G.kind in TITLE_VO ? G.kind : 'pic'; return `<div class="center"><h2 class="result yes">${esc(t('k_' + k))}</h2><p class="lead">${esc(t('kd_' + k))}</p></div>`; },
  vote(G) {
    return `<h2>${esc(t('pickBurrow'))}</h2>${PH.sel == null ? `<div class="pbar" style="--dur:${+G.dur || SEC.vote}s"></div>` : ''}<div class="stack">${(G.cats || []).map((id, i) => { const c = catOf(id);
      return `<button type="button" class="opt o${i} ${PH.sel === i ? 'picked' : PH.sel != null ? 'faded' : ''}" data-act="vote" data-i="${i}" ${PH.sel != null ? 'disabled' : ''}><img class="th" src="cat/${esc(c.id)}.webp" alt=""><span class="txt">${esc(c.n)}<small>${esc(c.d)}</small></span></button>`; }).join('')}</div>
      ${PH.sel != null ? `<p class="lead">${esc(t('voteIn'))}</p>` : ''}`;
  },
  cat(G) { const c = catOf(G.cat); return `<div class="center"><img class="catart" src="cat/${esc(c.id)}.webp" alt=""><h2 class="result yes">${esc(c.n)}</h2><p class="lead">${esc(c.d)}</p></div>`; },
  power(G) {
    if (PH.stage === 2) return `<div class="center"><h2>${esc(t('trickSet'))}</h2><p class="lead">${esc(t('straightFace'))}</p></div>`;
    if (PH.stage === 1) return `<h2>${esc(t('whoGets', t('pw_' + POW[PH.pk].k)))}</h2><div class="stack">${others().map(p => { const b = bunnyIdx(p.b) ?? 0;
        return `<button type="button" class="opt plain" data-act="tgt" data-id="${esc(p.id)}"><span class="mini" style="--c:${BUNC[b]};width:48px;height:48px;border-radius:50%;overflow:hidden;flex:none">${mini(b)}</span><span class="txt">${esc(cleanName(p.nm))}<small>${num(p.s)} ${esc(t('pts'))}</small></span></button>`; }).join('')}</div>
      <button type="button" class="linkbtn" data-act="back">${esc(t('back'))}</button>`;
    /* Each player is dealt three of the six tricks, different every round. */
    if (!PH.offer) PH.offer = shuffle(POW.map((_, i) => i)).slice(0, 3);
    return `<h2>${esc(t('tricks'))}</h2><div class="pbar" style="--dur:${+G.dur || SEC.power}s"></div><div class="stack">${PH.offer.map(i => { const w = POW[i];
      return `<button type="button" class="opt plain" data-act="pow" data-i="${i}"><img class="ic" src="img/${w.img}.webp" alt=""><span class="txt">${esc(t('pw_' + w.k))}<small>${esc(t('pwd_' + w.k))}</small></span></button>`; }).join('')}</div>
      <button type="button" class="linkbtn" data-act="skip">${esc(t('playNice'))}</button>`;
  },
  read(G) {
    const mine = (G.hits || []).filter(h => Array.isArray(h) && h[1] === PH.id);
    return `<div class="center"><h2>${esc(t('eyesTv'))}</h2><p class="lead">${esc(t('answersSoon'))}</p>
      ${mine.length ? `<div class="hitlist">${mine.map(h => { const w = POW.find(x => x.k === h[2]) || POW[0], from = (G.pl || []).find(p => p.id === h[0]);
        return `<div><img src="img/${w.img}.webp" alt=""><span>${esc(t('hitFrom', t('pw_' + w.k), cleanName(from && from.nm) || t('aRival')))}</span></div>`; }).join('')}</div>` : ''}</div>`;
  },
  ask(G) {
    const me = phMe(), hit = (me && typeof me.h === 'string') ? me.h : '', o = (G.q && G.q.o) || [];
    if (!PH.sab) PH.sab = { m: hit.includes('m') ? { done: false, pts: [], cells: null, pct: 0 } : null, f: hit.includes('f') ? 10 : 0, n: hit.includes('n') ? o.map(x => maskOf(String(x))) : null,
      s: hit.includes('s'), u: hit.includes('u'), d: hit.includes('d') ? { x: -999, y: -999, ok: false } : null };
    const S = PH.sab, locked = PH.sel != null;
    const btns = o.map((x, i) => { x = String(x);
      const txt = S.n && !locked ? masked(x, S.n[i]) : x;
      const mush = '';
      return `<button type="button" class="opt o${i} ${locked ? (PH.sel === i ? 'picked' : 'faded') : ''}" data-act="ans" data-i="${i}" ${locked ? 'disabled' : ''}><span class="let">${LET[i]}</span><span class="txt" id="pt${i}">${esc(txt)}</span>${mush}</button>`; }).join('');
    const ice = S.f > 0 && !locked ? `<button type="button" class="ice" data-act="ice"><img src="img/frost.webp" alt=""><span>${esc(t('frozen'))} <span id="iceN">${S.f}</span></span></button>` : '';
    return `${locked ? '' : `<div class="pbar" style="--dur:${+G.dur || SEC.ask}s"></div>`}<div class="icewrap ${S.u && !locked ? 'flip' : ''} ${S.d && !locked ? 'dark' : ''}" id="ansWrap"><div class="stack">${btns}</div>${S.m && !S.m.done && !locked ? `<canvas class="goo" id="goo" aria-label="${esc(t('mushAlt'))}"></canvas>` : ''}${ice}${S.d && !locked ? '<div class="darkness" id="dark"></div>' : ''}</div>
      <p class="lead" id="askLead">${esc(askLead(G))}</p>`;
  },
  sort(G) {
    const it = (G.mg && G.mg.it) || [], locked = PH.sel != null;
    return `<h2>${esc(String((G.mg && G.mg.t) || ''))}</h2>${locked ? '' : `<div class="pbar" style="--dur:${+G.dur || SEC.sort}s"></div>`}
      <div class="stack">${it.map((x, i) => { const r = PH.pick.indexOf(i);
        return `<button type="button" class="opt plain" data-act="sortpick" data-i="${i}" ${locked ? 'disabled' : ''}><span class="let ${r >= 0 ? 'set' : ''}">${r >= 0 ? r + 1 : ''}</span><span class="txt">${esc(String(x))}</span></button>`; }).join('')}</div>
      ${locked ? `<p class="lead">${esc(t('lockedWatch'))}</p>` : `<p class="lead">${esc(t('sortHelp'))}</p><button type="button" class="btn" data-act="sortlock" ${PH.pick.length === 4 ? '' : 'disabled'}>${esc(t('lockIt'))}</button>`}`;
  },
  match(G) {
    const m = G.mg || {}, Lf = m.L || [], R = m.R || [], j = PH.pick.length, locked = PH.sel != null;
    if (locked) return `<div class="center"><h2>${esc(t('pairsLocked'))}</h2><div class="hitlist">${Lf.map((l, i) => `<div><span>${esc(String(l))} \u2192 ${esc(String(R[PH.pick[i]] ?? ''))}</span></div>`).join('')}</div><p class="lead">${esc(t('watchTv'))}</p></div>`;
    return `<div class="pbar" style="--dur:${+G.dur || SEC.match}s"></div><div class="matchq"><small>${esc(t('pairN', j + 1))}</small>${esc(String(Lf[j] ?? ''))}</div>
      <div class="stack">${R.map((x, i) => `<button type="button" class="opt o${i} ${PH.pick.includes(i) ? 'faded' : ''}" data-act="matchpick" data-i="${i}" ${PH.pick.includes(i) ? 'disabled' : ''}><span class="let">${LET[i]}</span><span class="txt">${esc(String(x))}</span></button>`).join('')}</div>
      ${j ? `<button type="button" class="linkbtn" data-act="matchreset">${esc(t('startOver'))}</button>` : ''}`;
  },
  tf(G) {
    const st = (G.mg && G.mg.st) || [], j = PH.pick.length;
    if (PH.sel != null) return `<div class="center"><h2>${esc(t('allIn'))}</h2><p class="lead">${esc(t('watchTv'))}</p></div>`;
    return `<div class="pbar" style="--dur:${+G.dur || SEC.tf}s"></div><div class="matchq tfcard"><small>${esc(t('stmtN', j + 1, st.length))}</small>${esc(String(st[j] ?? ''))}</div>
      <div class="tfbtns"><button type="button" class="opt o1 big" data-act="tfpick" data-i="1"><span class="txt">${esc(t('true'))}</span></button><button type="button" class="opt o2 big" data-act="tfpick" data-i="0"><span class="txt">${esc(t('false'))}</span></button></div>
      <div class="tfdots">${st.map((_, i) => `<i class="${i < j ? 'on' : ''}"></i>`).join('')}</div>`;
  },
  top(G) {
    const it = (G.mg && G.mg.it) || [], locked = PH.sel != null, n = PH.pick.length;
    return `<h2 class="toph">${esc(String((G.mg && G.mg.t) || ''))}</h2>${locked ? '' : `<div class="pbar" style="--dur:${+G.dur || SEC.top}s"></div>`}
      <div class="topstack">${it.map((x, i) => { const on = PH.pick.includes(i);
        return `<button type="button" class="opt plain ${on ? 'on' : !locked && n >= 5 ? 'faded' : ''}" data-act="toppick" data-i="${i}" ${locked ? 'disabled' : ''}><span class="let ${on ? 'set' : ''}">${on ? '\u2713' : ''}</span><span class="txt">${esc(String(x))}</span></button>`; }).join('')}</div>
      ${locked ? `<p class="lead">${esc(t('lockedWatch'))}</p>` : `<p class="lead">${esc(t('topHelp', n))}</p><button type="button" class="btn" data-act="toplock" ${n === 5 ? '' : 'disabled'}>${esc(t('lockIt'))}</button>`}`;
  },
  guess(G) {
    const m = G.mg || {}, lo = +m.lo || 0, hi = +m.hi || 100, step = +m.step || 1;
    if (PH.gv == null) PH.gv = Math.round((lo + hi) / 2 / step) * step;
    if (PH.sel != null) return `<div class="center"><h2>${esc(t('guessIn'))}</h2><p class="gval">${esc(fmtG(PH.gv, m.u))}</p><p class="lead">${esc(t('watchTv'))}</p></div>`;
    return `<h2>${esc(String(m.t || ''))}</h2><div class="pbar" style="--dur:${+G.dur || SEC.guess}s"></div>
      <p class="gval" id="gVal">${esc(fmtG(PH.gv, m.u))}</p>
      <input type="range" id="gz" min="${lo}" max="${hi}" step="${step}" value="${PH.gv}" aria-label="${esc(t('yourGuess'))}">
      <div class="gbtns"><button type="button" class="btn quiet" data-act="gstep" data-i="-10">\u2212${num(step * 10)}</button><button type="button" class="btn quiet" data-act="gstep" data-i="-1">\u2212${num(step)}</button><button type="button" class="btn quiet" data-act="gstep" data-i="1">+${num(step)}</button><button type="button" class="btn quiet" data-act="gstep" data-i="10">+${num(step * 10)}</button></div>
      <button type="button" class="btn" data-act="glock">${esc(t('lockIt'))}</button>`;
  },
  whack() {
    return `<div class="center arcp"><h2 id="arcH" class="result yes">3</h2><div class="whgrid">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button type="button" class="wh" data-arc="wh" data-i="${i}"><img class="whhole" src="img/hole.webp" alt=""><img class="whc" src="img/carrot.webp" alt=""><img class="whm" src="img/mole.webp" alt=""></button>`).join('')}</div><p class="lead big" id="arcN">0</p></div>`;
  },
  tug(G) {
    const tm = (G.mg && G.mg.tm) || {}, s = tm[PH.id];
    if (s == null) return `<div class="center"><h2>${esc(t('k_tug'))}</h2><p class="lead">${esc(t('watchTv'))}</p></div>`;
    return `<div class="center arcp tugp t${s}"><p class="pill">${esc(t('yourTeam', t(s ? 'teamB' : 'teamA')))}</p><h2 id="arcH" class="result yes">3</h2>
      <button type="button" class="hopbtn" id="arcBtn" data-arc="tap" disabled>${esc(t('pull'))}</button><p class="lead big" id="arcN">0</p></div>`;
  },
  reflex() {
    return `<div class="center arcp"><button type="button" class="rfpad" id="arcPad" data-arc="rf" data-s="wait"><b id="arcH"></b><small id="arcS"></small></button><p class="lead big" id="arcN"></p></div>`;
  },
  stop(G) {
    return `<div class="center arcp"><h2>${esc(t('arcStopGo', fmtSec((G.mg && +G.mg.tg) || 5000)))}</h2><button type="button" class="rfpad" id="arcPad" data-arc="st" data-s="wait"><b id="arcH"></b><small id="arcS"></small></button><p class="lead">${esc(t('stopHelp'))}</p></div>`;
  },
  throw() {
    return `<div class="center arcp"><div class="thfield"><img class="thbasket" src="img/basket.webp" alt=""><img class="thcarrot" id="thCarrot" src="img/carrot.webp" alt=""></div>
      <div class="thbar"><i class="thzone"></i><span class="thmark" id="thMark"></span></div><h2 id="arcH" class="result yes"></h2>
      <button type="button" class="btn" id="arcBtn" data-arc="th">${esc(t('throwBtn'))}</button><p class="lead big" id="arcN"></p></div>`;
  },
  dash() {
    return `<div class="center dashp"><h2 id="dashH" class="result yes">3</h2><div class="dbar"><i id="dashFill"></i></div>
      <button type="button" class="hopbtn" id="hopBtn" data-hop="1" disabled>${esc(t('hop'))}</button><p class="lead" id="dashN">0 / ${DASH_GOAL}</p></div>`;
  },
  reveal(G) {
    const me = phMe() || {}, b = PH.b ?? 0, total = `${num(me.s)} ${esc(t('pts'))}`;
    if (G.mg) {
      const k = +me.k || 0, kind = G.kind; let headline, sub = '';
      if (kind === 'tf') headline = t('kOfN', k, 6);
      else if (kind === 'top') headline = t('kOfN', k, 5);
      else if (kind === 'tug') headline = +me.rk === 1 ? t('tugYouWon') : +me.rk === 2 ? t('tugYouLost') : G.tw < 0 && me.d ? t('tugDraw') : t('noScore');
      else if (ARC.includes(kind)) { headline = me.rk ? t('placeN', +me.rk) : t('noScore');
        sub = kind === 'stop' ? (me.g == null ? '' : `<p class="lead">${esc(t('yourTime', fmtSec(me.g)))} ${esc(t('arcStopDone', fmtSec(G.ans)))}</p>`) : me.rk ? `<p class="lead">${esc(kind === 'reflex' ? k + ' ms' : kind === 'whack' ? t('whGot', k) : k + ' ' + t('pts'))}</p>` : ''; }
      else if (kind === 'guess') { headline = me.g == null ? t('noGuess') : t('placeN', +me.rk || 0); sub = `<p class="lead">${esc(t('answerWas', fmtG(G.ans, G.mg.u)))}${me.g == null ? '' : ' ' + esc(t('youSaid', fmtG(me.g, G.mg.u)))}</p>`; }
      else if (kind === 'dash') headline = me.rk ? t('placeN', +me.rk) : k + ' / ' + DASH_GOAL;
      else headline = t('kOfN', k, 4);
      return `<div class="center res ${me.d ? 'good' : 'bad'}">${anim(b, me.d ? 'cheer' : 'sulk', 'hero small')}<h2 class="result ${me.d >= 500 ? 'yes' : 'no'}">${esc(headline)}</h2>${sub}
        <p class="pill">+${+me.d || 0} \u00b7 ${total}</p></div>`;
    }
    const right = me.c === G.ok, o = (G.q && G.q.o) || [], streak = !G.fin && +me.x >= 2 ? `<p class="pill fire">${esc(t('streak', +me.x))}</p>` : '';
    return `<div class="center res ${right ? 'good' : 'bad'}">${anim(b, right ? 'cheer' : 'sulk', 'hero small')}<h2 class="result ${right ? 'yes' : 'no'}">${esc(right ? t('correct') : me.c === -1 ? t('slow') : t('wrong'))}</h2>
      <p class="lead">${esc(t('itWas'))} <b>${esc(String(o[G.ok] ?? ''))}</b>.</p>${streak}
      <p class="pill">${G.fin ? esc(me.d ? t('upSteps', me.d) : t('noClimb')) + ' \u00b7 ' + esc(t('stepOf', +me.st || 0, TOP)) : (me.d ? '+' + me.d : '+0') + ' \u00b7 ' + total}</p></div>`;
  },
  climb() { const me = phMe() || {};
    return `<div class="center">${anim(PH.b ?? 0, 'idle', 'hero')}<h2>${esc(t('hill'))}</h2><p class="lead">${esc(t('hillYou', +me.st || 0, TOP))}</p></div>`; },
  gala(G) {
    const mine = (G.aw || []).filter(a => a && a.id === PH.id);
    return `<div class="center">${anim(PH.b ?? 0, mine.length ? 'dance' : 'idle', 'hero small')}<h2>${esc(t('galaTitle'))}</h2>${mine.length
      ? `<div class="hitlist">${mine.map(a => `<div class="awp" style="animation-delay:${2.2 + 3.4 * Math.max(0, (G.aw || []).indexOf(a))}s"><img src="img/trophy.webp" alt=""><span>${esc(t('aw_' + a.k))}<br><small>${esc(t('awd_' + a.k, +a.v || 0))}</small></span></div>`).join('')}</div>`
      : `<p class="lead">${esc(t('galaWait'))}</p>`}</div>`;
  },
  end(G) {
    const pl = (G.pl || []).slice().sort((a, b) => ((b.ov || b.st) - (a.ov || a.st)) || (b.s - a.s)), place = pl.findIndex(p => p.id === PH.id) + 1, won = G.win === PH.id;
    return `<div class="center res ${won ? 'good' : ''}">${anim(PH.b ?? 0, won ? 'dance' : place <= 2 ? 'idle' : 'sulk', 'hero')}<h2 class="result ${won ? 'yes' : ''}">${esc(won ? t('youWin') : t('youCame', place))}</h2>
      <p class="lead">${esc(won ? t('winSub') : t('loseSub'))}</p><button type="button" class="btn" data-act="again">${esc(t('again'))}</button></div>`;
  }
};
function phRender(fresh) {
  clearInterval(PH.nib); PH.nib = null; clearInterval(PH.shf); PH.shf = null;
  const main = $('#phMain'); main.innerHTML = (PV[PH.view] || PV.wait)(PH.G || {});
  main.classList.remove('enter'); if (fresh) { void main.offsetWidth; main.classList.add('enter'); }
  phLive(); gooInit();
  if (PH.view === 'join') $('#nm').addEventListener('input', phLive);
  if (PH.view === 'guess' && $('#gz')) $('#gz').addEventListener('input', e => { PH.gv = +e.target.value; $('#gVal').textContent = fmtG(PH.gv, PH.G.mg.u); });
  if (PH.view === 'ask' && PH.sab && PH.sab.s && PH.sel == null) PH.shf = setInterval(() => {
    if (PH.pz) return;
    const ord = shuffle([0, 1, 2, 3]), st = document.querySelector('#ansWrap .stack'); if (!st) return;
    st.querySelectorAll('.opt').forEach((b, i) => { b.style.order = ord[i]; }); kick(st); guard(350); }, 1700);
  if (PH.view === 'ask' && PH.sab && PH.sab.n && PH.sel == null) PH.nib = setInterval(() => {
    if (PH.pz) return;
    const o = (PH.G && PH.G.q && PH.G.q.o) || [];
    PH.sab.n.forEach((m, i) => { const hid = m.map((v, j) => v ? -1 : j).filter(j => j >= 0); if (hid.length) m[pick(hid)] = true;
      const el = $('#pt' + i); if (el) el.textContent = masked(String(o[i]), m); });
  }, 650);
}
/* After a trick is cleared, answers stay locked for a moment so a leftover tap can't pick one by accident. */
function mushStyle(m) { return `transform:scale(${(.22 + m * .195).toFixed(3)});opacity:${(.7 + m * .075).toFixed(2)}`; }
function askLead(G) { const S = PH.sab || {};
  if (PH.sel != null) return t('lockedIn');
  if (S.f > 0) return t('iceHint');
  if (S.m && !S.m.done) return t('mushHint', Math.round((S.m.pct || 0) * 100));
  if (S.d) return t('darkHint');
  if (S.s) return t('spinHint');
  if (S.u) return t('flipHint');
  if (G && G.fin && G.gold) return t('goldQ');
  return G && G.q && G.q.img ? t('watchPic') : t('tapAnswer'); }
function setLead() { const el = $('#askLead'); if (el) el.textContent = askLead(PH.G); }
/* Carrot mush: an orange layer over every answer. Rubbing wipes it away; once nine tenths are clean the
   rest drops off and, after a short pause so the wiping finger picks nothing, the answers can be tapped. */
const GOO_CLEAR = .9;
function gooPaint(cv, S) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, g = c.createLinearGradient(0, 0, W, H);
  c.globalCompositeOperation = 'source-over'; g.addColorStop(0, '#f6a23c'); g.addColorStop(.5, '#ee8424'); g.addColorStop(1, '#d9650f');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H, r = (.03 + rnd() * .09) * W;
    c.fillStyle = i % 3 ? 'rgba(255,196,110,.34)' : 'rgba(176,74,6,.3)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, r = (.008 + rnd() * .014) * W; c.fillStyle = 'rgba(255,240,205,.55)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'destination-out';
  for (const q of S.pts) { c.beginPath(); c.arc(q[0] * W, q[1] * H, S.r * W, 0, 7); c.fill(); }
}
function gooInit() {
  const cv = $('#goo'), S = PH.sab && PH.sab.m; if (!cv || !S || S.done) return;
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(40, Math.round(box.width * dpr)); cv.height = Math.max(40, Math.round(box.height * dpr));
  S.r = .105; S.gx = 14; S.gy = Math.max(6, Math.round(14 * box.height / Math.max(1, box.width)));
  if (!S.cells) S.cells = new Array(S.gx * S.gy).fill(0);
  gooPaint(cv, S);
  let last = null;
  const wipe = (x, y) => {
    S.pts.push([x, y]); const c = cv.getContext('2d'); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x * cv.width, y * cv.height, S.r * cv.width, 0, 7); c.fill();
    const asp = box.height / Math.max(1, box.width);
    for (let j = 0; j < S.gy; j++) for (let i = 0; i < S.gx; i++) { const cx = (i + .5) / S.gx, cy = (j + .5) / S.gy;
      if (Math.hypot(cx - x, (cy - y) * asp) < S.r * .92) S.cells[j * S.gx + i] = 1; }
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
  const move = e => {
    if (S.done) return; e.preventDefault();
    const [x, y] = at(e);
    if (last) { const n = Math.ceil(Math.hypot(x - last[0], y - last[1]) / (S.r * .5)); for (let k = 1; k <= n; k++) wipe(last[0] + (x - last[0]) * k / n, last[1] + (y - last[1]) * k / n); } else wipe(x, y);
    last = [x, y];
    S.pct = S.cells.reduce((a, b) => a + b, 0) / S.cells.length; setLead();
    if (S.pct >= GOO_CLEAR) { S.done = true; buzz(30); cv.classList.add('gone'); setTimeout(() => { cv.remove(); setLead(); }, 320);
      guard(4000); addEventListener('pointerup', () => guard(550), { once: true }); addEventListener('pointercancel', () => guard(550), { once: true }); }   // answers unlock half a second after the finger lifts
  };
  cv.addEventListener('pointerdown', e => { last = null; try { cv.setPointerCapture(e.pointerId); } catch {} move(e); });
  cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') move(e); });
  cv.addEventListener('pointerup', () => { last = null; }); cv.addEventListener('pointercancel', () => { last = null; });
}
function kick(el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
/* Lights out: a small torch beam follows the finger. */
function phLight(e) {
  const S = PH.sab, el = $('#dark'); if (!S || !S.d || !el || PH.view !== 'ask') return;
  const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (e.type === 'pointerdown') S.d.ok = Math.hypot(x - S.d.x, y - S.d.y) < 95;
  S.d.x = x; S.d.y = y; el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
}
function guard(ms) { PH.guard = Date.now() + ms; const w = $('#ansWrap'); if (w) { w.classList.add('guard'); setTimeout(() => { if (Date.now() >= PH.guard - 20) w.classList.remove('guard'); }, ms); } }
/* ---- arcade mini-games on the phone ---- */
const ARCP = { raf: 0 };
function arcStart() {
  const G = PH.G, kind = PH.view, now = performance.now(), m = G.mg || {};
  const A = PH.arc = { kind, n: G.n, sent: '', sentAt: 0, k: 0 };
  if (kind === 'whack') { A.seq = whackSeq(m.seed | 0); A.go = now + ARC_WAIT; A.hit = {}; }
  else if (kind === 'tug') { A.go = now + ARC_WAIT; A.mine = !!(m.tm && PH.id in m.tm); }
  else if (kind === 'reflex') { A.tries = 0; A.best = 0; A.msg = ''; arcArm(A, now); }
  else if (kind === 'stop') { A.go = now + 1500; A.val = null; }
  else if (kind === 'throw') { A.tries = 0; A.th = Math.random() * 6; A.last = now; A.hold = 0; A.msg = ''; A.pos = .5; }
  cancelAnimationFrame(ARCP.raf); ARCP.raf = requestAnimationFrame(arcFrame);
}
function arcArm(A, now) { A.st = 'wait'; A.at = now + 1400 + Math.random() * 2800; }
function arcSend(A, c, fin) {
  const key = c + ':' + (fin ? 1 : 0), now = performance.now();
  if (key === A.sent || (!fin && now - A.sentAt < 250)) return;
  A.sent = key; A.sentAt = now; phSend(fin ? { n: A.n, k: 'arc', c, f: 1 } : { n: A.n, k: 'arc', c });
}
function arcFrame() {
  const A = PH.arc; if (!A || PH.view !== A.kind || !PH.G || PH.G.n !== A.n) return;
  const now = performance.now(), h = $('#arcH'), nEl = $('#arcN'), set = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
  if (PH.pz) { if (!A.pzAt) A.pzAt = now; ARCP.raf = requestAnimationFrame(arcFrame); return; }
  if (A.pzAt) { const d = now - A.pzAt; A.pzAt = 0; for (const k of ['go', 'at', 't1', 'hold', 'last']) if (A[k]) A[k] += d; }
  if (A.kind === 'whack' || A.kind === 'tug') {
    const w = A.go - now, over = now > A.go + (A.kind === 'whack' ? WH.dur + WH.show : TUG_DUR);
    set(h, over ? t('arcOver') : w > 0 ? String(Math.ceil(w / 1000)) : t(A.kind === 'whack' ? 'whTap' : 'tapTap'));
    set(nEl, String(A.k));
    if (A.kind === 'whack') {
      const el = now - A.go, st = ['', '', '', '', '', '', '', '', ''];
      if (el >= 0) A.seq.forEach((s, i) => { const t0 = i * WH.step; if (el >= t0 && el < t0 + WH.show) st[s.h] = A.hit[i] ? (s.m ? 'bad' : 'got') : s.m ? 'm' : 'c'; });
      document.querySelectorAll('#phMain .wh').forEach((c, i) => { if ((c.dataset.s || '') !== st[i]) c.dataset.s = st[i]; });
      arcSend(A, A.k, over);
    } else {
      const btn = $('#arcBtn'), on = w <= 0 && !over; if (btn) { if (btn.disabled === on) btn.disabled = !on; btn.classList.toggle('ready', on); }
      if (A.mine) arcSend(A, A.k, false);
    }
  } else if (A.kind === 'reflex') {
    const pad = $('#arcPad'), N = REFLEX_N;
    if (A.st === 'wait' && now >= A.at) { A.st = 'go'; A.t1 = now; buzz(20); }
    else if (A.st === 'go' && now - A.t1 > 3000) { A.tries++; A.st = 'early'; A.msg = t('slow'); A.at = now + 1100; }
    else if ((A.st === 'res' || A.st === 'early') && now >= A.at) { if (A.tries >= N) A.st = 'done'; else arcArm(A, now); }
    if (pad && pad.dataset.s !== A.st) pad.dataset.s = A.st;
    set(h, A.st === 'wait' ? t('rfWait') : A.st === 'go' ? t('rfNow') : A.st === 'done' ? t('arcOver') : A.msg);
    set($('#arcS'), A.st === 'done' ? t('watchTv') : t('rfTry', Math.min(N, A.tries + (A.st === 'res' || A.st === 'early' ? 0 : 1)), N));
    set(nEl, A.best ? t('rfBest', A.best) : '');
    if (A.st === 'done') arcSend(A, A.best, true); else if (A.best) arcSend(A, A.best, false);
  } else if (A.kind === 'stop') {
    const el = now - A.go, pad = $('#arcPad'), s = A.val != null ? 'done' : el < 0 ? 'wait' : 'run';
    if (pad && pad.dataset.s !== s) pad.dataset.s = s;
    set(h, A.val != null ? '\u2713' : el < 0 ? t('rfWait') : el < 2000 ? fmtSec(el).replace(' s', '') : '?');
    set($('#arcS'), A.val != null ? t('stopSet') : el < 0 ? '' : t('stopTap'));
    if (A.val != null) arcSend(A, A.val, true);
  } else if (A.kind === 'throw') {
    const dt = Math.min(60, now - A.last), N = THROW_N, mk = $('#thMark'), car = $('#thCarrot'), btn = $('#arcBtn'); A.last = now;
    if (A.hold && now >= A.hold) { A.hold = 0; if (car) car.dataset.s = ''; }
    if (!A.hold && A.tries < N) A.th += dt / 1000 * (2.6 + 1.1 * A.tries);
    A.pos = .5 + .5 * Math.sin(A.th);
    if (mk) mk.style.left = (A.pos * 100).toFixed(1) + '%';
    set(h, A.hold ? A.msg : A.tries >= N ? t('arcOver') : t('thN', A.tries + 1, N));
    set(nEl, A.k + ' ' + t('pts'));
    if (btn) { const off = !!A.hold || A.tries >= N; if (btn.disabled !== off) btn.disabled = off; }
    if (A.tries >= N && !A.hold) arcSend(A, A.k, true); else if (A.k) arcSend(A, A.k, false);
  }
  ARCP.raf = requestAnimationFrame(arcFrame);
}
function phArc(e) {
  const b = e.target.closest('[data-arc]'), A = PH.arc; if (!b || !A || PH.view !== A.kind || PH.pz) return;
  e.preventDefault(); const now = performance.now(), act = b.dataset.arc;
  if (act === 'wh' && A.kind === 'whack') {
    const el = now - A.go, hole = +b.dataset.i; if (el < 0) return;
    for (let i = A.seq.length - 1; i >= 0; i--) { const s = A.seq[i], t0 = i * WH.step;
      if (s.h === hole && !A.hit[i] && el >= t0 && el < t0 + WH.show + 120) { A.hit[i] = 1; if (s.m) { A.k = Math.max(0, A.k - 1); buzz([70, 40, 70]); } else { A.k++; buzz(12); } break; } }
  } else if (act === 'tap' && A.kind === 'tug') {
    if (!A.mine || now < A.go || now > A.go + TUG_DUR) return;
    A.k++; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); if (A.k % 10 === 0) buzz(15);
  } else if (act === 'rf' && A.kind === 'reflex') {
    if (A.st === 'wait') { A.tries++; A.st = 'early'; A.msg = t('rfEarly'); A.at = now + 1100; buzz(160); }
    else if (A.st === 'go') { const ms = Math.round(now - A.t1); A.tries++; if (ms >= 90 && (!A.best || ms < A.best)) A.best = ms; A.st = 'res'; A.msg = ms + ' ms'; A.at = now + 1100; buzz(25); }
  } else if (act === 'st' && A.kind === 'stop') {
    const el = now - A.go; if (el < 150 || A.val != null) return; A.val = Math.round(el); buzz(30);
  } else if (act === 'th' && A.kind === 'throw') {
    if (A.hold || A.tries >= THROW_N) return;
    const d = Math.abs(A.pos - .5) * 2, pts = d <= .07 ? 100 : Math.round(100 * Math.max(0, 1 - d * 1.15)), car = $('#thCarrot');
    A.tries++; A.k += pts; A.msg = t(pts >= 72 ? 'thHit' : pts >= 35 ? 'thNear' : 'thMiss') + ' +' + pts; A.hold = now + 1000;
    if (car) car.dataset.s = pts >= 72 ? 'in' : 'miss'; buzz(pts >= 72 ? [30, 40, 60] : 40);
  }
}
function phHop(e) {
  const b = e.target.closest('[data-hop]'); if (!b || PH.view !== 'dash' || PH.pz) return;
  e.preventDefault();
  const goal = (PH.G && PH.G.mg && PH.G.mg.goal) || DASH_GOAL;
  if (Date.now() < PH.goAt || PH.tap >= goal) return;
  PH.tap++; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  if (PH.tap % 10 === 0) buzz(15);
  if (PH.tap >= goal) buzz([60, 40, 120]);
  dashPhone();
}
function phClick(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, i = +b.dataset.i, G = PH.G, n = G ? G.n : 0;
  stayAwake();
  if (act === 'pause' || act === 'resume') { if (PH.act && PH.act.k !== 'pz') PH.actPrev = PH.act; buzz(20);
    return phSend({ k: 'pz', v: act === 'pause' ? 1 : 0, id: Math.random().toString(36).slice(2, 9), t: Date.now() }); }
  if (PH.pz) return;
  if (act === 'tv') return setMode('tv');
  if (act === 'code') { const c = ($('#codeIn').value || '').toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) return;
    PH.code = c; try { location.hash = 'join-' + c; } catch {} phNet(); PH.view = ''; return phSync(); }
  if (act === 'recode') { if (net) { net.leave(); net = null; } PH.code = ''; PH.joined = false; try { location.hash = 'play'; } catch {} PH.view = ''; return phSync(); }
  if (act === 'bun') { PH.b = i; return phLive(); }
  if (act === 'join') { const nm = cleanName($('#nm').value); if (!nm || PH.b == null) return;
    PH.nm = nm; PH.joined = true; store.set('hopquiz.nm', nm); store.set('hopquiz.b', String(PH.b)); store.set('hopquiz.in', inKey() + '|' + Date.now()); phSend(); PH.view = ''; buzz(30); return phSync(); }
  if (act === 'rename') { PH.joined = false; store.set('hopquiz.in', ''); phSend(); PH.view = ''; return phSync(); }
  if (act === 'start') return phSend({ n, k: 'start' });
  if (act === 'again') return phSend({ n, k: 'again' });
  if (act === 'vote' && PH.sel == null) { PH.sel = i; phSend({ n, k: 'vote', c: i }); buzz(20); return phRender(); }
  if (act === 'pow') { PH.pk = i; PH.stage = 1; return phRender(); }
  if (act === 'back') { PH.stage = 0; return phRender(); }
  if (act === 'skip') { PH.stage = 2; phSend({ n, k: 'pow', c: -1 }); return phRender(); }
  if (act === 'tgt') { PH.stage = 2; phSend({ n, k: 'pow', c: PH.pk, t: b.dataset.id }); buzz(20); return phRender(); }
  if (act === 'mush') { e.stopPropagation(); const S = PH.sab; if (!S || !S.m) return; S.m[i]--; buzz(8); if (S.m[i] <= 0) { b.remove(); guard(700); setLead(); } else { b.style.cssText = mushStyle(S.m[i]); kick(b); } return; }
  if (act === 'ice') { const S = PH.sab; if (!S) return; if (S.f <= 0) return; S.f--; buzz(10); if (S.f <= 0) { b.classList.add('crack'); guard(900); setTimeout(() => { b.remove(); setLead(); }, 260); } else { $('#iceN').textContent = S.f; b.style.setProperty('--ice', (S.f / 10).toFixed(2)); kick(b); } return; }
  if (act === 'ans' && PH.sel == null) { if (Date.now() < PH.guard) return;
    if (PH.sab && PH.sab.d && !PH.sab.d.ok) return;   /* in the dark, the first tap only moves the torch */
    PH.sel = i; phSend({ n, k: 'ans', c: i }); buzz(25); return phRender(); }
  if (act === 'sortpick' && PH.sel == null) { const at = PH.pick.indexOf(i); if (at >= 0) PH.pick.splice(at, 1); else if (PH.pick.length < 4) PH.pick.push(i); return phRender(); }
  if (act === 'sortlock' && PH.sel == null && PH.pick.length === 4) { PH.sel = 1; phSend({ n, k: 'sort', c: PH.pick.slice() }); buzz(25); return phRender(); }
  if (act === 'matchpick' && PH.sel == null && !PH.pick.includes(i)) { PH.pick.push(i);
    if (PH.pick.length === 4) { PH.sel = 1; phSend({ n, k: 'match', c: PH.pick.slice() }); buzz(25); } return phRender(); }
  if (act === 'matchreset' && PH.sel == null) { PH.pick = []; return phRender(); }
  if (act === 'toppick' && PH.sel == null) { const at = PH.pick.indexOf(i); if (at >= 0) PH.pick.splice(at, 1); else if (PH.pick.length < 5) PH.pick.push(i); else return; buzz(8); return phRender(); }
  if (act === 'toplock' && PH.sel == null && PH.pick.length === 5) { PH.sel = 1; phSend({ n, k: 'top', c: PH.pick.slice().sort((a, b) => a - b) }); buzz(25); return phRender(); }
  if (act === 'tfpick' && PH.sel == null) { if (Date.now() < PH.guard) return; PH.pick.push(i ? 1 : 0); PH.guard = Date.now() + 250;
    if (PH.pick.length >= 6) { PH.sel = 1; phSend({ n, k: 'tf', c: PH.pick.slice(0, 6) }); buzz(25); } return phRender(); }
  if (act === 'gstep' && PH.sel == null && G && G.mg) { const m = G.mg; PH.gv = clamp(PH.gv + i * m.step, m.lo, m.hi); $('#gz').value = PH.gv; $('#gVal').textContent = fmtG(PH.gv, m.u); return; }
  if (act === 'glock' && PH.sel == null) { PH.sel = 1; phSend({ n, k: 'guess', c: PH.gv }); buzz(25); return phRender(); }
}
function phBoot() {
  PH.id = store.get('hopquiz.pid') || ('p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36));
  store.set('hopquiz.pid', PH.id);
  if (!PH.nm) PH.nm = cleanName(store.get('hopquiz.nm') || '');
  if (PH.b == null) PH.b = bunnyIdx(+(store.get('hopquiz.b') ?? NaN));
  const m = /^#join-([A-Za-z]{4})$/.exec(location.hash); if (m) PH.code = m[1].toUpperCase();
  /* Back in after an accidental reload: same room, same bunny. */
  const was = (store.get('hopquiz.in') || '').split('|');
  if (!PH.joined && PH.nm && PH.b != null && was[0] && was[0] === inKey() && Date.now() - (+was[1] || 0) < 3 * 3600e3) PH.joined = true;
  applyStatic();
  $('#ph').hidden = false; $('#ph').addEventListener('click', phClick); $('#ph').addEventListener('pointerdown', phHop); $('#ph').addEventListener('pointerdown', phArc);
  $('#ph').addEventListener('pointerdown', phLight); $('#ph').addEventListener('pointermove', phLight);
  $('#ph').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'codeIn') { e.preventDefault(); const b = document.querySelector('[data-act=code]'); if (b) b.click(); } });
  phNet(); phSync(); PH.iv = setInterval(phSync, 150);
}

/* ================= Shared start-up ================= */
function setMode(m) {
  if (mode === m) return;
  if (mode === 'phone') {
    clearInterval(PH.iv); clearInterval(PH.nib); clearInterval(PH.shf); $('#ph').hidden = true;
    if (net) { net.leave(); net = null; }
    try { location.hash = ''; } catch {}
  }
  mode = m; $('#chooser').hidden = true; stayAwake();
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
}
function start(saved) {
  saved = saved || {};
  if (typeof saved.nm === 'string') { PH.nm = cleanName(saved.nm); PH.b = bunnyIdx(saved.b); PH.joined = !!saved.joined && !!PH.nm && PH.b != null; }
  guardPage(); applyStatic();
  $('#chooser').addEventListener('click', e => {
    const lg = e.target.closest('[data-lang]'); if (lg) { LG = lg.dataset.lang === 'pl' ? 'pl' : 'en'; store.set('hopquiz.lg', LG); return applyStatic(); }
    const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  const guess = matchMedia('(max-width:760px)').matches ? 'phone' : 'tv';
  $(guess === 'phone' ? '#pickPhone' : '#pickTv').classList.add('suggest');
  let resume = false; try { const s = JSON.parse(sessionStorage.getItem('hopquiz.tv') || 'null'); resume = !!(s && s.G && !['lobby', 'end'].includes(s.G.ph) && Date.now() - s.at < 15 * 60e3); } catch {}
  const want = saved.mode || (location.hash === '#play' || /^#join-/.test(location.hash) ? 'phone' : resume ? 'tv' : null);
  if (want) setMode(want);
  connect();
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ mode, nm: PH.nm, b: PH.b, joined: PH.joined }));
}
const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
