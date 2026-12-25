// Game: rules, actors, scenes, rendering.
(() => {
const C = CONTENT, { K, CH, ST, rng, canvas } = WU, { SP, TAU } = Art, cv = document.getElementById('c'), ctx = cv.getContext('2d');
const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const touch = matchMedia('(pointer:coarse)').matches;
const G = window.G = { mode: 'title', t: 0, clock: .1, cam: { x: 0, y: 0 }, keys: {}, mouse: { x: 0, y: 0, last: -9 }, stick: null, shake: 0, stop: 0, parts: [], nums: [], rings: [], scenes: {}, touch };

// ---------- scenes
function makePark() {
  const d = SALA, w = new World(d, { name: 'park' }), R = rng(77), pl = d.places;
  w.computeReach(...pl.start);
  const base = k => k.split('_')[0], isShop = k => C.shops[base(k)] || C.banks[k], lots = []; w.spots = {}; for (const k in pl) if (!isShop(k) && k !== 'beso' && k !== 'bim') { const s = w.spots[k] = w.nearest(...pl[k], k === 'bus' ? 60 : 24); lots.push([s[0], s[1], 130]); }
  const shopLots = []; for (const k of new Set([...C.plots, ...Object.keys(pl)])) if (pl[k] && isShop(k)) { w.spots[k] = w.lot(...pl[k], lots); lots.push(w.spots[k]); shopLots.push(w.spots[k]); }
  const near = (x, y, r) => Object.values(w.spots).some(s => Math.hypot(s[0] - x, s[1] - y) < r) || shopLots.some(s => Math.abs(s[0] - x) < 155 && y > s[1] - 120 && y < s[1] + 190); // keep trees from covering shop fronts
  const taken = []; const ok = (x, y, r) => { if (x < 60 || y < 60 || x > w.w - 60 || y > w.h - 60 || near(x, y, 90) || Math.hypot(x - d.flower[0], y - d.flower[1]) < 230) return false; for (const t of taken) if ((t[0] - x) ** 2 + (t[1] - y) ** 2 < r * r) return false; return true; };
  const clearOf = (x, y, r, bad) => { for (let a = -r; a <= r; a += 8) for (let b = -r; b <= r; b += 8) if (bad.includes(w.kind(x + a, y + b))) return false; return true; };
  const over = (B, X, y) => X >= B.x0 && X < B.x1 && B.strips.some(s => X >= s.x && X < s.x + s.w && s.y > y && s.y0 < y - 30);
  const cut = (x, y) => w.blds.some(B => B.x1 > x - 60 && B.x0 < x + 60 && B.y1 > y && B.y0 - B.top < y && !over(B, x, y) && [-50, -25, 25, 50].some(o => over(B, x + o, y))); // a wall would slice the crown
  const tree = (x, y, f, v) => { taken.push([x, y]); const sc = .85 + R() * .35; if (!cut(x, y)) w.addProp({ k: 'tree', x, y, r: 7, sh: 40, s: SP[f](v), tall: 1, sc }); };
  w.addProp = p => Math.abs(p.x - pl.beso[0]) < 210 && p.y > pl.beso[1] - 60 && p.y < pl.beso[1] + 200 || Math.abs(p.x - pl.bim[0]) < 105 && p.y > pl.bim[1] - 30 && p.y < pl.bim[1] + 190 ? p : World.prototype.addProp.call(w, p); // nothing grows on Beso's square or in front of Bim, and the rest of the map stays as it was
  for (const f of d.funnels) { const p = w.nearest(f[0], f[1], 16); taken.push(p); w.addProp({ k: 'tree', x: p[0], y: p[1], r: 9, sh: 46, s: SP.funnel(0), tall: 1, sc: .9 + R() * .35 }); w.lights.push([p[0], p[1] - 60, 150]); }
  // street trees, lamps, parked bikes and abandoned cars along the roads
  for (const r of d.roads) { if (r.br) continue; let acc = R() * 100; for (let i = 0; i + 1 < r.p.length; i++) { const [ax, ay] = r.p[i], [bx, by] = r.p[i + 1], L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L; for (; acc < L; acc += 74) for (const s of [-1, 1]) {
    const o = r.w / 2 + 18, x = ax + ux * acc - uy * o * s, y = ay + uy * acc + ux * o * s, q = R();
    if (q < .5) { if (ok(x, y, 100) && clearOf(x, y, 8, [K.ROAD, K.WATER, K.BLD, K.PITCH])) tree(x, y, R() < .55 ? 'tier' : 'tree', R() * 4 | 0); }
    else if (q < .62) { if (ok(x, y, 60) && clearOf(x, y, 8, [K.ROAD, K.WATER, K.BLD])) { taken.push([x, y]); w.addProp({ k: 'lamp', x, y, r: 5, sh: 7, s: SP.lamp() }); w.lights.push([x, y - 70, 190]); } }
    else if (q < .76) { if (ok(x, y, 44) && clearOf(x, y, 16, [K.ROAD, K.WATER, K.BLD])) { taken.push([x, y]); w.addProp({ k: 'bike', x, y, r: 15, sh: 20, s: SP.bike(R() * 4 | 0) }); } }
    else if (q < .8 && r.w > 70) { const cx = ax + ux * acc - uy * r.w * .25 * s, cy = ay + uy * acc + ux * r.w * .25 * s; if (ok(cx, cy, 200)) { taken.push([cx, cy]); let a = Math.atan2(uy, ux) + (R() - .5) * .5; w.solid(cx, cy + 10, 46, 30); w.addProp({ k: 'car', x: cx, y: cy + 14, s: Art.car(Math.round(a * 5) / 5, pick(['#d9dde0', '#33363f', '#a5332f', '#3d6d9c', '#e2d2ae'])) }); } } } acc -= L; } }
  // park planting
  for (let i = 0; i < w.w * w.h / 6800; i++) {
    const x = R() * w.w, y = R() * w.h; if (w.kind(x, y) !== K.GRASS) continue; const inP = d.parks.some(p => WU.inPoly(x, y, p)), wood = !inP && d.forest.some(p => WU.inPoly(x, y, p)); if (!inP && !wood && R() < .75) continue;
    let nw = false; for (let a = 0; a < 6.3; a += .8) if (w.kind(x + Math.cos(a) * 90, y + Math.sin(a) * 90) === K.WATER) nw = true;
    const q = R(); if (!clearOf(x, y, 12, [K.ROAD, K.PATH, K.WATER, K.BLD, K.PITCH])) continue;
    if (q < .62) { if (ok(x, y, wood ? 84 : 118)) nw && R() < .75 ? tree(x, y, 'palm', R() * 2 | 0) : tree(x, y, 'tree', R() * 4 | 0); }
    else if (q < .9) { if (ok(x, y, 46)) { taken.push([x, y]); w.addProp({ k: 'bush', x, y, sh: 18, s: SP.bush(R() * 3 | 0) }); } }
    else if (inP && ok(x, y, 170)) { taken.push([x, y]); const l = R() < .6; w.addProp({ k: 'x', x, y, r: l ? 5 : 16, sh: l ? 7 : 20, s: l ? SP.lamp() : SP.bench() }); if (l) w.lights.push([x, y - 70, 200]); }
  }
  // unfinished street: cones
  for (const b of w.blds) if (b.k === 'shell') for (let i = 0; i < 2; i++) { const p = w.nearest(b.x0 + R() * (b.x1 - b.x0), b.y1 + 10, 10); w.addProp({ k: 'cone', x: p[0], y: p[1], r: 6, s: SP.cone() }); }
  w.pois = [];
  for (const k in pl) if (isShop(k)) store(w, base(k), ...w.spots[k], w.spots[k].a);
  const b = w.spots.bus; w.addProp({ k: 'bus', x: b[0], y: b[1] - 34, s: SP.bus() }); w.fill([[b[0] - 124, b[1] - 60], [b[0] + 124, b[1] - 60], [b[0] + 124, b[1] - 30], [b[0] - 124, b[1] - 30]], K.BLD); w.lights.push([b[0], b[1], 330]);
  w.bus = { x: b[0], y: b[1] + 22 }; const m = w.spots.mall; w.pois.push({ t: 'door', x: m[0], y: m[1], n: 'Enter Thiso Mall', to: 'mall' }); w.lights.push([m[0], m[1], 260]);
  const hm = w.spots.home; w.home = { x: hm[0], y: hm[1] }; w.pois.push({ t: 'home', x: hm[0], y: hm[1], n: 'Rest at Sarica B2', up: 205 });
  // forecourt: scooters by the kerb, flags and planters beside the lobby
  for (const [x, y, v] of [[6440, 7132, 0], [6418, 7098, 2], [6396, 7064, 1]]) w.addProp({ k: 'bike', x, y: y + d.n, r: 12, sh: 20, s: SP.bike(v) });
  for (const [x, y] of [[6374, 7024], [6330, 6950]]) w.addProp({ k: 'x', x, y: y + d.n, r: 4, sh: 6, s: SP.flag() }); w.lights.push([hm[0], hm[1] - 30, 300]); w.safe = [w.bus, w.home];
  // rescued kids walk this way: up to the door, then inside
  w.home.way = [[6497, 7252 + d.n], [6516, 7219 + d.n]]; w.home.at = 'inside Sarica B2'; w.bus.way = [[b[0] + 99, b[1] - 8], [b[0] + 99, b[1] - 30]]; w.bus.at = 'on the rescue bus';
  w.flower = { x: d.flower[0], y: d.flower[1] }; w.lights.push([w.flower.x, w.flower.y - 40, 420, 1]);
  w.addProp({ k: 'fount', x: pl.fountain[0], y: pl.fountain[1] });
  // Beso, the giant robot in front of Thiso Mall
  { const p = w.nearest(...pl.bim, 34); w.bim = { x: p[0], y: p[1], home: { x: p[0], y: p[1] }, st: 'lie', t: 0, cd: 0, ph: 0, face: 1, wag: 0, bark: 0, trail: [] }; }
  delete w.addProp; d.plazas.forEach(p => w.fill(p, K.PATH)); const [ex, ey] = pl.beso; w.addProp({ k: 'beso', x: ex, y: ey, sh: 66 }); w.solid(ex, ey - 8, 62, 22); w.addProp({ k: 'x', x: ex - 118, y: ey + 62, s: SP.beso() }); w.solid(ex - 118, ey + 56, 66, 10); w.lights.push([ex, ey - 130, 330]);
  w.start = [hm[0] + 10, hm[1] + 34];
  finish(w); return w;
}
function store(w, k, x, y, a) { // a shop or bank in its own building
  const b = C.banks[k], s = b ? { ...b, k: 'bank' } : C.shops[k], h = Stores.high(s.k), { q, p } = Stores.plan(x, y, a); w.blds.push(w.addBuilding({ k: 'store', id: k, S: s, h, s: '', p, x, y, a }));
  for (const [u, o, sp] of Stores.out(s)) { const t = q(u * .9, -o); w.addProp({ k: 'item', x: t[0], y: t[1], s: sp }); }
  const d = q(0, -14); w.pois.push({ t: b ? 'bank' : 'shop', id: k, x: d[0], y: d[1], n: s.n, up: h + 54 + Math.abs(Math.sin(a)) * Stores.HW }); w.lights.push([x, y - 26, 270]);
}
function shop(w, k, x, y) { const s = C.shops[k]; w.addProp({ k: 'cart', x, y, s: Stores.desk(s.n, s.c, s.i) }); w.solid(x, y - 6, 46, 16); w.pois.push({ t: 'shop', id: k, x, y, n: s.n }); w.lights.push([x, y - 40, 210]); }
function makeMall() {
  const r = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], B = [], add = (k, x, y, w, h, vh, t, c) => B.push({ k, h: vh, p: r(x, y, w, h), t, c });
  const W = 2400, H = 1500;
  add('wall', 0, 0, W, 60, 60); add('wall', 0, 60, 30, H, 60); add('wall', W - 30, 60, 30, H, 60); add('wall', 30, H - 30, 1090, 30, 34); add('wall', 1280, H - 30, 1090, 30, 34);
  const F = [['MART', '#d9a02b', 60, 760], ['KITCHEN & CO.', '#3a7f86', 860, 330], ['LINEN & CO.', '#a88b5c', 1230, 330], ['GARDEN DEPOT', '#557a35', 1600, 330], ['TOY PLANET', '#c8558d', 1970, 370]], y = 520;
  for (const [t, c, x, w] of F) { const door = 130, a = (w - door) / 2; add('front', x, y, a, 22, 84, t, c); add('front', x + a + door, y, a, 22, 84, t, c); add('wall', x + w, 60, 40, y - 38, 64); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) add('shelf', 130 + i * 170, 190 + j * 150, 120, 26, 44);
  for (const [x, w] of [[900, 110], [1290, 90], [1650, 110], [2030, 100], [2190, 100]]) add('shelf', x, 200, w, 26, 44);
  add('counter', 1500, 1020, 520, 40, 34); add('counter', 1040, 900, 60, 60, 26); add('counter', 1300, 900, 60, 60, 26);
  const w = new World({ w: W, h: H, buildings: B, zones: [{ x: 60, y: 60, w: 760, h: 470, c: '#e6eadf', t: 40 }, { x: 860, y: 60, w: 330, h: 470, c: '#dbe8ea', t: 40 }, { x: 1230, y: 60, w: 330, h: 470, c: '#ecdfc8', t: 24 }, { x: 1600, y: 60, w: 330, h: 470, c: '#d9e4c9', t: 40 }, { x: 1970, y: 60, w: 370, h: 470, c: '#f3d9e6', t: 40 }, { x: 1420, y: 1000, w: 900, h: 420, c: '#e4c9a2', t: 30, s: 'FOOD COURT' }, { x: 90, y: 900, w: 780, h: 500, c: '#cfdfe2', t: 60, s: 'ATRIUM' }] }, { indoor: 1, name: 'mall' });
  w.pois = []; w.computeReach(1200, 1380);
  for (const [x, y] of [[1520, 1200], [1680, 1290], [1860, 1200], [2030, 1290], [2190, 1190], [1900, 1390], [1560, 1390]]) w.addProp({ k: 'tbl', x, y, r: 24, s: SP.table() });
  for (const [x, y] of [[80, 640], [840, 640], [1210, 640], [1580, 640], [1950, 640], [1070, 1400], [1330, 1400], [90, 880], [880, 880], [90, 1410], [880, 1410]]) w.addProp({ k: 'plant', x, y, r: 12, s: SP.plant() });
  for (const [x, y] of [[320, 1040], [640, 1040], [320, 1300], [640, 1300]]) w.addProp({ k: 'bench', x, y, r: 16, s: SP.bench() });
  shop(w, 'foodcourt', 1760, 1120); shop(w, 'kitchen', 1020, 330); shop(w, 'linenco', 1395, 330); shop(w, 'garden', 1765, 330);
  w.pois.push({ t: 'door', x: 1200, y: 1440, n: 'Back to the park', to: 'park' }); w.start = [1200, 1370]; w.spots = { kidMall: [2180, 340] };
  finish(w); return w;
}
function finish(w) { w.computeReach(...w.start); w.computeNav(); w.ents = []; w.picks = []; w.index(); w.flow = new Flow(); w.flowT = 0; w.guards = {}; }
const spotFor = k => G.scenes[k.mall ? 'mall' : 'park'].spots[k.id];

// ---------- player
const newHero = () => ({ x: 0, y: 0, vx: 0, vy: 0, face: 1, back: 0, ph: 0, mv: 0, hp: 100, en: 100, lvl: 1, xp: 0, coins: 20, mai: 0, weapons: ['stick'], w: 'stick', gear: {}, bank: 0, buffs: {}, swing: -1, combo: 0, side: 1, cd: 0, aim: 0, dash: 0, inv: 0, spin: 0, flash: 0, kills: 0, trail: [] });
Object.defineProperty(G, 'maxHp', { get: () => 100 + (G.hero.lvl - 1) * 8 + G.hero.mai * 15 });
const need = l => Math.round(50 * l ** 1.35), KEY = 'sala-save-1';
function save() { const h = G.hero; try { localStorage.setItem(KEY, JSON.stringify({ lvl: h.lvl, xp: h.xp, coins: h.coins, mai: h.mai, weapons: h.weapons, w: h.w, gear: h.gear, kills: h.kills, saved: G.kids.filter(k => k.st === 'safe' || k.st === 'in').map(k => k.id), maiGot: G.maiGot, won: G.won, clock: G.clock, bank: h.bank })); } catch (e) { console.warn('save failed', e); } }
G.hasSave = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
G.start = cont => {
  Snd.init(); const h = G.hero = newHero(); let s = null; if (cont) try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { console.warn(e); }
  G.maiGot = s?.maiGot || []; G.won = s?.won || false; G.clock = s?.clock ?? .1; G.boss = null; G.parts = []; G.nums = []; G.rings = [];
  if (s) for (const k of ['lvl', 'xp', 'coins', 'mai', 'weapons', 'w', 'gear', 'kills', 'bank']) if (s[k] !== undefined) h[k] = s[k];
  h.hp = G.maxHp;
  for (const k in G.scenes) { const w = G.scenes[k]; w.ents = []; w.picks = []; w.guards = {}; }
  G.kids = C.kids.map((k, i) => { const p = spotFor(k); return { ...k, i, x: p[0], y: p[1], sc: k.mall ? 'mall' : 'park', st: s?.saved?.includes(k.id) ? 'safe' : 'lost', ph: 0, mv: 0, face: 1, t: i }; });
  setScene('park', G.scenes.park.start); flowers(); G.mode = 'play'; UI.show(null);
  UI.toast(cont ? 'Welcome back to Sarica' : 'Follow the yellow arrow to a lost kid', 5);
  if (!cont) { spawn('walker', h.x + 300, h.y + 130); spawn('walker', h.x + 60, h.y + 330); save(); } checkBoss();
};
function setScene(k, p) { G.sc = k; G.w = G.scenes[k]; G.hero.x = p[0]; G.hero.y = p[1]; G.hero.trail = []; for (const q of G.kids) if (q.st === 'follow') { q.sc = k; q.x = p[0]; q.y = p[1]; } G.w.flowT = 0; G.cam.x = p[0]; G.cam.y = p[1]; }
function flowers() { // hidden blooms: grass spots away from roads
  const w = G.scenes.park, R = rng(4242), P = SALA.parks, cand = []; for (let i = 0; i < 4000 && cand.length < 60; i++) { const x = R() * w.w, y = R() * w.h; if (w.kind(x, y) === K.GRASS && w.reachable(x, y) && (P.some(p => WU.inPoly(x, y, p)) || R() < .05) && cand.every(c => Math.hypot(c[0] - x, c[1] - y) > 260)) cand.push([x, y]); }
  w.fspots = cand; cand.slice(0, 5).forEach((p, i) => { if (!G.maiGot.includes(i)) w.picks.push({ t: 'fl', k: 'mai', i, x: p[0], y: p[1] }); }); cand.slice(5, 28).forEach(p => w.picks.push({ t: 'fl', k: rf(), x: p[0], y: p[1] }));
}
const rf = () => pick(['sala', 'sala', 'sala', 'sen', 'sen', 'giay', 'giay', 'su', 'su']);

function spawn(k, x, y, sc = G.sc) { const e = C.enemies[k], w = G.scenes[sc]; if (!w.free(x, y, 10)) [x, y] = w.nearest(x, y, 14); const lv = 1 + (G.hero.lvl - 1) * .09, hp = Math.round(e.hp * (e.boss ? 1 : lv)); const z = { z: 1, k, d: e, x, y, hp, max: hp, face: 1, ph: rand(0, 6), mv: 0, st: 'idle', t: rand(0, 2), wx: 0, wy: 0, kx: 0, ky: 0, flash: 0, look: k === 'jogger' ? pick(Art.RUN) : Art.LOOK[k], sp: e.sp * rand(.88, 1.12), cd: 0 }; w.ents.push(z); return z; }
const roll = () => { const l = G.hero.lvl, p = Object.entries(C.enemies).filter(([k, e]) => e.w && !(k === 'guard' && l < 3)); let r = Math.random() * p.reduce((s, q) => s + q[1].w, 0); for (const [k, e] of p) if ((r -= e.w) < 0) return k; return 'walker'; };

// ---------- actions
G.attack = () => {
  const h = G.hero, w = C.weapons[h.w]; if (h.cd > 0 || h.dash > 0 || h.spin > 0) { h.buf = .14; return; }
  h.combo = h.ct > 0 ? (h.combo + 1) % 3 : 0;
  if (h.combo === 2 && h.en >= spinCost() && G.w.ents.filter(z => z.hp > 0 && dist(z, h) < w.range + 45).length > 1) { h.cd = .55; h.ct = 0; h.swing = -1; G.spin(); return; } h.side = h.combo % 2 ? -1 : 1; h.swing = 0; h.cd = w.rate * (h.combo === 2 ? 1.35 : 1); h.sw = w.rate * .85; h.ct = h.cd + .35; h.hitSet = new Set(); h.buf = 0;
  if (G.t - G.mouse.last < 2.5 && !touch) h.aim = Math.atan2(G.mouse.y / G.zoom + G.cam.y - G.vh / 2 - h.y + 24, G.mouse.x / G.zoom + G.cam.x - G.vw / 2 - h.x);
  else { let best = null, bd = w.range + 90; for (const z of G.w.ents) if (z.hp > 0) { const q = dist(z, h) + Math.abs(angd(Math.atan2(z.y - h.y, z.x - h.x), h.dir || 0)) * 28; if (q < bd) { bd = q; best = z; } } h.aim = best ? Math.atan2(best.y - h.y, best.x - h.x) : h.dir || 0; }
  h.face = Math.cos(h.aim) < 0 ? -1 : 1; h.back = Math.sin(h.aim) < -.75 ? 1 : 0; h.kx = Math.cos(h.aim) * 150; h.ky = Math.sin(h.aim) * 150; Snd.play('swing');
};
G.dash = () => { const h = G.hero; if (!C.dash || h.dash > 0 || h.en < 14 || h.dcd > 0) return; h.en -= 14; h.dash = .19; h.dcd = .38; h.inv = Math.max(h.inv, .3); h.swing = -1; h.da = h.mx || h.my ? Math.atan2(h.my, h.mx) : h.face > 0 ? 0 : Math.PI; Snd.play('dash'); puff(h.x, h.y, 8, '#e9dfc8'); };
const spinCost = () => G.hero.gear.charm ? 28 : 42;
G.spin = () => { const h = G.hero, c = spinCost(); if (h.spin > 0) return; if (h.en < c) { Snd.play('no'); UI.toast('Not enough energy. Grab a coffee.', 1.6); return; } h.en -= c; h.spin = .5; h.inv = Math.max(h.inv, .5); h.spinHit = 0; Snd.play('spin'); };
// The one action button: shop, enter or rest when it is calm and something is near, otherwise hit.
const busy = () => G.w.ents.some(z => z.hp > 0 && z.st !== 'idle' && dist(z, G.hero) < 150);
G.verb = () => G.near && !busy() ? { shop: 'Shop', bank: 'Bank', door: G.near.to === 'park' ? 'Exit' : 'Enter', home: 'Rest' }[G.near.t] : 'Hit';
G.action = () => { if (G.mode !== 'play') return; if (G.verb() !== 'Hit') { G.held = 0; G.interact(); } else { G.held = 1; G.attack(); } };
G.menu = () => { if (G.mode === 'play') { G.mode = 'pause'; UI.show('pause'); } };
const power = () => (1 + (G.hero.lvl - 1) * .08) * (G.hero.gear.gloves ? 1.2 : 1) * (G.hero.buffs.power ? 2 : 1) * (G.hero.buffs.rage ? 1.3 : 1);
function hit(z, dmg, a, kb) {
  const crit = Math.random() < .12; dmg = Math.round(dmg * power() * rand(.9, 1.1) * (crit ? 1.8 : 1)); z.hp -= dmg; z.flash = .12; const m = z.d.boss ? .06 : z.d.heavy ? .4 : 1; z.kx = Math.cos(a) * kb * m; z.ky = Math.sin(a) * kb * m; if (!z.d.heavy) { z.st = 'stun'; z.t = .22; } else if (z.st === 'idle') z.st = 'chase';
  G.stop = Math.max(G.stop, crit ? .07 : .035); G.shake = Math.max(G.shake, crit ? 7 : 3.5); num(z.x, z.y - 60 * z.d.s, dmg, crit ? '#ffd23f' : '#fff', crit ? 1.5 : 1); goo(z.x, z.y - 26, a, crit ? 12 : 7); Snd.play('hit');
  if (z.hp <= 0) kill(z, a);
}
function kill(z, a) {
  const h = G.hero; z.st = 'dead'; z.t = 0; h.kills++; Snd.play('kill'); goo(z.x, z.y - 20, a, 14); for (let i = z.d.coin; i > 0;) { const v = Math.min(i, i > 20 ? 20 : i > 4 ? 3 : 1); i -= v; const q = rand(0, TAU); G.w.picks.push({ t: 'coin', v, x: z.x, y: z.y, vx: Math.cos(q) * rand(40, 130), vy: Math.sin(q) * rand(40, 130), z: 20, vz: 130, life: 25 }); }
  if (Math.random() < .07 && !z.d.boss) G.w.picks.push({ t: 'fl', k: rf(), x: z.x, y: z.y, life: 20 });
  h.xp += z.d.xp; while (h.xp >= need(h.lvl)) { h.xp -= need(h.lvl); h.lvl++; h.hp = G.maxHp; h.en = 100; Snd.play('level'); UI.toast(`Level ${h.lvl}: stronger, tougher, just as bald`, 2.6); G.rings.push({ x: h.x, y: h.y, r: 10, v: 420, max: 170, c: '#ffe27a' }); }
  if (z.d.boss) { G.won = true; G.boss = null; G.shake = 20; save(); setTimeout(() => { if (G.mode === 'play') { G.mode = 'win'; UI.show('win'); Snd.play('rescue'); } }, 1800); }
}
function hurt(d, a) { const h = G.hero; if (h.inv > 0 || h.hp <= 0) return; if (h.buffs.shield) { h.inv = .4; num(h.x, h.y - 66, 'blocked', '#9fe8ff', .9); return; } d = Math.round(d * (h.gear.linen ? .75 : 1) * (h.gear.helmet ? .85 : 1)); h.hp -= d; h.inv = .65; h.flash = .16; h.kx = Math.cos(a) * 260; h.ky = Math.sin(a) * 260; G.shake = 9; num(h.x, h.y - 66, '-' + d, '#ff6b6b', 1.2); Snd.play('hurt'); if (h.hp <= 0) { h.hp = 0; h.fall = .01; G.mode = 'dead'; h.lost = Math.floor(h.coins * .25); h.coins -= h.lost; UI.show('dead'); } }
G.revive = () => { const h = G.hero; h.hp = G.maxHp; h.en = 100; h.fall = 0; h.inv = 2.5; h.buffs = {}; h.swing = -1; h.spin = 0; h.dash = 0; for (const k in G.scenes) G.scenes[k].ents = G.scenes[k].ents.filter(z => z.d.boss); if (G.boss) { G.boss.hp = Math.min(G.boss.max, G.boss.hp + 300); } setScene('park', G.scenes.park.start); G.mode = 'play'; UI.show(null); };
const num = (x, y, t, c, s) => G.nums.push({ x: x + rand(-8, 8), y, t, c, s, l: .8 });
const goo = (x, y, a, n) => { for (let i = 0; i < n; i++) { const q = a + rand(-.8, .8), v = rand(60, 260); G.parts.push({ x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .7 - 40, g: 420, l: rand(.25, .55), r: rand(2, 5), c: pick(['#7fbf3f', '#a4d65e', '#4f8f34']) }); } };
const puff = (x, y, n, c) => { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: rand(-60, 60), vy: rand(-40, 10), g: -20, l: rand(.25, .5), r: rand(3, 7), c }); };
G.eat = f => { const h = G.hero; h.hp = Math.min(G.maxHp, h.hp + (f.hp || 0)); h.en = Math.min(100, h.en + (f.en || 0)); if (f.buff) h.buffs[f.buff[0]] = f.buff[1]; Snd.play('buy'); };
G.save = save;

