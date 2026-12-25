// World: turns map data into a collision grid, painted ground and extruded buildings.
(() => {
const CS = 8;            // collision cell size in px
const PHONE = matchMedia('(pointer:coarse)').matches;
const RS = PHONE ? 1.2 : 1.5; // resolution of cached art
const CH = 512;          // ground chunk size
const ST = 32;           // building strip width used for depth sorting
const K = { GRASS: 0, ROAD: 1, PATH: 2, WATER: 3, BLD: 4, PITCH: 5 };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const bbox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const area = p => { let s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const inPoly = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
const trace = (c, p, close = true) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };

class World {
  constructor(d, opt = {}) {
    Object.assign(this, { d, w: d.w, h: d.h, indoor: !!opt.indoor, name: opt.name || '' });
    this.gw = Math.ceil(this.w / CS); this.gh = Math.ceil(this.h / CS);
    this.grid = new Uint8Array(this.gw * this.gh);
    this.chunks = new Map(); this.props = []; this.cols = new Map(); this.lights = [];
    const l = k => d[k] || [];
    for (const k of ['roads', 'paths']) for (const r of l(k)) { r.b = bbox(r.p); }
    for (const k of ['parks', 'forest', 'water', 'pitches', 'pools', 'tracks', 'plazas']) l(k).forEach(p => p.b = bbox(p));
    for (const k of ['tracks', 'pitches']) l(k).forEach(p => this.fill(p, K.PITCH));
    l('paths').forEach(r => this.line(r.p, r.w, K.PATH));
    l('roads').forEach(r => this.line(r.p, r.w, K.ROAD));
    l('water').forEach(p => this.fill(p, K.WATER)); l('pools').forEach(p => this.fill(p, K.WATER));
    l('paths').forEach(r => r.br && this.line(r.p, r.w + 8, K.PATH));
    l('roads').forEach(r => r.br && this.line(r.p, r.w + 40, K.ROAD));
    this.blds = l('buildings').map(b => this.addBuilding(b));
  }
  // ---- grid
  fill(p, v) {
    const [, y0, , y1] = bbox(p), n = p.length;
    for (let gy = Math.max(0, y0 / CS | 0); gy <= Math.min(this.gh - 1, y1 / CS); gy++) {
      const y = gy * CS + CS / 2, xs = [];
      for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let gx = Math.max(0, Math.round(xs[i] / CS)); gx < Math.min(this.gw, Math.round(xs[i + 1] / CS)); gx++) this.grid[gy * this.gw + gx] = v;
    }
  }
  line(p, w, v) {
    const r = w / 2;
    for (let i = 0; i + 1 < p.length; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
      for (let gy = Math.max(0, (Math.min(ay, by) - r) / CS | 0); gy <= Math.min(this.gh - 1, (Math.max(ay, by) + r) / CS); gy++)
        for (let gx = Math.max(0, (Math.min(ax, bx) - r) / CS | 0); gx <= Math.min(this.gw - 1, (Math.max(ax, bx) + r) / CS); gx++) {
          const x = gx * CS + 4, y = gy * CS + 4, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
          if ((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 < r * r) this.grid[gy * this.gw + gx] = v;
        }
    }
  }
  kind(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? K.BLD : this.grid[(y / CS | 0) * this.gw + (x / CS | 0)]; }
  blocked(x, y) { const m = this.indoor ? 4 : 50; if (x < m || y < m || x > this.w - m || y > this.h - m) return true; const k = this.kind(x, y); return k === K.WATER || k === K.BLD; }
  free(x, y, r = 9) { return !(this.blocked(x - r, y - r * .6) || this.blocked(x + r, y - r * .6) || this.blocked(x - r, y + r * .6) || this.blocked(x + r, y + r * .6)); }
  los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 12); for (let i = 1; i < n; i++) if (!this.free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 8)) return false; return true; }
  computeReach(x, y) {
    const R = this.reach = new Uint8Array(this.grid.length), w = this.gw, q = [(y / CS | 0) * w + (x / CS | 0)]; R[q[0]] = 1;
    while (q.length) { const i = q.pop(), gx = i % w, gy = i / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = gx + a, ny = gy + b, j = ny * w + nx; if (nx < 0 || ny < 0 || nx >= w || ny >= this.gh || R[j]) continue; if (this.free(nx * CS + 4, ny * CS + 4, 9)) { R[j] = 1; q.push(j); } } }
  }
  // Where a zombie can walk: the reachable cells minus those taken up by trunks, lamps and parked bikes.
  computeNav() { const N = this.nav = this.reach.slice(); for (const l of this.cols.values()) for (const c of l) { const m = c.r + 8; for (let gy = (c.y - m) / CS | 0; gy <= (c.y + m) / CS; gy++) for (let gx = (c.x - m) / CS | 0; gx <= (c.x + m) / CS; gx++) if (Math.hypot(gx * CS + 4 - c.x, gy * CS + 4 - c.y) < m) N[gy * this.gw + gx] = 0; } }
  reachable(x, y) { return x > 0 && y > 0 && x < this.w && y < this.h && !!this.reach[(y / CS | 0) * this.gw + (x / CS | 0)]; }
  nearest(x, y, clear = 22) {
    for (let r = 0; r < 1400; r += 10) for (let a = 0, n = Math.max(1, r / 5 | 0); a < n; a++) { const t = a / n * 6.283 + 1.57, px = x + Math.cos(t) * r, py = y + Math.sin(t) * r; if (this.reachable(px, py) && this.free(px, py, clear)) return [px, py]; }
    return [x, y];
  }
  // Which way the street front runs beside a point: the camera-facing edge direction of the nearest building.
  slant(x, y) {
    let bd = 1e9, a = -.47; for (const B of this.blds) { if (B.k === 'store' || B.k === 'lobby' || x < B.x0 - 500 || x > B.x1 + 500 || y < B.y0 - 500 || y > B.y1 + 500) continue; let d = 1e9, L = 0, t = 0; const p = B.p, n = p.length;
      for (let i = 0; i < n; i++) { const u = p[i], v = p[(i + 1) % n], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy), k = Math.max(0, Math.min(1, ((x - u[0]) * dx + (y - u[1]) * dy) / (l * l || 1))); d = Math.min(d, Math.hypot(x - u[0] - dx * k, y - u[1] - dy * k)); if (Math.abs(dy) < Math.abs(dx) * .72 && l > L) { L = l; t = Math.atan(dy / dx); } }
      if (inPoly(x, y, p)) d = 0; if (L && d < bd) { bd = d; a = t; } }
    return a;
  }
  // A plot for a shop building turned by angle a. It may push back into a wall, but its front must be open, off the road and in view.
  lot(x, y, taken) {
    const a = this.slant(x, y), { ux, uy, bx, by } = Stores.axes(a), hw = Stores.HW, D = Stores.D, U = [-hw, -hw / 2, 0, hw / 2, hw], E = a <= 0 ? -hw : hw;
    const road = (px, py) => { const n = Math.hypot(px - x, py - y) / 16 | 0; for (let i = 1; i < n; i++) if (this.kind(x + (px - x) * i / n, y + (py - y) * i / n) === K.ROAD) return true; return false; };
    const edge = [...Array(12)].map((_, i) => [ux * (-hw + hw * 2 * i / 11), uy * (-hw + hw * 2 * i / 11)]).concat([.33, .66, 1].map(k => [ux * E + bx * D * k, uy * E + by * D * k]));
    const cover = (px, py) => this.blds.some(B => B.x1 > px - 130 && B.x0 < px + 130 && B.y1 > py - 130 && B.y0 - B.top < py + 90 && edge.some(([ex, ey]) => { const X = px + ex, Y = py + ey, s = B.strips[(X - B.x0) / ST | 0]; return X >= B.x0 && s && s.y > Y + 1 && s.y0 < Y - 4; }));
    const ok = (px, py) => this.reachable(px - bx * 28, py - by * 28) && !taken.some(q => Math.abs(q[0] - px) < 185 && Math.abs(q[1] - py) < (q[2] || 215))
      && U.every(u => { const X = px + ux * u, Y = py + uy * u; return [10, 28].every(o => !this.blocked(X - bx * o, Y - by * o)) && [-3, 10, 40, 70].every(b => { const k = this.kind(X + bx * b, Y + by * b); return k === K.GRASS || k === K.BLD && b > 0; }); }) && !cover(px, py);
    let best = null, cost = 1400; // crossing a road counts as an extra 20 m, standing clear of any wall as 6 m
    for (let r = 0; r < cost; r += 8) for (let i = 0, n = Math.max(1, r / 6 | 0); i < n; i++) { const t = i / n * 6.283 + 1.57, px = Math.round(x + Math.cos(t) * r), py = Math.round(y + Math.sin(t) * r); if (!ok(px, py)) continue; const c = r + (road(px, py) ? 200 : 0) + (this.kind(px + bx * (D + 8), py + by * (D + 8)) === K.BLD ? 0 : 60); if (c < cost) { cost = c; best = [px, py]; } }
    best = best || [x, y]; best.a = a; return best;
  }
  move(e, dx, dy, r = 9) {
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6) || 1; dx /= n; dy /= n;
    for (let i = 0; i < n; i++) {
      const ox = e.x, oy = e.y;
      if (this.free(e.x + dx, e.y + dy, r)) { e.x += dx; e.y += dy; }
      else {
        const L = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        for (const o of [.6, -.6, 1.1, -1.1, 1.5, -1.5]) { const s = L * Math.cos(o) * 1.0 + .05, x = e.x + Math.cos(a + o) * s, y = e.y + Math.sin(a + o) * s; if (this.free(x, y, r)) { e.x = x; e.y = y; break; } }
      }
      this.eachCol(e.x, e.y, c => { const X = e.x - c.x, Y = e.y - c.y, D = Math.hypot(X, Y) || 1, m = c.r + r * .8; if (D < m) { const tx = -Y / D, ty = X / D, sl = (dx * tx + dy * ty >= 0 ? 1 : -1) * Math.hypot(dx, dy) * .7, x = c.x + X / D * m + tx * sl, y = c.y + Y / D * m + ty * sl; if (this.free(x, y, r)) { e.x = x; e.y = y; } else if (this.free(ox, oy, r)) { e.x = ox; e.y = oy; } } });
    }
  }
  addCol(x, y, r) { const k = (x >> 6) + ',' + (y >> 6); (this.cols.get(k) || this.cols.set(k, []).get(k)).push({ x, y, r }); }
  eachCol(x, y, f) { const X = x >> 6, Y = y >> 6; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = this.cols.get((X + a) + ',' + (Y + b)); if (l) l.forEach(f); } }
  solid(x, y, rx, ry) { const p = []; for (let i = 0; i < 12; i++) p.push([x + Math.cos(i * Math.PI / 6) * rx, y + Math.sin(i * Math.PI / 6) * ry]); this.fill(p, K.BLD); }
  addProp(p) { this.props.push(p); if (p.r) this.addCol(p.x, p.y, p.r); return p; }
  index() { this.pg = new Map(); for (const p of this.props) { const k = (p.x >> 8) + ',' + (p.y >> 8); (this.pg.get(k) || this.pg.set(k, []).get(k)).push(p); } }
  visibleProps(x0, y0, x1, y1, f) { for (let a = x0 >> 8; a <= x1 >> 8; a++) for (let b = y0 >> 8; b <= y1 >> 8; b++) { const l = this.pg.get(a + ',' + b); if (l) l.forEach(f); } }
  // ---- buildings
  addBuilding(b) {
    if (area(b.p) < 0) b.p = b.p.slice().reverse(); // clockwise on screen: outward normal = (dy,-dx)
    if (!b.ghost) this.fill(b.p, K.BLD);
    const [x0, y0, x1, y1] = bbox(b.p), top = b.h + 26, B = { ...b, x0, y0, x1, y1, top, img: null, strips: [] };
    for (let x = x0; x < x1; x += ST) {
      let my = -1e9, mn = 1e9; const n = b.p.length, e = Math.min(x + ST, x1);
      for (let i = 0; i < n; i++) { const p = b.p[i], q = b.p[(i + 1) % n], a = Math.max(x, Math.min(p[0], q[0])), c = Math.min(e, Math.max(p[0], q[0])); if (a > c) continue; for (const X of [a, c]) { const Y = p[0] === q[0] ? p[1] : p[1] + (X - p[0]) / (q[0] - p[0]) * (q[1] - p[1]); my = Math.max(my, Y); mn = Math.min(mn, Y); } }
      B.strips.push({ x, w: e - x, y: my, y0: mn - b.h });
    }
    return B;
  }
  hidden(x, y) { return this.blds.some(B => x > B.x0 && x < B.x1 && y > B.y0 - B.top && y < B.y1 && B.strips.some(s => x >= s.x && x < s.x + s.w && y > s.y0 + 6 && y < s.y)); }
  bldImage(B) {
    if (B.img) { const L = this.lru; if (L[L.length - 1] !== B) { L.splice(L.indexOf(B), 1); L.push(B); } return B.img; }
    const cv = canvas((B.x1 - B.x0 + 4) * RS, (B.y1 - B.y0 + B.top + 4) * RS), c = cv.getContext('2d');
    c.scale(RS, RS); c.translate(-B.x0 + 2, -B.y0 + B.top);
    Art.building(c, B, rng(B.x0 * 7 + B.y0));
    const L = this.lru = this.lru || []; L.push(B); this.px = (this.px || 0) + cv.width * cv.height;
    while (this.px > (PHONE ? 16e6 : 32e6) && L.length > 4) { const o = L.shift(); this.px -= o.img.width * o.img.height; o.img.width = 0; o.img = null; }
    return B.img = cv;
  }
  drawStrip(c, B, s) {
    const im = this.bldImage(B), sx = (s.x - B.x0 + 2) * RS, H = s.y - B.y0 + B.top + 2;
    c.drawImage(im, sx, 0, Math.min(im.width - sx, (s.w + .7) * RS), H * RS, s.x, B.y0 - B.top, s.w + .7, H);
  }
  // ---- ground
  ground(cx, cy) {
    const k = cx + ',' + cy; let g = this.chunks.get(k);
    if (g) { this.chunks.delete(k); this.chunks.set(k, g); return g; }
    g = canvas((CH + 4) * RS, (CH + 4) * RS); const c = g.getContext('2d');
    c.scale(RS, RS); c.translate(2 - cx * CH, 2 - cy * CH);
    this.indoor ? this.paintFloor(c, cx * CH, cy * CH) : this.paintGround(c, cx * CH, cy * CH);
    this.chunks.set(k, g); if (this.chunks.size > (PHONE ? 24 : 40)) this.chunks.delete(this.chunks.keys().next().value);
    return g;
  }
  paintGround(c, X, Y) {
    const d = this.d, vis = b => b[0] < X + CH + 140 && b[1] < Y + CH + 140 && b[2] > X - 140 && b[3] > Y - 140;
    const R = rng(X * 31 + Y * 17 + 5);
    c.lineJoin = c.lineCap = 'round';
    c.fillStyle = '#7fae4e'; c.fillRect(X - 4, Y - 4, CH + 8, CH + 8);
    for (const p of d.forest) if (vis(p.b)) { trace(c, p); c.fillStyle = '#578b43'; c.fill(); }
    for (const p of d.parks) if (vis(p.b)) { trace(c, p); c.fillStyle = '#8cc152'; c.fill(); }
    // mottled grass
    for (let i = 0; i < 26; i++) { c.fillStyle = R() < .5 ? 'rgba(255,245,150,.07)' : 'rgba(20,80,40,.07)'; c.beginPath(); c.ellipse(X + 90 + R() * (CH - 180), Y + 45 + R() * (CH - 90), 25 + R() * 62, 12 + R() * 30, 0, 0, 7); c.fill(); }
    c.lineWidth = 1.4;
    for (let i = 0; i < 240; i++) { const x = X + R() * CH, y = Y + R() * CH; c.strokeStyle = R() < .5 ? 'rgba(40,95,40,.4)' : 'rgba(200,230,120,.45)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 5); c.moveTo(x + 2, y); c.lineTo(x + 4, y - 5); c.stroke(); }
    for (let i = 0; i < 14; i++) { const x = X + R() * CH, y = Y + R() * CH; c.fillStyle = ['#fff', '#ffe27a', '#ffb3cf'][R() * 3 | 0]; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(x + R() * 16, y + R() * 10, 1.6, 0, 7); c.fill(); } }
    // paved lots under buildings
    for (const b of this.blds) if (vis([b.x0, b.y0, b.x1, b.y1])) {
      trace(c, b.p); const v = b.k === 'villa';
      c.lineWidth = v ? 34 : 90; c.strokeStyle = b.k === 'school' ? '#d8cdb6' : b.k === 'shell' ? '#b5a184' : v ? '#cdbfa4' : '#cfc8bb'; c.stroke();
    }
    for (const p of d.tracks) if (vis(p.b)) { trace(c, p); c.fillStyle = '#c4573f'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.6)'; for (const w of [28, 56, 84]) { c.lineWidth = w; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke(); c.lineWidth = w - 3; c.strokeStyle = '#c4573f'; c.stroke(); } c.restore(); }
    for (const p of d.pitches) if (vis(p.b)) { trace(c, p); const big = (p.b[2] - p.b[0]) > 420; c.fillStyle = big ? '#5f9f3f' : '#3f86a5'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
    for (const p of d.beds || []) { const b = bbox(p); if (vis(b)) { trace(c, p); c.lineWidth = 12; c.strokeStyle = '#e9e2d3'; c.stroke(); c.fillStyle = '#5f9d47'; c.fill(); c.save(); c.clip(); c.strokeStyle = '#e4dccb'; c.lineWidth = 9; c.beginPath(); for (let y = b[1]; y < b[3]; y += 44) { c.moveTo(b[0] - 10, y); c.bezierCurveTo(b[0] + 50, y + 44, b[2] - 60, y - 30, b[2] + 10, y + 22); } c.stroke(); c.restore(); } }
    // sidewalks
    for (const r of d.roads) if (vis(r.b)) { trace(c, r.p, false); c.lineWidth = r.w + 68; c.strokeStyle = '#a89f91'; c.stroke(); }
    for (const r of d.roads) if (vis(r.b)) { trace(c, r.p, false); c.lineWidth = r.w + 62; c.strokeStyle = '#d6cfc1'; c.stroke(); }
    const paths = l => { for (const r of l) { trace(c, r.p, false); c.lineWidth = r.w + 5; c.strokeStyle = '#9d9788'; c.stroke(); } for (const r of l) { trace(c, r.p, false); c.lineWidth = r.w; c.strokeStyle = r.c === 'cycleway' ? '#b9685a' : '#dcd7cb'; c.stroke(); if (r.c === 'steps') { c.lineCap = 'butt'; c.setLineDash([4, 8]); c.lineWidth = r.w - 4; c.strokeStyle = '#aaa394'; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; } } };
    paths(d.paths.filter(r => vis(r.b)));
    for (const p of d.plazas) if (vis(p.b)) { trace(c, p); c.lineWidth = 6; c.strokeStyle = '#a89f91'; c.stroke(); c.fillStyle = '#d9d3c8'; c.fill(); c.save(); c.clip(); c.lineWidth = 9; c.strokeStyle = 'rgba(120,112,125,.35)'; const [x, y] = d.places.beso; for (const r of [120, 205]) { c.beginPath(); c.ellipse(x, y, r, r * .55, 0, 0, 7); c.stroke(); } c.restore(); }
    // paver joints on every light surface
    this.pavers(c, X, Y);
    // water
    for (const p of d.water) if (vis(p.b)) {
      trace(c, p); c.lineWidth = 26; c.strokeStyle = '#6f9a48'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#8b7a56'; c.stroke();
      c.fillStyle = '#2f7486'; c.fill(); c.save(); c.clip();
      c.lineWidth = 46; c.strokeStyle = 'rgba(16,50,66,.35)'; c.stroke(); c.lineWidth = 14; c.strokeStyle = 'rgba(16,40,50,.4)'; c.stroke();
      for (let i = 0; i < 34; i++) { const x = X + R() * CH, y = Y + R() * CH; c.strokeStyle = 'rgba(190,235,235,.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 4, x + 24 + R() * 20, y); c.stroke(); }
      for (let i = 0; i < 5; i++) { const x = X + R() * CH, y = Y + R() * CH; for (let j = 0; j < 4; j++) { c.fillStyle = '#4f9a55'; c.beginPath(); c.ellipse(x + R() * 44, y + R() * 26, 9, 6, 0, .4, 6); c.fill(); } }
      c.restore();
    }
    for (const p of d.pools) if (vis(p.b)) { trace(c, p); c.lineWidth = 16; c.strokeStyle = '#efe9dc'; c.stroke(); c.fillStyle = '#4cc3dc'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); }
    // bridges
    const br = d.roads.filter(r => r.br && vis(r.b));
    c.lineCap = 'butt';
    for (const r of br) { c.save(); c.translate(0, 16); trace(c, r.p, false); c.lineWidth = r.w + 54; c.strokeStyle = 'rgba(10,25,35,.4)'; c.stroke(); c.restore(); }
    for (const r of br) { trace(c, r.p, false); c.lineWidth = r.w + 54; c.strokeStyle = '#efe8da'; c.stroke(); c.lineWidth = r.w + 42; c.strokeStyle = '#c9c1b2'; c.stroke(); }
    paths(d.paths.filter(r => r.br && vis(r.b)));
    c.lineCap = 'round';
    // asphalt
    const rd = d.roads.filter(r => vis(r.b));
    for (const r of rd) { trace(c, r.p, false); c.lineWidth = r.w + 6; c.strokeStyle = '#eee7d8'; c.stroke(); }
    for (const r of rd) { trace(c, r.p, false); c.lineWidth = r.w; c.strokeStyle = '#5f6068'; c.stroke(); }
    c.lineCap = 'butt';
    for (const r of rd) if (r.w >= 80) {
      c.setLineDash([26, 30]); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.6)';
      if (r.w > 100) for (const o of [-1, 1]) { c.save(); trace(c, off(r.p, o * r.w / 6), false); c.stroke(); c.restore(); }
      else { trace(c, r.p, false); c.strokeStyle = 'rgba(255,214,102,.75)'; c.stroke(); }
      c.setLineDash([]);
    }
    for (let i = 0; i < 300; i++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; c.fillRect(X + R() * CH, Y + R() * CH, 3, 2); }
    // fallen leaves + shadows
    for (const b of this.blds) if (vis([b.x0, b.y0, b.x1, b.y1])) { c.save(); c.translate(b.h * .34, 7); trace(c, b.p); c.fillStyle = 'rgba(24,22,50,.26)'; c.fill(); c.translate(-b.h * .17, -3); c.fill(); c.restore(); }
    this.visibleProps(X - 100, Y - 100, X + CH + 100, Y + CH + 100, p => { if (p.sh) { c.fillStyle = 'rgba(24,30,50,.24)'; c.beginPath(); c.ellipse(p.x + p.sh * .35, p.y + 3, p.sh, p.sh * .5, 0, 0, 7); c.fill(); } });
  }
  pavers(c, X, Y) {
    c.save(); c.beginPath();
    for (let gy = Y / CS - 1; gy <= (Y + CH) / CS; gy++) for (let gx = X / CS - 1; gx <= (X + CH) / CS; gx++) if (gx >= 0 && gy >= 0 && gx < this.gw && gy < this.gh && this.grid[gy * this.gw + gx] === K.PATH) c.rect(gx * CS, gy * CS, CS, CS);
    c.clip(); c.strokeStyle = 'rgba(110,100,85,.2)'; c.lineWidth = 1; c.beginPath();
    for (let y = Y; y < Y + CH; y += 10) { c.moveTo(X, y); c.lineTo(X + CH, y); for (let x = X + (y / 10 % 2) * 10; x < X + CH; x += 20) { c.moveTo(x, y); c.lineTo(x, y + 10); } }
    c.stroke(); c.restore();
  }
  paintFloor(c, X, Y) {
    c.fillStyle = '#e9e2d6'; c.fillRect(X - 4, Y - 4, CH + 8, CH + 8);
    for (let y = Y - Y % 64; y < Y + CH; y += 64) for (let x = X - X % 64; x < X + CH; x += 64) { if ((x / 64 + y / 64) % 2) { c.fillStyle = '#ddd4c5'; c.fillRect(x, y, 64, 64); } }
    for (const z of this.d.zones || []) { c.fillStyle = z.c; c.fillRect(z.x, z.y, z.w, z.h); c.strokeStyle = 'rgba(60,40,30,.12)'; c.lineWidth = 1; c.beginPath(); for (let x = z.x; x <= z.x + z.w; x += z.t || 32) { c.moveTo(x, z.y); c.lineTo(x, z.y + z.h); } for (let y = z.y; y <= z.y + z.h; y += z.t || 32) { c.moveTo(z.x, y); c.lineTo(z.x + z.w, y); } c.stroke(); }
    for (const z of this.d.zones || []) if (z.s) { c.fillStyle = 'rgba(60,45,40,.24)'; c.font = '800 44px "Segoe UI",Arial'; c.textAlign = 'center'; c.fillText(z.s, z.x + z.w / 2, z.y + z.h - 24); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 9; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(X + i * 200 + 90, Y); c.lineTo(X + i * 200 - 80, Y + CH); c.stroke(); }
    for (const b of this.blds) { c.fillStyle = 'rgba(40,30,50,.2)'; c.save(); c.translate(b.h * .22, 6); trace(c, b.p); c.fill(); c.restore(); }
  }
}
const off = (p, o) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / L * o, q[1] + (b[0] - a[0]) / L * o]; });

