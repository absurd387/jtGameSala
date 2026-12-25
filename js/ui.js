// UI: HUD, menu and settings, shops, map and touch controls.
(() => {
const $ = i => document.getElementById(i), C = CONTENT, ui = $('ui'), BN = { speed: 'Fast feet', focus: 'Focus', regen: 'Healing', rage: 'Strong', shield: 'Shield', power: 'Double damage', slow: 'Slow zombies' };
const F = '"Segoe UI",system-ui,Arial,sans-serif', INK = '#2b2233', BS = .16; // BS: base map px per world px
let toastT = 0, base, mt = 0, wt = 0, shopId = null, shown = null, where = '', view = null; const put = (e, k, v) => { if (e[k] !== v) e[k] = v; };
const set = { music: 2, sfx: 2, shake: 1, left: 0 }; try { Object.assign(set, JSON.parse(localStorage.getItem('sala-set') || '{}')); } catch (e) { console.warn(e); }
const applySet = () => { document.body.classList.toggle('left', !!set.left); Snd.volume(); try { localStorage.setItem('sala-set', JSON.stringify(set)); } catch (e) { console.warn(e); } };

// ---------- map drawing
function mapBase() {
  const d = SALA, c = WU.canvas(d.w * BS, d.h * BS), x = c.getContext('2d'); x.scale(BS, BS); x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#8fb96a'; x.fillRect(0, 0, d.w, d.h);
  const f = (l, col) => { x.fillStyle = col; for (const p of l) { WU.trace(x, p); x.fill(); } }, road = (l, m) => { for (const [w, col] of [[24, '#c9b98f'], [0, '#fbf5e6']]) for (const r of l) { WU.trace(x, r.p, false); x.lineWidth = Math.max(m, r.w) + w; x.strokeStyle = col; x.stroke(); } };
  f(d.forest, '#6f9f58'); f(d.parks, '#b2dc7f'); for (const r of d.paths) { WU.trace(x, r.p, false); x.lineWidth = 26; x.strokeStyle = '#e9e0c6'; x.stroke(); } road(d.roads, 66); f(d.water, '#3f93ad'); road(d.roads.filter(r => r.br), 66); f(d.tracks, '#cf6a50'); f(d.pools, '#6fd3ea');
  for (const b of d.buildings) { x.fillStyle = { villa: '#cf6a4a', mall: '#d3203a', shell: '#9b9389', terrace: '#2f8f6a' }[b.k] || '#b9ab97'; WU.trace(x, b.p); x.fill(); }
  x.fillStyle = '#ff5fa0'; x.strokeStyle = '#fff'; x.lineWidth = 20; x.beginPath(); x.arc(...d.flower, 130, 0, 7); x.fill(); x.stroke(); return c;
}
const here = () => { const m = G.scenes.park.spots.mall; return G.sc === 'mall' ? { x: m[0], y: m[1], dir: null } : { x: G.hero.x, y: G.hero.y, dir: G.hero.dir || 0 }; };
// The player: a bald head in a red ring with a direction pointer. Nothing else on the map looks like this.
function me(x, X, Y, r, dir) {
  const q = (G.t * .9) % 1; x.strokeStyle = `rgba(230,40,60,${1 - q})`; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, r * (1 + q * 1.5), 0, 7); x.stroke(); x.fillStyle = '#e6283c'; x.strokeStyle = '#fff'; x.lineWidth = 2;
  if (dir !== null) { x.save(); x.translate(X, Y); x.rotate(dir); x.beginPath(); x.moveTo(r * 1.95, 0); x.lineTo(r * .8, -r * .85); x.lineTo(r * .8, r * .85); x.closePath(); x.fill(); x.stroke(); x.restore(); }
  x.beginPath(); x.arc(X, Y, r * 1.12, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e8b18a'; x.beginPath(); x.arc(X, Y, r * .78, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X + r * .1, Y - r * .48, r * .26, r * .13, -.3, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(X - r * .26, Y + r * .08, r * .1, 0, 7); x.arc(X + r * .26, Y + r * .08, r * .1, 0, 7); x.fill();
}
const dot = (x, X, Y, r, c) => { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke(); };
function pins() { const P = G.scenes.park, L = []; for (const q of G.kids) if (q.st === 'lost') { const p = q.mall ? P.spots.mall : [q.x, q.y]; L.push({ x: p[0], y: p[1], c: '#ffcf3d', r: 1.15, t: q.n, k: 1 }); } L.push({ ...P.bus, c: '#3fdc8c', r: 1.15, t: 'Rescue bus', k: G.kids.some(q => q.st === 'follow') }, { ...P.home, c: '#3fdc8c', r: 1.15, t: 'Sarica (home base)', k: G.kids.some(q => q.st === 'follow') }); if (G.boss) L.push({ x: G.boss.x, y: G.boss.y, c: '#ff3f94', r: 1.4, t: 'Karaoke Uncle', k: 1 }); return L; }
function mini() {
  const cv = $('mm'), x = cv.getContext('2d'), W = cv.width, H = cv.height, h = here(), k = .105, s = k / BS; // about 2850 world px across
  x.fillStyle = '#7fa75f'; x.fillRect(0, 0, W, H); x.drawImage(base, W / 2 - h.x * k, H / 2 - h.y * k, base.width * s, base.height * s);
  const P = G.scenes.park; for (const p of P.pois) if (p.t === 'shop') dot(x, W / 2 + (p.x - h.x) * k, H / 2 + (p.y - h.y) * k, 4.5, '#fff');
  for (const p of pins()) { let X = (p.x - h.x) * k, Y = (p.y - h.y) * k; const m = Math.max(Math.abs(X) / (W / 2 - 13), Math.abs(Y) / (H / 2 - 13)); if (m > 1) { if (!p.k) continue; X /= m; Y /= m; } dot(x, W / 2 + X, H / 2 + Y, m > 1 ? 7 : 9, p.c); }
  me(x, W / 2, H / 2, 13, h.dir);
}
let streets;
function big() {
  const cv = $('big'); if (!cv || !view) return; const D = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== W * D | 0 || cv.height !== H * D | 0) { cv.width = W * D | 0; cv.height = H * D | 0; }
  const x = cv.getContext('2d'), d = SALA, min = Math.min(W / d.w, H / d.h); view.z = Math.max(min, Math.min(.3, view.z)); const lim = (v, full, px) => { const e = px / view.z / 2; return full < e * 2 ? full / 2 : Math.max(e, Math.min(full - e, v)); }; view.x = lim(view.x, d.w, W); view.y = lim(view.y, d.h, H);
  const k = view.z, sx = v => W / 2 + (v - view.x) * k, sy = v => H / 2 + (v - view.y) * k; x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = '#7fa75f'; x.fillRect(0, 0, W, H); x.drawImage(base, sx(0), sy(0), d.w * k, d.h * k);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (!streets) { const b = {}; for (const r of d.roads) if (r.n && !/^(Đường [AB]\d|Cầu)/.test(r.n)) for (let i = 0; i + 1 < r.p.length; i++) { const p = r.p[i], q = r.p[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (mx > 200 && my > 200 && mx < d.w - 200 && my < d.h - 200 && L > (b[r.n]?.L || 250)) b[r.n] = { L, x: mx, y: my, a: Math.atan2(q[1] - p[1], q[0] - p[0]) }; } streets = Object.entries(b); }
  x.font = `700 12.5px ${F}`; for (const [n, s] of streets) { let a = s.a; if (a > 1.57) a -= Math.PI; if (a < -1.57) a += Math.PI; x.save(); x.translate(sx(s.x), sy(s.y)); x.rotate(a); x.lineWidth = 4; x.strokeStyle = '#fbf5e6'; x.strokeText(n, 0, 0); x.fillStyle = '#7a6a4a'; x.fillText(n, 0, 0); x.restore(); }
  const used = [], tag = (t, X, Y, o = {}) => { x.font = `800 ${o.s || 13}px ${F}`; const w = x.measureText(t).width + 14, hh = (o.s || 13) + 9; for (const dy of [o.dy || -22, 22, -40, 40]) { const b = [X - w / 2, Y + dy - hh / 2, w, hh]; if (used.some(u => b[0] < u[0] + u[2] && b[0] + b[2] > u[0] && b[1] < u[1] + u[3] && b[1] + b[3] > u[1])) continue; used.push(b); x.fillStyle = o.bg || '#fffaf0'; x.strokeStyle = INK; x.lineWidth = 2; Art.rr(x, ...b, 6); x.fill(); x.stroke(); x.fillStyle = o.c || INK; x.fillText(t, X, Y + dy + .5); return; } };
  const h = here(), X = sx(h.x), Y = sy(h.y); used.push([X - 24, Y - 24, 48, 48]);
  for (const s of G.scenes.park.pois) if (s.t === 'shop') dot(x, sx(s.x), sy(s.y), 5, '#fff'); const L = pins(); for (const p of L) dot(x, sx(p.x), sy(p.y), 9, p.c); me(x, X, Y, 15, h.dir);
  tag(G.sc === 'mall' ? 'You are in Thiso Mall' : 'You are here', X, Y, { bg: '#e6283c', c: '#fff', s: 15, dy: -36 }); for (const p of L) tag(p.t, sx(p.x), sy(p.y), { bg: p.c === '#3fdc8c' ? '#c9f7dc' : p.c === '#ffcf3d' ? '#ffeeb0' : '#ffd0e4' }); for (const b of d.buildings) if (b.s && k > .07 && !/THISO|SARICA/.test(b.s)) tag(b.s, sx(b.p[0][0]), sy(b.p[0][1]), { s: 11, dy: 0, bg: '#e9dfc9' });
  tag('Thiso Mall', sx(G.scenes.park.spots.mall[0]), sy(G.scenes.park.spots.mall[1] - 250)); tag('Sala flower', sx(d.flower[0]), sy(d.flower[1])); if (k > .07) for (const s of G.scenes.park.pois) if (s.t === 'shop') tag(s.n, sx(s.x), sy(s.y), { s: 12, dy: -18 });
}
const near = () => { if (G.sc === 'mall') return 'Thiso Mall'; const P = G.scenes.park, h = G.hero; if (Math.hypot(h.x - P.home.x, h.y - P.home.y) < 520) return 'Sarica'; if (Math.hypot(h.x - P.flower.x, h.y - P.flower.y) < 260) return 'Sala flower'; if (SALA.parks.some(p => WU.inPoly(h.x, h.y, p))) return 'Sala Park'; let n = 'Sala', bd = 420; for (const r of SALA.roads) if (r.n) for (let i = 0; i + 1 < r.p.length; i++) { const [ax, ay] = r.p[i], [bx, by] = r.p[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((h.x - ax) * dx + (h.y - ay) * dy) / (dx * dx + dy * dy || 1))), D = Math.hypot(h.x - ax - t * dx, h.y - ay - t * dy); if (D < bd) { bd = D; n = r.n; } } return n; };

// ---------- screens
const help = () => G.touch ? '<dl><dt>Left thumb</dt><dd>Drag to move</dd><dt>Big button</dt><dd>Hits. It changes to Shop, Enter or Rest when you are near one. Hold it to keep hitting</dd><dt>Dash</dt><dd>Dodge through zombies</dd></dl>' : '<dl><dt>Arrows or WASD</dt><dd>Move</dd><dt>Space or click</dt><dd>Hit, or shop, enter and rest when you are near one. Hold to keep hitting</dd><dt>Shift</dt><dd>Dash through zombies</dd></dl>';
const btn = (a, t, alt) => `<button class="go${alt ? ' alt' : ''}" data-u="${a}">${t}</button>`;
const cur = k => k === 'w' ? G.hero.w : set[k];
const seg = (n, k, o) => `<span>${n}</span><div class="seg" role="group" aria-label="${n}">${o.map(([v, t]) => `<button data-s="${k}:${v}" class="${cur(k) == v ? 'on' : ''}" aria-pressed="${cur(k) == v}">${t}</button>`).join('')}</div>`, vol = [[0, 'Off'], [1, 'Low'], [2, 'Mid'], [3, 'High']];
const V = {
  title: () => `<section class="title"><h1>Sala Slasher</h1><p>Zombies took the park. Six kids are still out there. You have linen trousers, a bamboo stick and nothing to lose, hair least of all.</p><div class="acts">${G.hasSave() ? btn('cont', 'Continue') + btn('new', 'New game', 1) : btn('new', 'Start')}${btn('help', 'How to play', 1)}</div><small>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. A fan-made game. Shops are fictional.</small></section>`,
  help: () => `<section class="card"><h2>How to play</h2><p>Follow the yellow arrow to a kid, clear the zombies and the kid follows you. Then follow the green arrow to Sarica or the rescue bus.</p>${help()}<div class="acts">${btn(G.mode === 'title' ? 'title' : 'menu', 'Back')}</div></section>`,
  pause: () => `<section class="card"><h2>Paused</h2><div class="acts">${btn('resume', 'Resume')}${btn('map', 'Map', 1)}${btn('help', 'How to play', 1)}${btn('title', 'Save and quit', 1)}</div><div class="set">${seg('Weapon', 'w', G.hero.weapons.map(w => [w, C.weapons[w].n]))}${seg('Music', 'music', vol)}${seg('Effects', 'sfx', vol)}${seg('Screen shake', 'shake', [[0, 'Off'], [1, 'On']])}${G.touch ? seg('Buttons', 'left', [[0, 'Right side'], [1, 'Left side']]) : ''}</div></section>`,
  dead: () => `<section class="card"><h2>They got you</h2><p>You wake up at Sarica with your linen intact. You dropped ${G.hero.lost}k on the way. Rescued kids stay safe.</p><div class="acts">${btn('revive', 'Get back up')}</div></section>`,
  win: () => `<section class="card"><h2>Sala is quiet again</h2><p>All six kids are home, and Karaoke Uncle has finally put the mic down. You beat ${G.hero.kills} zombies and reached level ${G.hero.lvl}.</p><div class="acts">${btn('resume', 'Keep exploring')}${btn('title', 'Back to title', 1)}</div></section>`,
  map: () => `<section id="mapv"><canvas id="big"></canvas><div class="key"><span><i style="background:#e6283c"></i>You</span><span><i style="background:#ffcf3d"></i>Lost kid</span><span><i style="background:#3fdc8c"></i>Safe place</span><span><i style="background:#fff"></i>Shop</span></div><button class="go x" data-u="resume">Close</button><button class="go alt me" data-u="find">Find me</button><button class="go alt zi" data-u="zi" aria-label="Zoom in">+</button><button class="go alt zo" data-u="zo" aria-label="Zoom out">−</button></section>`,
};
const items = id => { const s = C.shops[id], h = G.hero, L = []; for (const f of s.food || []) L.push({ ...C.food[f], buy: () => G.eat(C.food[f]) }); for (const w in s.weapons || {}) { const W = C.weapons[w]; L.push({ n: `${W.n} (${W.vn})`, i: '⚔️', d: `Damage ${W.dmg}, reach ${W.range}, ${W.rate < .3 ? 'very fast' : W.rate < .4 ? 'fast' : 'slow'}`, p: s.weapons[w], own: h.weapons.includes(w), buy: () => { h.weapons.push(w); h.w = w; Snd.play('buy'); } }); } for (const g of s.gear || []) L.push({ ...C.gear[g], own: !!h.gear[g], buy: () => { h.gear[g] = 1; Snd.play('buy'); } }); return L; };
const zoomTo = z => { const h = here(); view = { x: h.x, y: h.y, z }; };
window.UI = {
  set,
  init() {
    base = mapBase(); applySet();
    ui.addEventListener('click', e => { const q = s => e.target.closest(s), s = q('[data-s]'), u = q('[data-u]'), b = q('[data-i]'); if (b) return UI.buy(+b.dataset.i); if (s) { Snd.init(); const [k, v] = s.dataset.s.split(':'); if (k === 'w') G.hero.w = v; else { set[k] = +v; applySet(); } const c = ui.querySelector('.card'), y = c.scrollTop; UI.show('pause'); ui.querySelector('.card').scrollTop = y; Snd.play('coin'); return; } if (u) UI.act(u.dataset.u); });
    $('mini').onclick = () => { if (G.mode === 'play') UI.map(); }; $('menub').onclick = () => { $('menub').blur(); G.menu(); };
    const ps = new Map(); let gap = 0; ui.addEventListener('pointerdown', e => { if (e.target.id === 'big') { ps.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; e.target.setPointerCapture(e.pointerId); } });
    ui.addEventListener('pointermove', e => { const p = ps.get(e.pointerId); if (!p || !view) return; if (ps.size === 1) { view.x -= (e.clientX - p[0]) / view.z; view.y -= (e.clientY - p[1]) / view.z; } p[0] = e.clientX; p[1] = e.clientY; if (ps.size === 2) { const [a, b] = [...ps.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) view.z *= g / gap; gap = g; } });
    const drop = e => { ps.delete(e.pointerId); gap = 0; }; ui.addEventListener('pointerup', drop); ui.addEventListener('pointercancel', drop); ui.addEventListener('wheel', e => { if (view && e.target.id === 'big') view.z *= Math.exp(-e.deltaY * .0012); }, { passive: true });
    if (!G.touch) return; const pad = $('pad'), nub = $('nub'); let id = null, ox, oy; const end = e => { if (e.pointerId !== id) return; id = null; G.stick = null; nub.style.cssText = ''; };
    pad.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; pad.setPointerCapture(id); const r = pad.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; nub.style.left = ox - r.left + 'px'; nub.style.top = oy - r.top + 'px'; G.stick = { x: 0, y: 0 }; });
    pad.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const x = e.clientX - ox, y = e.clientY - oy, L = Math.hypot(x, y), m = Math.min(L, 46), a = Math.atan2(y, x); nub.style.setProperty('--x', Math.cos(a) * m + 'px'); nub.style.setProperty('--y', Math.sin(a) * m + 'px'); G.stick = L < 7 ? { x: 0, y: 0 } : { x: Math.cos(a) * m / 46, y: Math.sin(a) * m / 46 }; }); pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    for (const b of document.querySelectorAll('#touch [data-a]')) { b.addEventListener('pointerdown', e => { e.preventDefault(); if (G.mode === 'play') G[b.dataset.a](); }); const up = () => { if (b.dataset.a === 'action') G.held = 0; }; for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, up); }
  },
  show(v) { shown = v; if (v !== 'map') view = null; ui.className = v ? 'on' + (v === 'title' ? '' : ' dim') : ''; ui.innerHTML = v ? V[v]() : ''; G.held = 0; if (v) { G.keys = {}; G.stick = null; } const b = ui.querySelector('.go'); if (b && !G.touch && v !== 'map') b.focus(); },
  act(a) {
    Snd.init(); if (a === 'new') { if (G.hasSave() && shown === 'title' && !UI.sure) { UI.sure = 1; ui.querySelector('[data-u=new]').textContent = 'Erase save and start?'; return; } UI.sure = 0; G.start(false); } else if (a === 'cont') G.start(true); else if (a === 'help') UI.show('help'); else if (a === 'menu') UI.show('pause'); else if (a === 'map') UI.map();
    else if (a === 'title') { UI.sure = 0; if (G.mode !== 'title') G.save(); G.mode = 'title'; UI.show('title'); } else if (a === 'resume') { G.mode = 'play'; UI.show(null); if (document.activeElement) document.activeElement.blur(); } else if (a === 'revive') G.revive(); else if (a === 'find') zoomTo(Math.max(view.z, .13)); else if (a === 'zi') view.z *= 1.4; else if (a === 'zo') view.z /= 1.4;
  },
  key(e) { if (G.mode === 'shop' && /^Digit[1-9]$/.test(e.code)) return UI.buy(+e.code[5] - 1); if (e.code === 'Escape' && ['pause', 'map', 'shop'].includes(G.mode)) shown === 'help' ? UI.show('pause') : UI.act('resume'); },
  map() { G.mode = 'map'; UI.show('map'); zoomTo(Math.max(.1, Math.min(innerWidth, innerHeight * 1.6) / 7500)); big(); },
  shop(id) { shopId = id; const s = C.shops[id], L = items(id), h = G.hero; UI.show(null); ui.className = 'on dim'; shown = 'shop'; ui.innerHTML = `<section class="card"><div class="shoph"><h2>${s.n}</h2><b>${h.coins}k</b></div>${L.map((o, i) => `<button class="item" data-i="${i}" ${o.own || h.coins < o.p ? 'disabled' : ''}><em>${o.i}</em><div>${o.n}<span>${o.d}</span></div><b class="p">${o.own ? 'Owned' : o.p + 'k'}</b></button>`).join('')}<div class="acts">${btn('resume', 'Leave')}</div></section>`; },
  buy(i) { const o = items(shopId)[i], h = G.hero; if (!o || o.own) return; if (h.coins < o.p) { Snd.play('no'); return; } h.coins -= o.p; o.buy(); G.save(); UI.shop(shopId); },
  toast(t, s = 2) { const e = $('toast'); e.textContent = t; e.className = 'on'; toastT = s; }, fade() { const f = $('fade'); f.className = ''; void f.offsetWidth; f.className = 'on'; },
  tick(dt) {
    if (G.mode === 'map') big(); if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = ''; const on = G.mode !== 'title'; put($('hud'), 'hidden', !on || G.mode === 'map'); put($('touch'), 'hidden', !(G.touch && G.mode === 'play')); if (!on) return; const h = G.hero, m = G.maxHp;
    $('hp').style.transform = `scaleX(${Math.max(0, h.hp / m)})`; $('en').style.transform = `scaleX(${h.en / 100})`; $('xp').style.transform = `scaleX(${h.xp / G._.need(h.lvl)})`; put($('hpt'), 'textContent', `${Math.ceil(h.hp)} / ${m}`); put($('lv'), 'textContent', String(h.lvl)); put($('coins'), 'textContent', h.coins + 'k'); put($('wpn'), 'textContent', C.weapons[h.w].n);
    const b = Object.entries(h.buffs).map(([k, v]) => `<span>${BN[k]} ${Math.ceil(v)}s</span>`).join(''); if ($('buffs').dataset.v !== b) { $('buffs').dataset.v = b; $('buffs').innerHTML = b; }
    if (G.touch) { const a = document.querySelector('.tb.a'), v = G.verb(); put(a, 'textContent', v); a.classList.toggle('go2', v !== 'Hit'); }
    put($('boss'), 'hidden', !(G.boss && G.boss.st !== 'idle' && G.sc === 'park')); if (G.boss) $('bosshp').style.transform = `scaleX(${Math.max(0, G.boss.hp / G.boss.max)})`;
    if ((wt -= dt) <= 0) { wt = .4; where = near(); put($('where'), 'textContent', where); } if ((mt -= dt) > 0) return; mt = .05; mini();
    const s = G.kids.filter(k => k.st === 'safe').length, f = G.kids.filter(k => k.st === 'follow').length; put($('goal'), 'textContent', G.boss ? 'Stop the singing' : G.won ? 'Sala is safe' : f ? `${f} kid${f > 1 ? 's' : ''} with you` : `Kids safe ${s}/6`);
  },
};
})();