// ---------- interaction
G.near = null;
function findNear() {
  const h = G.hero; let b = null, bd = 78; for (const p of G.w.pois) { const d = dist(p, h); if (d < bd) { bd = d; b = p; } }
  G.near = b;
  for (const k of G.kids) if (k.st === 'lost' && k.sc === G.sc && dist(k, h) < 70) { if (!G.w.ents.some(z => z.hp > 0 && dist(z, k) < 170)) { k.st = 'follow'; Snd.play('kid'); UI.toast(`${k.n} is following you. Follow the green arrow!`, 3); } else if (!(k.warn > G.t)) { k.warn = G.t + 6; UI.toast('Clear the zombies around the kid first', 2); } }
}
G.interact = () => {
  const n = G.near; if (!n || G.mode !== 'play') return;
  if (n.t === 'home') { G.hero.hp = G.maxHp; G.hero.en = 100; save(); Snd.play('level'); UI.fade(); UI.toast('Rested. Health and energy are full, and the game is saved.', 3); }
  else if (n.t === 'shop') { G.mode = 'shop'; UI.shop(n.id); } else if (n.t === 'bank') { G.mode = 'pause'; UI.show('bank'); } else if (n.t === 'door') { const p = n.to === 'park' ? [G.scenes.park.spots.mall[0], G.scenes.park.spots.mall[1] + 6] : G.scenes.mall.start; setScene(n.to, p); UI.fade(); UI.toast(n.to === 'mall' ? 'Thiso Mall' : 'Sala Park', 2); }
};
// A kid at a safe spot walks to the door and goes in. Only then are they safe.
function goIn(k, dt) {
  const s = k.to, p = s.way[k.leg], dx = p[0] - k.x, dy = p[1] - k.y, d = Math.hypot(dx, dy), v = 95 * dt; k.mv = 1; k.ph += dt * 11; if (Math.abs(dx) > 2) k.face = dx < 0 ? -1 : 1; k.back = k.leg ? 1 : 0;
  if (k.leg) k.fade = clamp(d / 14, 0, 1);
  if (d > v) { k.x += dx / d * v; k.y += dy / d * v; return; }
  if (++k.leg < s.way.length) return;
  k.st = 'safe'; const h = G.hero; h.coins += 25; h.xp += 30; h.hp = Math.min(G.maxHp, h.hp + 30); Snd.play('rescue'); const n = G.kids.filter(q => q.st === 'safe').length; UI.toast(`${k.n} is safe ${s.at}! ${n} of 6 (+25k)`, 3.2); G.rings.push({ x: s.way[0][0], y: s.way[0][1], r: 8, v: 260, max: 130, c: '#8ef0a8' }); save(); checkBoss();
}
function checkBoss() { if (G.won || G.boss || G.kids.some(k => k.st !== 'safe')) return; const f = G.scenes.park.flower, p = G.scenes.park.nearest(f.x, f.y + 20, 24); G.boss = spawn('boss', p[0], p[1], 'park'); G.boss.cd = 2; UI.toast('All kids are safe. Now someone is singing under the giant flower…', 6); Snd.play('boss'); }