// Flow field: zombies follow this towards the hero around walls, water, trees and parked bikes.
// It works on the collision grid itself, so any gap a zombie fits through counts as a way.
class Flow {
  constructor(n = 288, s = CS) { this.n = n; this.s = s; this.dist = new Uint16Array(n * n); this.q = new Int32Array(n * n); this.ox = this.oy = 0; }
  compute(w, x, y) {
    this.w = w; const { n, s, dist, q } = this, h = n >> 1, nav = w.nav; this.ox = (x / s | 0) - h; this.oy = (y / s | 0) - h; dist.fill(65535);
    let a = 0, b = 0; const c = this.close(x, y, 6, (gx, gy) => nav[gy * w.gw + gx] ? 1 : 0); if (!c) return; dist[c[1] * n + c[0]] = 0; q[b++] = c[1] * n + c[0];
    while (a < b) {
      const i = q[a++], cx = i % n, cy = i / n | 0, d = dist[i] + 1;
      for (let k = 0; k < 4; k++) { const nx = cx + (k === 0) - (k === 1), ny = cy + (k === 2) - (k === 3), gx = nx + this.ox, gy = ny + this.oy; if (nx < 0 || ny < 0 || nx >= n || ny >= n || gx < 0 || gy < 0 || gx >= w.gw || gy >= w.gh) continue; const j = ny * n + nx; if (dist[j] !== 65535 || !nav[gy * w.gw + gx]) continue; dist[j] = d; q[b++] = j; }
    }
  }
  // Closest cell to a point that passes the test, as [column, row] of this field.
  close(x, y, r, test) {
    const { n, s } = this, cx = (x / s | 0) - this.ox, cy = (y / s | 0) - this.oy; let best = null, bd = 1e9;
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const nx = cx + a, ny = cy + b, gx = nx + this.ox, gy = ny + this.oy; if (nx < 0 || ny < 0 || nx >= n || ny >= n || gx < 0 || gy < 0 || gx >= this.w.gw || gy >= this.w.gh) continue; const d = Math.hypot((gx + .5) * s - x, (gy + .5) * s - y); if (d < bd && test(gx, gy, nx, ny)) { bd = d; best = [nx, ny]; } }
    return best;
  }
  // Heading for a walker e. It keeps to one waypoint until it gets there, otherwise two equally good ways make it dither in a corner.
  dir(x, y, e = {}) {
    let p = e.way; if (!p || --p[2] < 0 || Math.hypot(p[0] - x, p[1] - y) < 2.5) p = e.way = this.next(x, y);
    return p ? Math.atan2(p[1] - y, p[0] - x) : null;
  }
  next(x, y) {
    const { n, s, dist } = this, at = (a, b) => a < 0 || b < 0 || a >= n || b >= n ? 65535 : dist[b * n + a], X = a => (a + this.ox + .5) * s, Y = b => (b + this.oy + .5) * s;
    let cx = (x / s | 0) - this.ox, cy = (y / s | 0) - this.oy; if (cx < 0 || cy < 0 || cx >= n || cy >= n) return null;
    if (at(cx, cy) === 65535) { const c = this.close(x, y, 6, (gx, gy, a, b) => at(a, b) < 65535); return c && [X(c[0]), Y(c[1]), 20]; } // pushed off the way: step back onto it
    // look a few steps down the way and head for the furthest one in a straight line; in a tight corner, centre up first
    let tx = X(cx), ty = Y(cy);
    for (let i = 0; i < 9; i++) {
      let best = at(cx, cy), bx = 0, by = 0; if (!best) break;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const v = at(cx + a, cy + b); if (v < best && !(a && b && (at(cx + a, cy) === 65535 || at(cx, cy + b) === 65535))) { best = v; bx = a; by = b; } }
      cx += bx; cy += by; if (!this.open(x, y, X(cx), Y(cy))) { if (!i && Math.hypot(tx - x, ty - y) < 1) { tx = X(cx); ty = Y(cy); } break; } tx = X(cx); ty = Y(cy);
    }
    return Math.hypot(tx - x, ty - y) > .5 ? [tx, ty, 90] : null;
  }
  open(x0, y0, x1, y1) { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3); for (let i = 1; i <= m; i++) { const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m; if (!this.w.free(x, y, 9) || !this.w.nav[(y / CS | 0) * this.w.gw + (x / CS | 0)]) return false; } return true; }
}
Object.assign(window, { World, Flow, WU: { K, CS, RS, CH, ST, rng, bbox, canvas, area, inPoly, trace, off } });
})();
