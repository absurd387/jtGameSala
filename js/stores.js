// Stores: shop and bank buildings, one front per kind of business.
// Emblems are original drawings in each brand's colours, not copies of the real logos.
(() => {
const { RS, canvas, rng } = WU, { rr, INK, FONT, TAU, shade } = Art;
const W = 184, D = 56; // front width and depth on the ground
const HT = { bank: 116, resto: 100, coffee: 96 }, high = k => HT[k] || 92;
const box = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); };
const line = (c, s, w, ...p) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
const text = (c, t, x, y, px, f, max, al = 'center') => { c.font = `800 ${px}px ${FONT}`; while (max && px > 8 && c.measureText(t).width > max) c.font = `800 ${--px}px ${FONT}`; c.fillStyle = f; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const cup = (c, f, y = 0) => { c.fillStyle = f; rr(c, -9, -5 + y, 15, 13, 4); c.fill(); c.strokeStyle = f; c.lineWidth = 2.6; c.beginPath(); c.arc(7, 0 + y, 4, -1.5, 1.5); c.stroke(); };

// ---------- emblems, drawn in a circle of radius 20
const LOGO = {
  starbucks: c => { disc(c, 0, 0, 20, '#0b6b46'); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 16.5, 0, TAU); c.stroke(); cup(c, '#fff', 4); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.4 : 5.6; c.lineTo(-1.5 + Math.cos(a) * r, -8 + Math.sin(a) * r); } c.fill(); },
  highlands: c => { disc(c, 0, 0, 20, '#a8232b'); poly(c, '#fff', [-14, 5], [-5, -9], [0, -2], [5, -7], [14, 5]); line(c, '#fff', 2.4, [-12, 9], [12, 9]); line(c, '#fff', 2, [-7, 13], [7, 13]); },
  trungnguyen: c => { disc(c, 0, 0, 20, '#1f1512'); poly(c, '#d8a441', [0, -14], [11, 9], [0, 4], [-11, 9]); disc(c, 0, 12, 2.4, '#d8a441'); },
  ecoffee: c => { disc(c, 0, 0, 20, '#c8622a'); cup(c, '#fff', 3); text(c, 'E', -1.5, 4.5, 11, '#c8622a'); line(c, '#fff', 2, [-5, -6], [-3, -11]); line(c, '#fff', 2, [1, -6], [3, -11]); },
  cosmic: c => { disc(c, 0, 0, 20, '#4a3d8f'); disc(c, 0, 0, 8, '#ffd67d'); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, 0, 15, 5, -.4, 0, TAU); c.stroke(); },
  cubes: c => { disc(c, 0, 0, 20, '#33323b'); poly(c, '#fff', [0, -11], [10, -6], [0, -1], [-10, -6]); poly(c, '#c9ccd2', [-10, -4], [-1, 1], [-1, 12], [-10, 7]); poly(c, '#8d929c', [10, -4], [1, 1], [1, 12], [10, 7]); },
  familymart: c => { disc(c, 0, 0, 20, '#fff'); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.clip(); box(c, -20, -20, 40, 13, '#1a9a57'); box(c, -20, 7, 40, 13, '#1b7fc4'); c.restore(); disc(c, -5, -2, 1.9, INK); disc(c, 5, -2, 1.9, INK); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 5.5, .4, 2.74); c.stroke(); },
  seven: c => { disc(c, 0, 0, 20, '#fff'); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.clip(); box(c, -20, 10, 40, 4, '#ef7d22'); box(c, -20, 14, 40, 6, '#13805a'); c.restore(); poly(c, '#e2402f', [-10, -13], [11, -13], [11, -8], [2, 9], [-5, 9], [3, -7], [-10, -7]); },
  pharmacity: c => { disc(c, 0, 0, 20, '#1b63ae'); box(c, -4.5, -12, 9, 24, '#fff'); box(c, -12, -4.5, 24, 9, '#fff'); disc(c, 0, 0, 3.4, '#37b06a'); },
  lahaye: c => { disc(c, 0, 0, 20, '#20303f'); c.strokeStyle = '#d9b36a'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.stroke(); c.font = 'italic 700 17px Georgia,serif'; c.fillStyle = '#d9b36a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LH', 0, 1); },
  banhmi: c => { disc(c, 0, 0, 20, '#d9572f'); c.save(); c.rotate(-.5); c.fillStyle = '#f3c26b'; c.beginPath(); c.ellipse(0, 0, 14, 6.5, 0, 0, TAU); c.fill(); for (const x of [-7, 0, 7]) line(c, '#a86a2b', 2, [x - 2, -4], [x + 2, 3]); c.restore(); },
  quanan: c => { disc(c, 0, 0, 20, '#b8442f'); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 1, 11, 0, Math.PI); c.fill(); line(c, '#ffe27a', 2.2, [-3, 0], [6, -13]); line(c, '#ffe27a', 2.2, [2, 0], [11, -11]); },
  trisport: c => { disc(c, 0, 0, 20, '#2c6db5'); bikeAt(c, 0, 9, .5, '#fff', '#fff'); },
  runhub: c => { disc(c, 0, 0, 20, '#e4572e'); shoe(c, 0, 4, 1.15, '#fff'); for (const y of [-7, -2]) line(c, '#ffd9a0', 2, [-15, y], [-8, y]); },
  grocery: c => { disc(c, 0, 0, 20, '#4f9a3f'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, 10); c.quadraticCurveTo(-13, -11, 11, -11); c.quadraticCurveTo(11, 9, -9, 10); c.fill(); line(c, '#4f9a3f', 2, [-10, 12], [5, -5]); },
  tigit: c => { disc(c, 0, 0, 20, '#2f3a44'); c.strokeStyle = '#ffb52e'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.stroke(); disc(c, 0, 0, 3.4, '#ffb52e'); },
  vietcombank: c => { disc(c, 0, 0, 20, '#fff'); poly(c, '#0c7a43', [-13, -8], [-5, -8], [0, 4], [5, -8], [13, -8], [3, 13], [-3, 13]); poly(c, '#8cc63f', [-4, -11], [4, -11], [0, -2]); },
  vietinbank: c => { disc(c, 0, 0, 20, '#fff'); c.lineWidth = 5; c.strokeStyle = '#0f5a9c'; c.beginPath(); c.arc(0, 0, 12, 2.5, 6.6); c.stroke(); c.strokeStyle = '#d8232f'; c.beginPath(); c.arc(0, 0, 12, .55, 2.25); c.stroke(); box(c, -4, -4, 8, 8, '#d8232f'); },
  sacombank: c => { disc(c, 0, 0, 20, '#0f62ac'); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, -5, 6, -.3, Math.PI * .5, true); c.arc(0, 6, 6, -Math.PI / 2, Math.PI * .85); c.stroke(); },
  acb: c => { disc(c, 0, 0, 20, '#1d3f94'); text(c, 'ACB', 0, 1, 14, '#fff'); line(c, '#58b7e8', 2.4, [-11, 10], [11, 10]); line(c, '#58b7e8', 2.4, [-11, -9], [11, -9]); },
  shinhan: c => { disc(c, 0, 0, 20, '#1746a5'); disc(c, 0, 0, 13, '#fff'); poly(c, '#1746a5', [-12, 3], [0, -6], [12, -5], [2, 1], [5, 11], [-2, 4]); },
  vpbank: c => { disc(c, 0, 0, 20, '#fff'); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); c.fillStyle = i % 2 ? '#d8303a' : '#0b8a4b'; c.beginPath(); c.ellipse(0, -9, 4.6, 7.5, 0, 0, TAU); c.fill(); c.restore(); } disc(c, 0, 0, 3, '#fff'); },
  ncb: c => { disc(c, 0, 0, 20, '#fff'); poly(c, '#d8232f', [-12, 11], [-12, -11], [-5, -11], [-5, 11]); poly(c, '#17458f', [-5, -11], [2, -11], [12, 11], [5, 11]); poly(c, '#d8232f', [7, -11], [12, -11], [12, 2], [7, -7]); },
};
const shoe = (c, x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = f; c.beginPath(); c.moveTo(-9, -7); c.lineTo(-3, -7); c.quadraticCurveTo(0, -2, 8, -1); c.quadraticCurveTo(11, 0, 10, 3); c.lineTo(-10, 3); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-10, 2.4, 20, 2); c.restore(); };
const bikeAt = (c, x, y, s, f, t = '#23222a') => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = t; c.lineWidth = 2.6; for (const q of [-15, 15]) { c.beginPath(); c.arc(q, -10, 10, 0, TAU); c.stroke(); } c.lineJoin = 'round'; line(c, f, 3, [-15, -10], [-7, -26], [9, -26], [0, -10], [-15, -10]); line(c, f, 3, [-7, -26], [0, -10]); line(c, f, 3, [15, -10], [8, -31], [14, -33]); line(c, t, 3.4, [-12, -30], [-3, -30]); c.restore(); };
const moto = (c, x, y, f) => { c.save(); c.translate(x, y); for (const q of [-16, 16]) { disc(c, q, -8, 8, '#1f1e25'); disc(c, q, -8, 3.4, '#b9bec4'); } c.fillStyle = f; c.beginPath(); c.moveTo(-20, -17); c.lineTo(-3, -19); c.lineTo(4, -25); c.lineTo(12, -24); c.lineTo(14, -14); c.lineTo(-8, -9); c.closePath(); c.fill(); box(c, -19, -21, 17, 4, '#23222a'); line(c, '#9aa1a8', 2.4, [16, -9], [9, -31], [4, -32]); c.restore(); };
const plant = (c, x, y = 0) => { box(c, x - 6, y - 11, 12, 11, '#b98258'); c.fillStyle = '#4c8f45'; for (const [a, b] of [[-5, -17], [5, -17], [0, -24], [0, -15]]) { c.beginPath(); c.ellipse(x + a, y + b, 5, 8, a * .08, 0, TAU); c.fill(); } };
const table = (c, x, col) => { for (const s of [-13, 13]) { box(c, x + s - 4, -7, 8, 9, shade(col, .7)); box(c, x + s - (s < 0 ? 4 : -2), -15, 2.5, 9, shade(col, .7)); } box(c, x - 1.5, -13, 3, 15, '#5b4a40'); c.fillStyle = '#f7efe0'; c.beginPath(); c.ellipse(x, -13, 10, 4, 0, 0, TAU); c.fill(); disc(c, x + 2, -15, 2, '#7b4a2b'); };
const umbrella = (c, x, col) => { box(c, x - 1.2, -46, 2.4, 46, '#8a6a4c'); poly(c, col, [x - 25, -38], [x, -54], [x + 25, -38]); poly(c, 'rgba(255,255,255,.75)', [x - 9, -38], [x, -54], [x + 9, -38]); };
const glass = (c, x, y, w, h, lit = '#ffe3a3') => { box(c, x, y, w, h, lit); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(90,150,170,.35)'); g.addColorStop(1, 'rgba(255,240,200,.05)'); c.fillStyle = g; c.fillRect(x, y, w, h); };
const shine = (c, x, y, w, h) => { poly(c, 'rgba(255,255,255,.28)', [x + w * .12, y], [x + w * .3, y], [x + w * .14, y + h], [x, y + h], [x, y + h * .7]); c.strokeStyle = '#3a3540'; c.lineWidth = 2; c.strokeRect(x, y, w, h); };
const door = (c, x, h, f = '#cfe6ea', w = 30) => { box(c, x - w / 2, -h, w, h, '#33303a'); box(c, x - w / 2 + 2, -h + 2, w / 2 - 3, h - 3, f); box(c, x + 1, -h + 2, w / 2 - 3, h - 3, f); box(c, x - 4, -h * .55, 2, 12, '#33303a'); box(c, x + 2, -h * .55, 2, 12, '#33303a'); };
const shelves = (c, x, y, w, h, R, C, rows = 3) => { const s = h / rows; for (let i = 0; i < rows; i++) { for (let q = x + 2; q < x + w - 5; q += 7) { const t = s * (.45 + R() * .3); box(c, q, y + (i + 1) * s - 2 - t, 5.4, t, C[R() * C.length | 0]); } box(c, x, y + (i + 1) * s - 2, w, 2, 'rgba(80,60,60,.45)'); } };

// ---------- fronts: x from -92 to 92, ground at 0, h = height of the wall
const FRONT = {
  coffee(c, h, s, R) {
    box(c, -W / 2, -h, W, h, s.wall || '#6b4a34'); for (let x = -W / 2; x < W / 2; x += 9) box(c, x, -h, 1.2, h, 'rgba(0,0,0,.13)');
    glass(c, -84, -62, 66, 58, '#ffd890'); box(c, -84, -24, 66, 20, '#8a5b3a'); box(c, -84, -27, 66, 4, '#e8d2ad'); for (const x of [-72, -60]) box(c, x, -36, 8, 9, '#50545c'); box(c, -46, -40, 14, 13, '#9da5ab'); disc(c, -39, -44, 2, '#fff'); box(c, -80, -58, 24, 14, '#2d2a2e'); for (let i = 0; i < 3; i++) box(c, -77, -55 + i * 4, 17 - i * 4, 1.4, '#fff'); for (const x of [-50, -34]) { box(c, x, -62, 1, 8, INK); disc(c, x + .5, -52, 3.4, '#fff3c0'); } shine(c, -84, -62, 66, 58);
    door(c, 0, 56, '#ffe0a0'); glass(c, 18, -62, 66, 58, '#ffd890'); for (const x of [36, 66]) { disc(c, x, -26, 5, '#c98a62'); box(c, x - 6, -21, 12, 14, x < 50 ? '#4f7f9c' : '#c8606a'); } box(c, 26, -12, 50, 4, '#8a5b3a'); shine(c, 18, -62, 66, 58);
    umbrella(c, -62, s.c); table(c, -62, s.c); umbrella(c, 62, s.c); table(c, 62, s.c); plant(c, -24, 1); plant(c, 24, 1);
  },
  bank(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e9e6df'); for (let y = -h + 34; y < 0; y += 13) box(c, -W / 2, y, W, 1, 'rgba(90,80,80,.16)');
    glass(c, -62, -76, 80, 70, '#dcecef'); box(c, -56, -24, 40, 18, '#b99a72'); box(c, -56, -27, 40, 4, '#f7f2e8'); for (const x of [-46, -28]) { disc(c, x, -36, 4.4, '#d9a27a'); box(c, x - 5, -32, 10, 6, s.c); } box(c, -58, -72, 72, 5, s.c); door(c, -2, 60, '#c9e3e8', 34); shine(c, -62, -76, 80, 70);
    // cash machines
    box(c, 28, -78, 50, 78, s.c); box(c, 28, -78, 50, 13, '#fff'); text(c, 'ATM', 53, -71, 11, s.c); for (const x of [32, 55]) { box(c, x, -60, 19, 46, '#d5d9dc'); box(c, x + 3, -55, 13, 11, '#1f3f5c'); box(c, x + 5, -53, 9, 5, '#7fe0ff'); box(c, x + 4, -40, 11, 7, '#7d858c'); box(c, x + 3, -29, 13, 3, INK); }
    for (const x of [-82, -66, 22, 82]) { box(c, x - 5, -h + 32, 10, h - 32, '#fbf9f4'); box(c, x + 2, -h + 32, 3, h - 32, 'rgba(90,80,80,.2)'); box(c, x - 7, -6, 14, 6, '#cfc8bb'); box(c, x - 7, -h + 30, 14, 5, '#cfc8bb'); }
    box(c, -24, -3, 44, 5, '#c9c1b2'); plant(c, -44, 2);
  },
  mart(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#f4f6f5'); for (const [x, w] of [[-86, 66], [20, 66]]) { box(c, x, -60, w, 56, '#fbffff'); shelves(c, x, -58, w, 42, R, ['#e2574c', '#f2b134', '#4fb0a5', '#5b7fd1', '#e88cb0', '#8bc34a', '#fff3d6']); box(c, x, -16, w, 12, '#dfe7e8'); shine(c, x, -60, w, 56); }
    box(c, 58, -56, 24, 50, '#bfe4f2'); shelves(c, 59, -54, 22, 46, R, ['#d8303a', '#2f8fd0', '#46a35a', '#f7c33c'], 4); c.strokeStyle = '#7d8b93'; c.lineWidth = 2; c.strokeRect(58, -56, 24, 50);
    door(c, 0, 58, '#e9fbff', 36); rr(c, -82, -32, 25, 14, 3); c.fillStyle = s.c; c.fill(); text(c, '24h', -69.5, -24.5, 11, '#fff'); box(c, -88, -14, 14, 14, '#3f7f58'); box(c, -86, -17, 10, 4, '#2c5a3e');
  },
  pharma(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#f7fbfd'); for (const x of [-86, 20]) { box(c, x, -60, 66, 56, '#fff'); shelves(c, x, -58, 66, 36, R, ['#fff3d6', '#8fd0e6', '#5bb58a', '#e6eef2', '#f08f7a', '#5b8fd1'], 3); box(c, x, -22, 66, 18, '#e4eef4'); shine(c, x, -60, 66, 56); }
    disc(c, 53, -33, 5, '#d9a27a'); box(c, 46, -28, 14, 12, '#fff'); box(c, 51, -26, 4, 1.5, '#d8303a'); door(c, 0, 58, '#e3f5fb', 34);
    box(c, -78, -20, 14, 14, '#37b06a'); box(c, -73, -18, 4, 10, '#fff'); box(c, -76, -15, 10, 4, '#fff'); plant(c, 26, 2); plant(c, -26, 2);
  },
  resto(c, h, s) {
    box(c, -W / 2, -h, W, h, '#2c3b47'); for (const x of [-64, 64]) { c.fillStyle = '#ffcf86'; c.beginPath(); c.moveTo(x - 23, -5); c.lineTo(x - 23, -42); c.arc(x, -42, 23, Math.PI, 0); c.lineTo(x + 23, -5); c.closePath(); c.fill(); c.strokeStyle = '#d9b36a'; c.lineWidth = 2.4; c.stroke(); line(c, '#d9b36a', 1.6, [x, -65], [x, -5]); line(c, '#d9b36a', 1.6, [x - 23, -42], [x + 23, -42]); box(c, x - 15, -18, 30, 5, '#fff'); box(c, x - 1, -26, 2, 8, '#fff'); disc(c, x, -28, 2.4, '#ff9d3b'); }
    door(c, 0, 62, '#8a5b3a', 34); poly(c, '#8c2f39', [-26, -64], [26, -64], [32, -54], [-32, -54]); for (const x of [-31, 31]) { box(c, x - 2, -52, 4, 8, '#d9b36a'); disc(c, x, -42, 4, '#ffe7a8'); }
    table(c, -62, '#8c2f39'); table(c, 62, '#8c2f39'); plant(c, -30, 2); plant(c, 30, 2);
  },
  eatery(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e8c98a'); box(c, -86, -60, 172, 56, '#5a3b2c'); for (const x of [-60, 0, 60]) { box(c, x, -60, 1, 9, INK); disc(c, x, -48, 4, '#fff0b5'); }
    box(c, -84, -30, 74, 26, '#c9cfd3'); box(c, -84, -33, 74, 4, '#eef2f3'); for (const x of [-70, -46]) { c.fillStyle = '#8e979d'; rr(c, x - 10, -48, 20, 16, 3); c.fill(); for (const q of [-4, 4]) line(c, 'rgba(255,255,255,.6)', 2, [x + q, -50], [x + q + 3, -55], [x + q, -60]); } disc(c, -24, -44, 5.5, '#d9a27a'); box(c, -31, -39, 14, 9, '#fff');
    for (const x of [18, 58]) { box(c, x, -22, 28, 4, '#d8dde0'); box(c, x + 12, -18, 4, 14, '#8c9398'); for (const q of [-7, 27]) { box(c, x + q, -12, 9, 12, '#d8303a'); box(c, x + q - 1, -13, 11, 3, '#f0564f'); } disc(c, x + 9, -25, 4, '#fff'); }
    rr(c, 22, -56, 60, 16, 2); c.fillStyle = '#fff7df'; c.fill(); text(c, 'PHỞ · CƠM', 52, -47.5, 11, '#b8442f');
  },
  bakery(c, h, s) {
    box(c, -W / 2, -h, W, h, '#f6e3bf'); glass(c, -86, -60, 104, 38, '#ffe2a2'); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#d9933f' : '#e7ab55'; c.beginPath(); c.ellipse(-76 + i * 16, -47 + r * 17, 7.6, 4.4, -.3, 0, TAU); c.fill(); line(c, '#a86a2b', 1.2, [-79 + i * 16, -48 + r * 17], [-74 + i * 16, -46 + r * 17]); } for (const y of [-41, -24]) box(c, -86, y, 104, 2, '#a4794c'); shine(c, -86, -60, 104, 38);
    box(c, -86, -22, 104, 22, s.c); box(c, -88, -24, 108, 4, '#fff3d6'); text(c, 'BÁNH MÌ', -34, -10, 13, '#fff'); door(c, 44, 58, '#ffe2a2', 32); box(c, 66, -42, 22, 40, '#3b2f2b'); for (let i = 0; i < 4; i++) box(c, 69, -37 + i * 8, 15 - i % 2 * 5, 1.6, '#fff');
  },
  bikes(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e6ebef'); glass(c, -86, -62, 74, 58, '#f6fbff'); glass(c, 22, -62, 64, 58, '#f6fbff'); bikeAt(c, -50, -34, .72, '#e2574c'); box(c, -80, -35, 62, 2, '#a0a8ae'); bikeAt(c, -50, -5, .8, '#2c6db5'); bikeAt(c, 54, -5, .8, '#3f9b5b'); for (const x of [32, 52, 72]) { c.strokeStyle = '#33323b'; c.lineWidth = 2; c.beginPath(); c.arc(x, -48, 7, 0, TAU); c.stroke(); } shine(c, -86, -62, 74, 58); shine(c, 22, -62, 64, 58);
    door(c, 5, 58, '#e3f1f8', 30); bikeAt(c, -66, 3, .95, '#ffb52e'); bikeAt(c, 70, 3, .95, '#e2574c');
  },
  running(c, h, s) {
    box(c, -W / 2, -h, W, h, '#2b2a33'); for (const x of [-86, 20]) glass(c, x, -62, 66, 58, '#fff6e6'); const C = ['#e4572e', '#2f8fd0', '#46a35a', '#ffb52e', '#c8558d', '#33323b']; for (let r = 0; r < 3; r++) { for (let i = 0; i < 3; i++) shoe(c, -74 + i * 21, -49 + r * 17, .85, C[(r * 2 + i) % 6]); box(c, -86, -44 + r * 17, 66, 1.6, '#b9ab98'); }
    for (const [x, f] of [[40, '#e4572e'], [66, '#2f8fd0']]) { disc(c, x, -50, 4.6, '#d8d2c8'); line(c, '#d8d2c8', 4, [x, -30], [x + 9, -20], [x + 5, -8]); line(c, '#d8d2c8', 4, [x, -30], [x - 8, -18], [x - 14, -20]); box(c, x - 6, -45, 12, 16, f); line(c, '#d8d2c8', 3, [x + 5, -42], [x + 12, -36], [x + 14, -43]); } for (const x of [-86, 20]) shine(c, x, -62, 66, 58);
    door(c, 0, 58, '#fff0d8', 32); poly(c, '#c8462c', [-80, 2], [80, 2], [92, 13], [-92, 13]); line(c, '#fff', 1.4, [-84, 6], [84, 6]); line(c, '#fff', 1.4, [-88, 9.5], [88, 9.5]);
  },
  green(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#dfeacb'); box(c, -86, -60, 70, 56, '#4d6b3b'); shelves(c, -86, -60, 70, 30, R, ['#8bc34a', '#5c9a45', '#f2b134', '#c5e08a'], 2); box(c, 20, -60, 66, 56, '#4d6b3b'); shelves(c, 20, -60, 66, 30, R, ['#e2574c', '#f2b134', '#ffd67d', '#8bc34a'], 2); door(c, 0, 58, '#eef7dc', 32);
    const F = ['#e2574c', '#f39a2e', '#8bc34a', '#f2d13c', '#8a4fa0', '#5c9a45']; [-74, -46, 34, 62].forEach((x, i) => { box(c, x - 14, -14, 28, 15, '#b98258'); box(c, x - 14, -9, 28, 1.6, '#8d5f3d'); for (let j = 0; j < 9; j++) disc(c, x - 10 + j % 5 * 5, -16 - (j / 5 | 0) * 4, 3.4, F[(i * 2 + (j % 2)) % 6]); });
  },
  moto(c, h, s) {
    box(c, -W / 2, -h, W, h, '#8d959b'); box(c, -82, -60, 164, 58, '#39424a'); for (let i = 0; i < 3; i++) box(c, -82, -60 + i * 4, 164, 1.5, '#a9b1b7'); for (let i = 0; i < 7; i++) box(c, -74 + i * 9, -44, 3, 9 + i % 3 * 3, '#c7ccd0'); box(c, 30, -46, 44, 16, '#c8463c'); box(c, 30, -39, 44, 1.5, '#7d2a24'); moto(c, -46, 1, '#e2574c'); moto(c, 4, 1, '#2f7d6b'); moto(c, 56, 1, '#ffb52e');
  },
};
const SKY = { familymart: ['#1a9a57', '#fff', '#1b7fc4'], seven: ['#ef7d22', '#13805a', '#e2402f'] };
const cache = {};
function emblem(id) { return cache['e' + id] || (cache['e' + id] = (() => { const k = canvas(88, 88), c = k.getContext('2d'); c.scale(2, 2); c.translate(22, 22); c.lineCap = 'round'; (LOGO[id] || (q => disc(q, 0, 0, 20, '#8a6238')))(c); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 20.4, 0, TAU); c.stroke(); return k; })()); }
function unit(id, s) {
  if (cache[id]) return cache[id]; const k = s.k, h = high(k), w = 226, ax = 113, ay = h + D + 34, H = ay + 18, cv = canvas(w * RS, H * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(ax, ay); c.lineCap = 'round';
  poly(c, 'rgba(20,20,40,.24)', [W / 2, 0], [W / 2 + 18, -8], [W / 2 + 18, -D + 4], [W / 2, -D]);
  // roof, seen from above
  box(c, -W / 2, -h - D, W, D, k === 'bank' ? '#d6d1c6' : '#cfc6b6'); c.strokeStyle = '#fff8ea'; c.lineWidth = 4; c.strokeRect(-W / 2 + 2, -h - D + 2, W - 4, D - 4); box(c, 36, -h - D + 14, 26, 15, '#eceff0'); disc(c, 49, -h - D + 21, 5, '#8f989e'); if (k === 'coffee' || k === 'resto' || k === 'green') for (let i = 0; i < 6; i++) disc(c, -74 + i * 11, -h - D + 18 + i % 2 * 5, 7, i % 2 ? '#5c9a45' : '#7db455');
  FRONT[k](c, h, s, rng(id.length * 91 + id.charCodeAt(0)));
  // sign board
  const y = -h - 4, dark = k === 'coffee' || k === 'resto' ? shade(s.c, .92) : s.c, st = SKY[id]; c.strokeStyle = INK;
  if (st) { box(c, -W / 2 - 3, y, W + 6, 32, '#fff'); box(c, -W / 2 - 3, y, W + 6, 6, st[0]); if (id === 'seven') { box(c, -W / 2 - 3, y + 21, W + 6, 5, st[1]); box(c, -W / 2 - 3, y + 26, W + 6, 6, st[2]); } else box(c, -W / 2 - 3, y + 26, W + 6, 6, st[2]); } else box(c, -W / 2 - 3, y, W + 6, 30, dark);
  c.lineWidth = 2; c.strokeRect(-W / 2 - 3, y, W + 6, st ? 32 : 30); text(c, s.n, 19, y + (id === 'seven' ? 13.5 : 16), 21, st ? (id === 'seven' ? '#13805a' : '#1b6fae') : '#fff', W - 62);
  c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-W / 2, y + 32); c.lineTo(-W / 2, 0); c.lineTo(W / 2, 0); c.lineTo(W / 2, y + 32); c.stroke(); c.drawImage(emblem(id), -W / 2 - 6, y - 10, 48, 48);
  return cache[id] = { cv, ax, ay, w, h: H };
}
// Pay desk used inside the mall.
function desk(n, col, icon) { return cache['d' + n] || (cache['d' + n] = (() => { const w = 170, H = 120, cv = canvas(w * RS, H * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(85, 104); box(c, -48, -4, 100, 6, 'rgba(20,20,40,.2)'); box(c, -48, -34, 96, 34, col); box(c, -52, -40, 104, 8, '#f3e7d2'); for (let x = -40; x < 44; x += 16) box(c, x, -28, 10, 22, 'rgba(255,255,255,.16)'); box(c, 14, -56, 20, 14, '#33323b'); box(c, 16, -54, 16, 9, '#8fe0f2'); c.font = '20px "Segoe UI Emoji","Apple Color Emoji",Arial'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(icon, -24, -43); for (const x of [-44, 44]) box(c, x - 1.5, -84, 3, 46, '#6b5a4e'); rr(c, -68, -100, 136, 22, 5); c.fillStyle = INK; c.fill(); text(c, n, 0, -88.5, 14, '#ffe9b0', 124); return { cv, ax: 85, ay: 104, w, h: H }; })()); }
window.Stores = { unit, desk, emblem, W, D, high, url: id => LOGO[id] ? emblem(id).toDataURL() : '' };
})();