// ---------- update
function update(dt) {
  G.t += dt; const h = G.hero, w = G.w; if (G.stop > 0) { G.stop -= dt; return; }
  G.clock = (G.clock + dt / 480) % 1; for (const b in h.buffs) if ((h.buffs[b] -= dt) <= 0) delete h.buffs[b];
  if (h.buffs.regen) h.hp = Math.min(G.maxHp, h.hp + 3 * dt); h.en = Math.min(100, h.en + (h.buffs.focus ? 12 : 5) * dt);
  for (const k of ['cd', 'ct', 'inv', 'dcd', 'flash', 'buf']) if (h[k] > 0) h[k] -= dt; if (h.buf > 0 && h.cd <= 0) G.attack();
  // move
  const k = G.keys; let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), my = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); if (G.stick) { mx = G.stick.x; my = G.stick.y; }
  const L = Math.hypot(mx, my); if (L > 1) { mx /= L; my /= L; } h.mx = mx; h.my = my;
  let sp = 215 * (h.gear.shoes ? 1.12 : 1) * (h.buffs.speed ? 1.25 : 1) * (h.swing >= 0 ? .5 : 1);
  if (h.dash > 0) { h.dash -= dt; w.move(h, Math.cos(h.da) * 720 * dt, Math.sin(h.da) * 720 * dt); if (Math.random() < .7) G.parts.push({ ghost: 1, x: h.x, y: h.y, face: h.face, back: h.back, l: .22, vx: 0, vy: 0, g: 0 }); }
  else if (L > .05) { w.move(h, mx * sp * dt, my * sp * dt * .92); h.dir = Math.atan2(my, mx); h.ph += dt * 13 * Math.min(1, L); if (h.swing < 0) { if (Math.abs(mx) > .15) h.face = mx < 0 ? -1 : 1; h.back = my < -.5 && Math.abs(mx) < .75 ? 1 : 0; } }
  h.mv += ((L > .05 ? 1 : 0) - h.mv) * Math.min(1, dt * 12); if (h.kx || h.ky) { w.move(h, h.kx * dt, h.ky * dt); h.kx *= Math.exp(-dt * 11); h.ky *= Math.exp(-dt * 11); if (Math.abs(h.kx) + Math.abs(h.ky) < 4) h.kx = h.ky = 0; }
  if (G.held && h.cd <= 0) G.attack();
  if (h.swing >= 0) { h.swing += dt / h.sw; const W = C.weapons[h.w], fin = h.combo === 2; if (h.swing > .15 && h.swing < .75) for (const z of w.ents) { if (z.hp <= 0 || h.hitSet.has(z)) continue; const d = dist(z, h), a = Math.atan2(z.y - h.y, z.x - h.x); if (d < W.range + 12 * z.d.s && (d < 26 || Math.abs(angd(a, h.aim)) < W.arc / 2 + .2)) { h.hitSet.add(z); hit(z, W.dmg * (fin ? 1.5 : 1), a, W.kb * (fin ? 1.6 : 1)); } } if (h.swing >= 1) h.swing = -1; }
  if (h.spin > 0) { h.spin -= dt; h.spinHit -= dt; if (h.spinHit <= 0) { h.spinHit = .16; const W = C.weapons[h.w]; for (const z of w.ents) if (z.hp > 0 && dist(z, h) < W.range + 45) hit(z, W.dmg * .95, Math.atan2(z.y - h.y, z.x - h.x), 330); } }
  if (h.mv > .3) { const l = h.trail[0]; if (!l || Math.hypot(l[0] - h.x, l[1] - h.y) > 12) { h.trail.unshift([h.x, h.y]); if (h.trail.length > 40) h.trail.pop(); } }
  w.flowT -= dt; if (w.flowT <= 0) { w.flowT = .3; w.flow.compute(w, h.x, h.y); }
  findNear(); director(dt); for (const z of w.ents) zombie(z, dt); w.ents = w.ents.filter(z => !(z.st === 'dead' && z.t > .75)); bim(dt); kids(dt); picks(dt); fx(dt);
  let near = 0; for (const z of w.ents) if (z.st !== 'idle' && z.hp > 0 && dist(z, h) < 500) near++; G.tension = G.boss && G.sc === 'park' && dist(G.boss, h) < 900 ? 2 : near / 5; Snd.music(G.tension);
}
function fx(dt) { for (const p of G.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } G.parts = G.parts.filter(p => p.l > 0); for (const n of G.nums) { n.l -= dt; n.y -= 46 * dt; } G.nums = G.nums.filter(n => n.l > 0); for (const r of G.rings) { r.r += r.v * dt; if (r.dmg && !r.hit && Math.abs(dist(r, G.hero) - r.r) < 20 && G.hero.inv <= 0) { r.hit = 1; hurt(r.dmg, Math.atan2(G.hero.y - r.y, G.hero.x - r.x)); } } G.rings = G.rings.filter(r => r.r < r.max); G.shake *= Math.exp(-dt * 9); if (!UI.set.shake) G.shake = 0; }
let dirT = 0;
function director(dt) {
  dirT -= dt; if (dirT > 0) return; dirT = .7; const h = G.hero, w = G.w, saved = G.kids.filter(k => k.st === 'safe').length, night = G.dark || 0;
  w.ents = w.ents.filter(z => z.d.boss || z.st === 'dead' || dist(z, h) < 1500 && !(z.lost > 3 && (Math.abs(z.x - h.x) > G.vw / 2 + 90 || Math.abs(z.y - h.y) > G.vh / 2 + 120))); // no way through: make room for one that can come
  for (const k of G.kids) if (k.st === 'lost' && k.sc === G.sc && !w.guards[k.id] && dist(k, h) < 760) { w.guards[k.id] = 1; const n = 4 + saved; for (let i = 0; i < n; i++) { const a = i / n * TAU; spawn(i === 0 && saved > 0 ? 'guard' : roll(), k.x + Math.cos(a) * 110, k.y + Math.sin(a) * 90); } }
  const alive = w.ents.filter(z => z.hp > 0).length, max = G.sc === 'mall' ? 12 : G.boss ? 7 : 9 + saved * 2 + Math.round(night * 8) + Math.min(6, h.lvl); if (alive >= max) return;
  for (let i = 0; i < 14; i++) { const a = rand(0, TAU), r = rand(620, 980), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (!w.reachable(x, y) || G.sc === 'park' && w.safe.some(s => Math.hypot(x - s.x, y - s.y) < 420)) continue; const m = Math.random() < .3 ? 3 : 1, k = roll(), pack = k === 'jogger' && Math.random() < .6; for (let j = 0; j < (pack ? 3 : m); j++) spawn(pack || !j ? k : roll(), x + j * 26, y + j * 10); break; } // runners like to come as a small club
}
function zombie(z, dt) {
  const h = G.hero, w = G.w, d = dist(z, h); if (z.flash > 0) z.flash -= dt; z.t -= dt; z.cd -= dt;
  if (z.kx || z.ky) { w.move(z, z.kx * dt, z.ky * dt); z.kx *= Math.exp(-dt * 8); z.ky *= Math.exp(-dt * 8); if (Math.abs(z.kx) + Math.abs(z.ky) < 5) z.kx = z.ky = 0; }
  if (z.st === 'dead') { z.t += dt * 2; z.mv = 0; return; }
  const slow = h.buffs.slow ? .4 : 1; z.wind = 0; let vx = 0, vy = 0, s = z.sp * slow; const a = Math.atan2(h.y - z.y, h.x - z.x);
  if (z.st === 'idle') { if (d < 430 || z.d.boss && d < 620) { z.st = 'chase'; if (Math.random() < .4) Snd.play('groan'); if (z.d.boss) { Snd.play('boss'); UI.toast('BOSS: Karaoke Uncle', 3); } } else { if (z.t <= 0) { z.t = rand(1, 3.5); const q = rand(0, TAU); z.wx = Math.random() < .5 ? 0 : Math.cos(q) * .4; z.wy = z.wx ? Math.sin(q) * .4 : 0; } vx = z.wx * s; vy = z.wy * s; } }
  else if (z.st === 'flee') { vx = Math.cos(z.fa) * z.sp * 1.7; vy = Math.sin(z.fa) * z.sp * 1.7; if (z.t <= 0) z.st = 'chase'; }
  else if (z.st === 'stun') { if (z.t <= 0) z.st = 'chase'; }
  else if (z.st === 'chase') {
    if (d > 1050 && !z.d.boss) z.st = 'idle'; let q = a; if (d > 60 && !(w.los(z.x, z.y, h.x, h.y) && w.flow.open(z.x, z.y, h.x, h.y))) { const f = w.flow.dir(z.x, z.y, z); if (f !== null) { q = f; z.lost = 0; } else z.lost = (z.lost || 0) + dt; } else z.way = null; vx = Math.cos(q) * s; vy = Math.sin(q) * s;
    for (const o of w.ents) if (o !== z && o.hp > 0) { const X = z.x - o.x, Y = z.y - o.y, D = X * X + Y * Y, m = 26 * Math.max(z.d.s, o.d.s); if (D < m * m && D > .01) { const q = Math.sqrt(D); vx += X / q * 60; vy += Y / q * 60; } }
    if (z.d.boss) { if (z.cd <= 0) boss(z, d, a); }
    else if (z.d.charge && z.cd <= 0 && d < 300 && d > 110 && w.los(z.x, z.y, h.x, h.y)) { z.st = 'aim'; z.t = .6; }
    if (z.st === 'chase' && d < z.d.r + 14 && z.cd <= 0) { z.st = 'wind'; z.t = z.d.heavy ? .55 : .36; }
  } else if (z.st === 'wind') { z.wind = 1 - Math.max(0, z.t) / (z.d.heavy ? .55 : .36); if (z.t <= 0) { z.st = 'chase'; z.cd = z.d.heavy ? 1.3 : .85; z.kx = Math.cos(a) * 170; z.ky = Math.sin(a) * 170; if (d < z.d.r + 30) hurt(z.d.dmg, a); } }
  else if (z.st === 'aim') { z.wind = 1; z.ra = a; if (z.t <= 0) { z.st = 'rush'; z.t = .6; } }
  else if (z.st === 'rush') { vx = Math.cos(z.ra) * 430 * slow; vy = Math.sin(z.ra) * 430 * slow; if (d < 32 * z.d.s) hurt(z.d.dmg * 1.2, z.ra); if (z.t <= 0) { z.st = 'chase'; z.cd = 2.4; } }
  else if (z.st === 'sing') { z.wind = 1; if (z.t <= 0) { z.n--; for (let i = 0; i < 1; i++) G.rings.push({ x: z.x, y: z.y, r: 24, v: 300, max: 430, c: '#ff5fa8', dmg: 18 }); Snd.play('wave'); G.shake = 6; if (z.n > 0) z.t = .75; else { z.st = 'chase'; z.cd = 2.2; } } }
  if (vx || vy) { w.move(z, vx * dt, vy * dt, 9); z.ph += dt * (3 + Math.hypot(vx, vy) * .055); z.mv = 1; if (Math.abs(vx) > 6) z.face = vx < 0 ? -1 : 1; z.back = vy < -Math.abs(vx) * 1.6 && z.st !== 'wind' ? 1 : 0; } else { z.mv = 0; if (z.st !== 'idle') { z.face = h.x < z.x ? -1 : 1; z.back = 0; } }
}
function boss(z, d, a) { const r = Math.random(), low = z.hp < z.max * .5; if (r < .5) { z.st = 'sing'; z.n = low ? 4 : 2; z.t = .7; num(z.x, z.y - 130, pick(['♪ 1-2-3-DZÔ! ♪', '♪ one more song! ♪', '♪ LA LA LAAA ♪']), '#ff9ecb', 1.3); } else if (r < .8) { z.st = 'aim'; z.t = low ? .5 : .75; } else { for (let i = 0; i < (low ? 5 : 3); i++) spawn(pick(['walker', 'jogger', 'lady']), z.x + rand(-160, 160), z.y + rand(-120, 120)).st = 'chase'; num(z.x, z.y - 130, 'Everybody join in!', '#ff9ecb', 1.2); z.cd = 3; } }
// Bim sleeps in the park, gets up when a zombie comes close, bites it so it runs off, then goes back to lie down.
function bim(dt) {
  const b = G.scenes.park.bim, h = G.hero, w = G.w, B = C.bim, d = dist(b, h); if (G.sc !== 'park' || d > 1400) { Object.assign(b, { x: b.home.x, y: b.home.y, st: 'lie', trail: [], wag: 0 }); return; }
  b.t += dt; b.cd -= dt; b.bark = Math.max(0, b.bark - dt * 3); const calm = b.st === 'lie'; b.wag += ((calm && d < 140 ? 1 : 0) - b.wag) * Math.min(1, dt * 6); b.sleep = calm && d > 230;
  const foe = () => { let r = null, m = 1e9; for (const z of w.ents) { if (z.hp <= 0 || z.st === 'flee' || z.nip > G.t) continue; const q = dist(z, b); if (q < B.near && q < m && dist(z, b.home) < B.leash - 40 && w.los(b.x, b.y, z.x, z.y)) { m = q; r = z; } } return r; };
  const woof = () => { b.bark = 1; Snd.play('bark'); num(b.x, b.y - 58, 'Gâu!', '#fff', 1); }, go = (x, y, v) => { const q = Math.hypot(x - b.x, y - b.y) || 1, s = Math.min(q, v * dt); if (Math.abs(x - b.x) > 3) b.face = x < b.x ? -1 : 1; b.ph += dt * v * .06; return [(x - b.x) / q * s, (y - b.y) / q * s]; };
  if (calm) { if (d < 140 && !b.met) { b.met = 1; UI.toast('This is Bim. Very lazy, until a zombie comes close.', 3.5); } if (d < 140 && Math.abs(h.x - b.x) > 12) b.face = h.x < b.x ? -1 : 1; if ((b.z = foe())) { b.st = 'up'; b.t = 0; woof(); } return; }
  if (b.st === 'up') { b.face = b.z.x < b.x ? -1 : 1; if (b.t > .28) { b.st = 'chase'; b.t = 0; } return; }
  if (b.st === 'chase') {
    const z = b.z; if (!z || z.hp <= 0 || z.st === 'flee' || dist(b, b.home) > B.leash || b.t > 4) { if (z && b.t > 4) z.nip = G.t + 5; b.z = dist(b, b.home) < B.leash - 40 ? foe() : null; b.t = 0; if (!b.z) b.st = 'back'; return; }
    const l = b.trail[b.trail.length - 1] || b.home; if (dist(b, { x: l.x, y: l.y }) > 18) b.trail.push({ x: b.x, y: b.y });
    if (dist(z, b) > 30) w.move(b, ...go(z.x, z.y, B.sp), 9);
    else if (b.cd <= 0) { // a nip, and off it runs
      const a = Math.atan2(z.y - b.y, z.x - b.x); b.cd = .5; woof(); z.hp -= Math.round(B.dmg * (1 + (h.lvl - 1) * .08)); z.flash = .12; z.kx = Math.cos(a) * (z.d.boss ? 10 : 260); z.ky = Math.sin(a) * (z.d.boss ? 10 : 260); goo(z.x, z.y - 14, a, 5); z.nip = G.t + 3;
      if (z.hp <= 0) kill(z, a); else if (!z.d.boss) { z.st = 'flee'; z.t = 2.8; z.fa = a; z.way = null; } b.z = null;
    }
    return;
  }
  if ((b.z = foe())) { b.st = 'chase'; b.t = 0; woof(); return; }
  if (b.trail.length && w.los(b.x, b.y, b.home.x, b.home.y)) b.trail = []; const p = b.trail[b.trail.length - 1] || b.home, [mx, my] = go(p.x, p.y, 95); b.x += mx; b.y += my; // strolls home the way it came
  if (dist(b, p) < 4) { if (b.trail.length) b.trail.pop(); else { b.st = 'lie'; b.t = 0; } }
}
function kids(dt) {
  const h = G.hero; let i = 0; for (const k of G.kids) { k.t += dt; if (k.st === 'in') { goIn(k, dt); continue; } if (k.sc !== G.sc || k.st === 'safe') continue; if (k.st === 'lost') { k.mv = 0; continue; }
    i++; const tg = h.trail[Math.min(h.trail.length - 1, i * 3)] || [h.x, h.y], D = Math.hypot(tg[0] - k.x, tg[1] - k.y); if (dist(k, h) > 520) { k.x = tg[0]; k.y = tg[1]; } else if (D > 14 && dist(k, h) > 26) { const s = Math.min(330, 90 + D * 3.2); k.x += (tg[0] - k.x) / D * Math.min(D, s * dt); k.y += (tg[1] - k.y) / D * Math.min(D, s * dt); k.ph += dt * 15; k.mv = 1; if (Math.abs(tg[0] - k.x) > 2) k.face = tg[0] < k.x ? -1 : 1; } else k.mv = 0;
    const s = G.sc === 'park' && G.w.safe.find(s => dist(k, s) < 105); if (s) { k.st = 'in'; k.to = s; k.leg = 0; k.fade = 1; } }
}
let bloomT = 40;
function picks(dt) {
  const h = G.hero, w = G.w; for (const p of w.picks) { if (p.life) p.life -= dt; const d = dist(p, h);
    if (p.t === 'coin') { if (p.z > 0 || p.vz > 0) { p.vz -= 420 * dt; p.z = Math.max(0, p.z + p.vz * dt); p.x += p.vx * dt; p.y += p.vy * dt; } else if (d < 110) { p.x += (h.x - p.x) / d * 420 * dt; p.y += (h.y - p.y) / d * 420 * dt; } if (d < 22 && p.z < 12) { p.gone = 1; h.coins += p.v; Snd.play('coin'); } }
    else if (d < 32) { p.gone = 1; const f = C.flowers[p.k]; Snd.play('flower'); if (f.buff) h.buffs[f.buff[0]] = f.buff[1]; if (p.k === 'sala') h.hp = G.maxHp; if (p.k === 'mai') { h.mai++; h.hp = G.maxHp; G.maiGot.push(p.i); save(); } UI.toast(`${f.n}: ${f.d}`, 3); for (let i = 0; i < 16; i++) G.parts.push({ x: p.x, y: p.y - 18, vx: rand(-120, 120), vy: rand(-150, 10), g: 160, l: rand(.4, .9), r: rand(2, 4), c: pick(Art.FL[p.k].slice(0, 2)) }); } }
  w.picks = w.picks.filter(p => !p.gone && !(p.life <= 0)); bloomT -= dt; if (bloomT < 0) { bloomT = 40; const P = G.scenes.park; if (P.picks.filter(p => p.t === 'fl').length < 24) { const s = pick(P.fspots.slice(5)); if (Math.hypot(s[0] - h.x, s[1] - h.y) > 700 && !P.picks.some(p => p.x === s[0])) P.picks.push({ t: 'fl', k: rf(), x: s[0], y: s[1] }); } }
}

// ---------- render
const lightCv = canvas(4, 4), lc = lightCv.getContext('2d'); const glow = (() => { const g = canvas(128, 128), c = g.getContext('2d'), r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); return g; })();
const warm = col => { const g = canvas(128, 128), c = g.getContext('2d'); c.drawImage(glow, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 128, 128); return g; }, WARM = warm('#ffb95e'), PINK = warm('#ff6a7a');
// White silhouettes for hit flashes, drawn on a scratch canvas.
const fc = canvas(260, 260), fx2 = fc.getContext('2d');
function person(c, x, y, o, flash) { if (!(flash > 0)) return Art.human(c, x, y, o); fx2.setTransform(1, 0, 0, 1, 0, 0); fx2.globalCompositeOperation = 'source-over'; fx2.clearRect(0, 0, 260, 260); Art.human(fx2, 130, 190, o); fx2.globalCompositeOperation = 'source-atop'; fx2.fillStyle = 'rgba(255,255,255,.55)'; fx2.fillRect(0, 0, 260, 260); c.drawImage(fc, x - 130, y - 190); }
const shadow = (x, y, r) => { ctx.fillStyle = 'rgba(24,20,45,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 1, r, r * .42, 0, 0, TAU); ctx.fill(); };
function resize() { G.size = innerWidth + 'x' + innerHeight; G.dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * G.dpr; cv.height = innerHeight * G.dpr; const Z = touch ? Math.max(innerHeight / 560, innerWidth / 1250) : Math.max(innerHeight / 720, innerWidth / 1500); G.zoom = clamp(Z, .5, 3); G.ts = Math.max(1, .92 / G.zoom); G.vw = innerWidth / G.zoom; G.vh = innerHeight / G.zoom; }
function render(dt) {
  const h = G.hero, w = G.w, cam = G.cam, S = G.zoom * G.dpr; const lx = h.x + (h.mx || 0) * 40, ly = h.y - 20 + (h.my || 0) * 30; cam.x += (lx - cam.x) * Math.min(1, dt * 6); cam.y += (ly - cam.y) * Math.min(1, dt * 6);
  if (w.w > G.vw) cam.x = clamp(cam.x, G.vw / 2, w.w - G.vw / 2); else cam.x = w.w / 2; if (w.h > G.vh) cam.y = clamp(cam.y, G.vh / 2, w.h - G.vh / 2); else cam.y = w.h / 2;
  const sx = rand(-1, 1) * G.shake, sy = rand(-1, 1) * G.shake, x0 = cam.x - G.vw / 2 + sx, y0 = cam.y - G.vh / 2 + sy, x1 = x0 + G.vw, y1 = y0 + G.vh;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1d1a2b'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); ctx.imageSmoothingEnabled = true;
  for (let a = Math.floor(x0 / CH); a <= x1 / CH; a++) for (let b = Math.floor(y0 / CH); b <= y1 / CH; b++) if (a >= 0 && b >= 0 && a * CH < w.w && b * CH < w.h) ctx.drawImage(w.ground(a, b), a * CH - 2, b * CH - 2, CH + 4, CH + 4);
  // water shimmer
  if (!w.indoor) { ctx.strokeStyle = 'rgba(210,245,250,.3)'; ctx.lineWidth = 2; ctx.beginPath(); for (let gx = Math.floor(x0 / 70); gx < x1 / 70; gx++) for (let gy = Math.floor(y0 / 46); gy < y1 / 46; gy++) { const q = Math.sin(gx * 12.9 + gy * 78.2) * 43758.5, f = q - Math.floor(q), x = gx * 70 + f * 40 + Math.sin(G.t + f * 9) * 7, y = gy * 46 + f * 23; if (w.kind(x, y) === K.WATER && w.kind(x + 22, y) === K.WATER && Math.sin(G.t * 1.3 + f * 30) > 0) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 11, y - 4, x + 22, y); } } ctx.stroke(); }
  for (const p of w.pois) if (p.t === 'door') { const q = 1 + Math.sin(G.t * 3) * .06; ctx.fillStyle = 'rgba(255,214,102,.35)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 48 * q, 24 * q, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke(); label(p.x, p.y - 30, p.to === 'mall' ? 'THISO MALL' : 'EXIT', '#ffe9a8'); }
  if (!w.indoor) { ctx.setLineDash([12, 10]); ctx.lineDashOffset = -G.t * 16; ctx.strokeStyle = 'rgba(142,240,168,.85)'; ctx.lineWidth = 3; for (const s of w.safe) { ctx.beginPath(); ctx.ellipse(s.x, s.y, 104, 56, 0, 0, TAU); ctx.stroke(); } ctx.setLineDash([]); if (G.near?.t !== 'home') label(w.home.x + 10, w.home.y - 205, 'SARICA B2', '#8ef0a8'); }
  for (const r of G.rings) { ctx.globalAlpha = 1 - r.r / r.max; ctx.strokeStyle = r.c; ctx.lineWidth = r.dmg ? 12 : 6; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.globalAlpha = 1; }
  for (const z of w.ents) if (z.st === 'aim') { ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(z.ra || 0); ctx.fillStyle = 'rgba(255,70,70,.28)'; ctx.fillRect(0, -13 * z.d.s, 260, 26 * z.d.s); ctx.restore(); }
  // y-sorted drawing
  const L = [], vis = (x, y, m) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + 190;
  w.visibleProps(x0 - 130, y0 - 40, x1 + 130, y1 + 270, p => L.push([p.y, () => { if (p.k === 'fount') return fountain(p); if (p.k === 'beso') { if (h.y < p.y - 14 && h.y > p.y - 250 && Math.abs(h.x - p.x) < 95) ctx.globalAlpha = .42; Art.beso(ctx, p.x, p.y, G.t); ctx.globalAlpha = 1; return; } const k = p.sc || 1; if (p.tall && h.y < p.y && h.y > p.y - (p.hh || 150) * k && Math.abs(h.x - p.x) < (p.hw || 62) * k) ctx.globalAlpha = .42; Art.put(ctx, p.s, p.x, p.y, k); ctx.globalAlpha = 1; }]));
  for (const B of w.blds) if (B.x1 > x0 && B.x0 < x1 && B.y1 > y0 && B.y0 - B.top < y1) for (const s of B.strips) if (s.x + s.w > x0 && s.x < x1) L.push([s.y, () => w.drawStrip(ctx, B, s)]);
  for (const z of w.ents) if (vis(z.x, z.y, 90)) L.push([z.y, () => { shadow(z.x, z.y, 15 * z.d.s); person(ctx, z.x, z.y, { look: z.look, face: z.face, back: z.back, ph: z.ph, mv: z.mv, s: z.d.s, t: G.t, wind: z.wind, fall: z.st === 'dead' ? Math.min(1, z.t * 1.4) : 0 }, z.flash); if (z.d.boss) speaker(z); else if (z.hp < z.max && z.hp > 0) bar(z.x, z.y - 68 * z.d.s, 34, z.hp / z.max); if (z.st === 'wind') { ctx.fillStyle = '#ff5b4d'; ctx.font = `900 20px ${Art.FONT}`; ctx.textAlign = 'center'; ctx.fillText('!', z.x, z.y - 70 * z.d.s); } }]);
  if (w.bim && vis(w.bim.x, w.bim.y, 90)) { const b = w.bim, run = b.st === 'chase' || b.st === 'back'; L.push([b.y, () => { ctx.fillStyle = 'rgba(24,20,45,.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 1, 36, 9, 0, 0, TAU); ctx.fill(); Art.dog(ctx, b.x, b.y, { face: b.face, pose: run || b.st === 'up' ? 'run' : 'lie', ph: b.st === 'up' ? 0 : b.ph, t: G.t, wag: b.wag, sleep: b.sleep, bark: b.bark }); if (b.wag > .5 && !G.near) label(b.x, b.y + 22, 'Bim', '#ffd9ae'); }]); }
  for (const k of G.kids) if (k.sc === G.sc && k.st !== 'safe' && vis(k.x, k.y, 60)) L.push([k.y + (k.st === 'in' ? 45 : 0), () => { ctx.globalAlpha = k.st === 'in' ? k.fade : 1; shadow(k.x, k.y, 11); Art.human(ctx, k.x, k.y, { look: Art.KID[k.i], face: k.face, back: k.back, ph: k.ph, mv: k.mv, s: .74, t: k.t, cower: k.st === 'lost' }); ctx.globalAlpha = 1; if (k.st === 'lost') bubble(k.x, k.y - 58 + Math.sin(G.t * 4) * 2, 'Help!'); }]);
  for (const p of w.picks) if (vis(p.x, p.y, 40)) L.push([p.y, () => { if (p.t === 'coin') { shadow(p.x, p.y, 6); ctx.fillStyle = '#f2b52e'; ctx.strokeStyle = '#7a4c12'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(p.x, p.y - 6 - p.z, 6 * Math.abs(Math.cos(G.t * 4 + p.x)) + 1.5, 6.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); } else { const n = clamp(1 - (dist(p, h) - 60) / 220, 0, 1); if (n > 0) { ctx.globalAlpha = n * (.4 + Math.sin(G.t * 4) * .12); ctx.drawImage(p.k === 'mai' ? WARM : PINK, p.x - 44, p.y - 56, 88, 88); ctx.globalAlpha = 1; } Art.flower(ctx, p.k, p.x, p.y, G.t + p.x, 1.15); } }]);
  L.push([h.y, () => drawHero(h)]); L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
  // anyone behind a building shows through as a ghost
  const gh = (e, look, s) => { if (w.hidden(e.x, e.y) || w.hidden(e.x, e.y - 30)) { ctx.globalAlpha = .5; Art.human(ctx, e.x, e.y, { look, face: e.face, back: e.back, ph: e.ph, mv: e.mv, s, t: G.t, weapon: e === h ? h.w : null, aim: h.aim, swing: e === h ? h.swing : -1, side: h.side, arc: 2 }); ctx.globalAlpha = 1; } };
  gh(h, Art.LOOK.hero, 1); for (const z of w.ents) if (z.hp > 0 && dist(z, h) < 330) gh(z, z.look, z.d.s); for (const k of G.kids) if (k.sc === G.sc && k.st !== 'safe' && k.st !== 'in' && dist(k, h) < 500) gh(k, Art.KID[k.i], .74);
  if (w.flower && vis(w.flower.x, w.flower.y, 260)) { const f = w.flower, un = e => Math.hypot(e.x - f.x, (e.y - f.y + 45) * 1.2), u = Math.min(un(h), G.boss ? un(G.boss) : 1e9); ctx.globalAlpha = clamp((u - 90) / 170, .24, 1); Art.put(ctx, Art.pavilion(), f.x, f.y - 45, 1); ctx.globalAlpha = 1; }
  for (const p of G.parts) if (!p.ghost) { ctx.globalAlpha = Math.min(1, p.l * 4); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  night(x0, y0, S);
  for (const n of G.nums) { ctx.globalAlpha = Math.min(1, n.l * 3); ctx.font = `900 ${17 * n.s * G.ts}px ${Art.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = Art.INK; ctx.lineJoin = 'round'; ctx.strokeText(n.t, n.x, n.y); ctx.fillStyle = n.c; ctx.fillText(n.t, n.x, n.y); } ctx.globalAlpha = 1;
  if (G.near && G.mode === 'play') { const n = G.near; if (G.verb() !== 'Hit') label(n.x, Math.max(y0 + 28 * G.ts, n.y - (n.up || (n.t === 'shop' ? 122 : 100))), touch ? n.n : `Space: ${n.n}`, '#fff'); }
  if (G.mode === 'play') arrows(x0, y0, x1, y1);
}
function drawHero(h) {
  for (const p of G.parts) if (p.ghost) { ctx.globalAlpha = p.l * 1.6; Art.human(ctx, p.x, p.y, { look: Art.LOOK.hero, face: p.face, back: p.back, ph: 1, mv: 1, t: 1 }); ctx.globalAlpha = 1; }
  shadow(h.x, h.y, 15); if (h.buffs.power) { ctx.globalAlpha = .5; ctx.drawImage(PINK, h.x - 50, h.y - 76, 100, 100); ctx.globalAlpha = 1; }
  const W = C.weapons[h.w]; let aim = h.aim, sw = h.swing, arc = W.arc * 1.25, face = h.face, back = h.back;
  if (h.spin > 0) { const q = 1 - h.spin / .5; aim = q * TAU * 2; sw = .3; arc = .01; face = Math.cos(aim) < 0 ? -1 : 1; back = Math.sin(aim) < -.5 ? 1 : 0; ctx.save(); ctx.translate(h.x, h.y - 22); ctx.scale(1, .75); ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { ctx.strokeStyle = `rgba(255,${240 - i * 8},190,${.55 - i * .05})`; ctx.lineWidth = 16 - i; ctx.beginPath(); ctx.arc(0, 0, W.range + 18, aim - i * .3 - .3, aim - i * .3); ctx.stroke(); } ctx.restore(); }
  else if (sw >= 0 && sw < .85) { const e = 1 - (1 - sw) ** 3, a0 = aim - .5 * arc * h.side, a1 = aim + (e - .5) * arc * h.side, al = 1 - sw; ctx.save(); ctx.translate(h.x, h.y - 24); const r1 = W.range + 6, r0 = r1 * .5; ctx.beginPath(); ctx.arc(0, 0, r1, a0, a1, h.side < 0); ctx.arc(Math.cos(a1) * 6, Math.sin(a1) * 6, r0, a1, a0, h.side > 0); ctx.closePath(); ctx.fillStyle = h.combo === 2 ? `rgba(255,215,110,${al * .75})` : `rgba(255,255,245,${al * .6})`; ctx.fill(); ctx.restore(); }
  if (h.inv > 0 && h.dash <= 0 && h.spin <= 0 && Math.sin(G.t * 40) > .3 && G.mode === 'play') ctx.globalAlpha = .45;
  if (h.fall) h.fall = Math.min(.9, h.fall + .03); person(ctx, h.x, h.y, { look: Art.LOOK.hero, face, back, ph: h.ph, mv: h.mv, t: G.t, aim, swing: sw, side: h.side, arc, weapon: h.w, fall: h.fall || 0 }, h.flash); ctx.globalAlpha = 1;
  if (h.buffs.shield) { ctx.strokeStyle = 'rgba(150,230,255,.85)'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(150,230,255,.16)'; ctx.beginPath(); ctx.ellipse(h.x, h.y - 27, 32, 40, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
}
function speaker(z) { const x = z.x - z.face * 62, y = z.y + 2, p = Math.sin(G.t * 12) * 1.5; shadow(x, y, 24); ctx.fillStyle = '#26232e'; Art.rr(ctx, x - 22, y - 74, 44, 72, 6); ctx.fill(); ctx.strokeStyle = '#ff5fa8'; ctx.lineWidth = 2.5; ctx.stroke(); for (const [q, r] of [[-54, 11], [-24, 16]]) { ctx.fillStyle = '#4c4759'; ctx.beginPath(); ctx.arc(x, y + q, r + p, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1820'; ctx.beginPath(); ctx.arc(x, y + q, r * .45, 0, TAU); ctx.fill(); } }
function fountain(p) { const { x, y } = p; ctx.fillStyle = '#cfc8bb'; ctx.beginPath(); ctx.ellipse(x, y, 44, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4cb6cf'; ctx.beginPath(); ctx.ellipse(x, y - 3, 36, 16, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(225,250,255,.85)'; ctx.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = 1 + Math.sin(G.t * 5 + i) * .1; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + Math.cos(a) * 12, y - 50 * q, x + Math.cos(a) * 27, y - 4 + Math.sin(a) * 11); ctx.stroke(); } }
function bar(x, y, w, v) { ctx.fillStyle = Art.INK; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#e8574a'; ctx.fillRect(x - w / 2, y, w * v, 4); }
function label(x, y, t, c) { ctx.save(); ctx.translate(x, y); ctx.scale(G.ts, G.ts); ctx.font = `800 14px ${Art.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(t).width + 20; ctx.fillStyle = 'rgba(43,34,51,.92)'; Art.rr(ctx, -w / 2, -13, w, 26, 7); ctx.fill(); ctx.fillStyle = c; ctx.fillText(t, 0, .5); ctx.restore(); }
function bubble(x, y, t) { ctx.save(); ctx.translate(x, y); ctx.scale(G.ts, G.ts); x = y = 0; ctx.font = `800 12px ${Art.FONT}`; ctx.textAlign = 'center'; const w = ctx.measureText(t).width + 14; ctx.fillStyle = '#fff'; ctx.strokeStyle = Art.INK; ctx.lineWidth = 1.5; Art.rr(ctx, x - w / 2, y - 20, w, 20, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c4272f'; ctx.fillText(t, x, y - 6); ctx.restore(); }
function night(x0, y0, S) {
  const c = G.clock, d = G.dark = G.w.indoor ? .22 : clamp(Math.sin((c - .12) * TAU) * 1.5, 0, 1); const dusk = G.w.indoor ? 0 : clamp(1 - Math.abs(c - .15) * 9, 0, 1) + clamp(1 - Math.abs(c - .6) * 9, 0, 1);
  if (dusk > .02) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,120,50,${dusk * .5})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
  if (d < .03) return; const q = 4, W = Math.ceil(G.vw / q), H = Math.ceil(G.vh / q); if (lightCv.width !== W || lightCv.height !== H) { lightCv.width = W; lightCv.height = H; }
  lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H); lc.fillStyle = `rgba(18,20,62,${d * .68})`; lc.fillRect(0, 0, W, H); lc.globalCompositeOperation = 'destination-out'; const vl = G.w.lights.filter(l => l[0] > x0 - 420 && l[0] < x0 + G.vw + 420 && l[1] > y0 - 420 && l[1] < y0 + G.vh + 420), spot = (x, y, r, a) => { lc.globalAlpha = a; lc.drawImage(glow, (x - x0 - r) / q, (y - y0 - r) / q, r * 2 / q, r * 2 / q); };
  for (const l of vl) spot(l[0], l[1], l[2], .85); spot(G.hero.x, G.hero.y - 20, 210, .8); lc.globalAlpha = 1; ctx.drawImage(lightCv, x0, y0, W * q, H * q);
  ctx.globalCompositeOperation = 'lighter'; for (const l of vl) { ctx.globalAlpha = d * .2; const r = l[2] * (l[3] ? .8 : .62); ctx.drawImage(l[3] ? PINK : WARM, l[0] - r, l[1] - r, r * 2, r * 2); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
G.targets = () => { const T = [], f = G.kids.some(k => k.st === 'follow'), P = G.scenes.park; if (G.sc === 'mall') { for (const k of G.kids) if (k.sc === 'mall' && k.st === 'lost') T.push({ x: k.x, y: k.y, c: '#ffd23f' }); if (!T.length) T.push({ x: 1200, y: 1440, c: '#8ef0a8' }); return T; } if (f) T.push({ ...P.safe.slice().sort((a, b) => dist(a, G.hero) - dist(b, G.hero))[0], c: '#8ef0a8' }); if (G.boss) T.push({ x: G.boss.x, y: G.boss.y, c: '#ff5fa8' }); let b = null, bd = 1e9; for (const k of G.kids) if (k.st === 'lost') { const p = k.mall ? P.spots.mall : [k.x, k.y], d = Math.hypot(p[0] - G.hero.x, p[1] - G.hero.y); if (d < bd) { bd = d; b = p; } } if (b) T.push({ x: b[0], y: b[1], c: '#ffd23f' }); return T; };
function arrows(x0, y0, x1, y1) { const m = 54, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (const t of G.targets()) { if (t.x > x0 + 20 && t.x < x1 - 20 && t.y > y0 + 20 && t.y < y1 - 20) continue; const a = Math.atan2(t.y - cy, t.x - cx), k = Math.min(Math.abs((G.vw / 2 - m) / Math.cos(a)), Math.abs((G.vh / 2 - m) / Math.sin(a))), x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k; ctx.save(); ctx.translate(x, y); ctx.scale(G.ts, G.ts); ctx.rotate(a); ctx.fillStyle = t.c; ctx.strokeStyle = Art.INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-9, -13); ctx.lineTo(-3, 0); ctx.lineTo(-9, 13); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); ctx.font = `800 ${12.5 * G.ts}px ${Art.FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = Art.INK; const s = Math.round(Math.hypot(t.x - G.hero.x, t.y - G.hero.y) / 10) + ' m'; ctx.strokeText(s, x - Math.cos(a) * 30 * G.ts, y - Math.sin(a) * 26 * G.ts + 4); ctx.fillStyle = '#fff'; ctx.fillText(s, x - Math.cos(a) * 30 * G.ts, y - Math.sin(a) * 26 * G.ts + 4); } }

// ---------- loop & input
// Everything stops, sound included, while a phone is upright or the page is out of sight.
const upright = matchMedia('(pointer:coarse) and (orientation:portrait)'); G.halt = false;
function halt() { const on = upright.matches || document.hidden; if (on === G.halt) return; G.halt = on; if (on) { G.keys = {}; G.held = 0; G.stick = null; UI.free?.(); G.menu(); } Snd.hold(on); }
upright.addEventListener('change', halt); document.addEventListener('visibilitychange', halt);
let last = 0; function frame(now) { requestAnimationFrame(frame); if (G.size !== innerWidth + 'x' + innerHeight) resize(); halt(); if (G.halt) { last = now; return; } const dt = Math.min(.033, (now - last) / 1000 || 0); last = now; if (G.mode === 'play') update(dt); else G.t += dt; if (G.mode === 'dead') fx(dt); if (G.mode === 'title') { const f = G.scenes.park.flower; G.hero.x = f.x + Math.sin(G.t * .07) * 420; G.hero.y = f.y + 280 + Math.cos(G.t * .05) * 90; } render(dt); UI.tick(dt); }
G.sim = n => { for (let i = 0; i < n && G.mode === 'play'; i++) update(1 / 60); };
G.step = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) if (G.mode === 'play') update(dt); render(dt); UI.tick(dt); };
addEventListener('resize', resize);
addEventListener('keydown', e => { if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode === 'play') e.preventDefault(); if (e.repeat) return; G.keys[e.code] = 1; if (G.mode === 'play') { if (e.code === 'Space') G.action(); else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.dash(); else if (e.code === 'Escape') G.menu(); } else UI.key(e); });
addEventListener('keyup', e => { G.keys[e.code] = 0; if (e.code === 'Space') G.held = 0; }); addEventListener('blur', () => { G.keys = {}; G.held = 0; G.menu(); });
cv.addEventListener('mousemove', e => { G.mouse.x = e.clientX; G.mouse.y = e.clientY; G.mouse.last = G.t; }); cv.addEventListener('mousedown', e => { if (touch) return; G.mouse.x = e.clientX; G.mouse.y = e.clientY; G.mouse.last = G.t; if (e.button === 0) G.action(); }); addEventListener('mouseup', () => G.held = 0); cv.addEventListener('contextmenu', e => e.preventDefault());
G.boot = () => { resize(); G.scenes.park = makePark(); G.scenes.mall = makeMall(); G.hero = newHero(); G.kids = []; G.w = G.scenes.park; G.sc = 'park'; const f = G.w.flower; G.cam.x = f.x; G.cam.y = f.y + 200; UI.init(); UI.show('title'); requestAnimationFrame(frame); };
G._ = { spawn, setScene, hurt, hit, need, checkBoss };
})();
