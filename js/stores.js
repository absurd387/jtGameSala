// Stores: shop and bank buildings, one front per kind of business.
// Emblems are original drawings in each brand's colours, not copies of the real logos.
(() => {
const { RS, canvas, rng } = WU, { rr, INK, FONT, TAU, shade } = Art;
const W = 184, SC = .9, HW = W * SC / 2, D = 74, IN = 17; // art width, scale, half width and depth on the ground, depth of the porch
const HT = { bank: 106, resto: 98, coffee: 96 }, high = k => (HT[k] || 92) * SC;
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
  besocafe: c => { disc(c, 0, 0, 20, '#2b3340'); c.fillStyle = '#fff'; rr(c, -12, -9, 24, 19, 8); c.fill(); c.fillStyle = '#15181f'; rr(c, -9, -5, 18, 9, 4.5); c.fill(); disc(c, -4, -.5, 2.2, '#6fe3ff'); disc(c, 4, -.5, 2.2, '#6fe3ff'); for (const q of [-1, 1]) { line(c, '#fff', 2, [q * 6, -8], [q * 8, -14]); disc(c, q * 8, -14, 2.2, '#ffc529'); } },
  cubes: c => { disc(c, 0, 0, 20, '#33323b'); poly(c, '#fff', [0, -11], [10, -6], [0, -1], [-10, -6]); poly(c, '#c9ccd2', [-10, -4], [-1, 1], [-1, 12], [-10, 7]); poly(c, '#8d929c', [10, -4], [1, 1], [1, 12], [10, 7]); },
  familymart: c => { disc(c, 0, 0, 20, '#fff'); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.clip(); box(c, -20, -20, 40, 13, '#1a9a57'); box(c, -20, 7, 40, 13, '#1b7fc4'); c.restore(); disc(c, -5, -2, 1.9, INK); disc(c, 5, -2, 1.9, INK); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 5.5, .4, 2.74); c.stroke(); },
  seven: c => { disc(c, 0, 0, 20, '#fff'); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.clip(); box(c, -20, 10, 40, 4, '#ef7d22'); box(c, -20, 14, 40, 6, '#13805a'); c.restore(); poly(c, '#e2402f', [-10, -13], [11, -13], [11, -8], [2, 9], [-5, 9], [3, -7], [-10, -7]); },
  pharmacity: c => { disc(c, 0, 0, 20, '#1b63ae'); box(c, -4.5, -12, 9, 24, '#fff'); box(c, -12, -4.5, 24, 9, '#fff'); disc(c, 0, 0, 3.4, '#37b06a'); },
  lahaye: c => { disc(c, 0, 0, 20, '#20303f'); c.strokeStyle = '#d9b36a'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.stroke(); c.font = 'italic 700 17px Georgia,serif'; c.fillStyle = '#d9b36a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LH', 0, 1); },
  banhmi: c => { disc(c, 0, 0, 20, '#d9572f'); c.save(); c.rotate(-.5); c.fillStyle = '#f3c26b'; c.beginPath(); c.ellipse(0, 0, 14, 6.5, 0, 0, TAU); c.fill(); for (const x of [-7, 0, 7]) line(c, '#a86a2b', 2, [x - 2, -4], [x + 2, 3]); c.restore(); },
  bunca: c => { disc(c, 0, 0, 20, '#b8442f'); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 1, 11, 0, Math.PI); c.fill(); line(c, '#ffe27a', 2.2, [-3, 0], [6, -13]); line(c, '#ffe27a', 2.2, [2, 0], [11, -11]); },
  tokyodeli: c => { disc(c, 0, 0, 20, '#fff'); disc(c, 0, -3, 10.5, '#d8232f'); c.fillStyle = '#fff'; rr(c, -11, 1, 22, 11, 5); c.fill(); c.fillStyle = '#ff8a5c'; rr(c, -13, -3, 26, 7, 3.5); c.fill(); for (const x of [-7, 0, 7]) line(c, '#ffe0cf', 1.6, [x - 2, -2], [x + 1, 3]); box(c, -2.5, -3, 5, 15, '#23222a'); },
  xedap: c => { disc(c, 0, 0, 20, '#1c5fb0'); bikeAt(c, -1, 9, .5, '#ffd23f', '#fff'); },
  tuna: c => { disc(c, 0, 0, 20, '#17395c'); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-1, 0, 11, 5.5, 0, 0, TAU); c.fill(); poly(c, '#fff', [7, 0], [15, -7], [13, 0], [15, 7]); poly(c, '#ffb52e', [-4, -5], [3, -11], [3, -4]); disc(c, -7, -1, 1.4, '#17395c'); },
  everyhalf: c => { disc(c, 0, 0, 20, '#2f3f36'); disc(c, 0, 0, 11, '#f3ead8'); c.fillStyle = '#c98a4b'; c.beginPath(); c.arc(0, 0, 11, Math.PI / 2, Math.PI * 1.5); c.fill(); },
  runhub: c => { disc(c, 0, 0, 20, '#e4572e'); shoe(c, 0, 4, 1.15, '#fff'); for (const y of [-7, -2]) line(c, '#ffd9a0', 2, [-15, y], [-8, y]); },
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
  },
  bank(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e9e6df'); for (let y = -h + 34; y < 0; y += 13) box(c, -W / 2, y, W, 1, 'rgba(90,80,80,.16)');
    glass(c, -62, -76, 80, 70, '#dcecef'); box(c, -56, -24, 40, 18, '#b99a72'); box(c, -56, -27, 40, 4, '#f7f2e8'); for (const x of [-46, -28]) { disc(c, x, -36, 4.4, '#d9a27a'); box(c, x - 5, -32, 10, 6, s.c); } box(c, -58, -72, 72, 5, s.c); door(c, -2, 60, '#c9e3e8', 34); shine(c, -62, -76, 80, 70);
    // cash machines
    box(c, 28, -78, 50, 78, s.c); box(c, 28, -78, 50, 13, '#fff'); text(c, 'ATM', 53, -71, 11, s.c); for (const x of [32, 55]) { box(c, x, -60, 19, 46, '#d5d9dc'); box(c, x + 3, -55, 13, 11, '#1f3f5c'); box(c, x + 5, -53, 9, 5, '#7fe0ff'); box(c, x + 4, -40, 11, 7, '#7d858c'); box(c, x + 3, -29, 13, 3, INK); }
    for (const x of [-82, 22]) box(c, x - 4, -h + 30, 8, h - 30, '#fbf9f4');
   
  },
  mart(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#f4f6f5'); for (const [x, w] of [[-86, 66], [20, 66]]) { box(c, x, -60, w, 56, '#fbffff'); shelves(c, x, -58, w, 42, R, ['#e2574c', '#f2b134', '#4fb0a5', '#5b7fd1', '#e88cb0', '#8bc34a', '#fff3d6']); box(c, x, -16, w, 12, '#dfe7e8'); shine(c, x, -60, w, 56); }
    box(c, 58, -56, 24, 50, '#bfe4f2'); shelves(c, 59, -54, 22, 46, R, ['#d8303a', '#2f8fd0', '#46a35a', '#f7c33c'], 4); c.strokeStyle = '#7d8b93'; c.lineWidth = 2; c.strokeRect(58, -56, 24, 50);
    door(c, 0, 58, '#e9fbff', 36); rr(c, -82, -32, 25, 14, 3); c.fillStyle = s.c; c.fill(); text(c, '24h', -69.5, -24.5, 11, '#fff'); box(c, -88, -14, 14, 14, '#3f7f58'); box(c, -86, -17, 10, 4, '#2c5a3e');
  },
  pharma(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#f7fbfd'); for (const x of [-86, 20]) { box(c, x, -60, 66, 56, '#fff'); shelves(c, x, -58, 66, 36, R, ['#fff3d6', '#8fd0e6', '#5bb58a', '#e6eef2', '#f08f7a', '#5b8fd1'], 3); box(c, x, -22, 66, 18, '#e4eef4'); shine(c, x, -60, 66, 56); }
    disc(c, 53, -33, 5, '#d9a27a'); box(c, 46, -28, 14, 12, '#fff'); box(c, 51, -26, 4, 1.5, '#d8303a'); door(c, 0, 58, '#e3f5fb', 34);
    box(c, -78, -20, 14, 14, '#37b06a'); box(c, -73, -18, 4, 10, '#fff'); box(c, -76, -15, 10, 4, '#fff');
  },
  resto(c, h, s) {
    box(c, -W / 2, -h, W, h, '#2c3b47'); for (const x of [-64, 64]) { c.fillStyle = '#ffcf86'; c.beginPath(); c.moveTo(x - 23, -5); c.lineTo(x - 23, -42); c.arc(x, -42, 23, Math.PI, 0); c.lineTo(x + 23, -5); c.closePath(); c.fill(); c.strokeStyle = '#d9b36a'; c.lineWidth = 2.4; c.stroke(); line(c, '#d9b36a', 1.6, [x, -65], [x, -5]); line(c, '#d9b36a', 1.6, [x - 23, -42], [x + 23, -42]); box(c, x - 15, -18, 30, 5, '#fff'); box(c, x - 1, -26, 2, 8, '#fff'); disc(c, x, -28, 2.4, '#ff9d3b'); }
    door(c, 0, 62, '#8a5b3a', 34); poly(c, '#8c2f39', [-26, -64], [26, -64], [32, -54], [-32, -54]); for (const x of [-31, 31]) { box(c, x - 2, -52, 4, 8, '#d9b36a'); disc(c, x, -42, 4, '#ffe7a8'); }
  },
  sushi(c, h, s) {
    box(c, -W / 2, -h, W, h, '#c9c5bd'); box(c, -86, -60, 172, 56, '#3a2a22'); for (const x of [-84, 20]) { glass(c, x, -58, 64, 52, '#ffd890'); for (let q = x + 8; q < x + 64; q += 8) box(c, q, -58, 1.6, 52, '#6b4630'); box(c, x, -34, 64, 1.8, '#6b4630'); box(c, x, -16, 64, 10, '#8a5b3a'); }
    door(c, 0, 58, '#ffe0a0', 34); for (let i = 0; i < 4; i++) { box(c, -19 + i * 9.7, -60, 9, 17, i % 2 ? '#1f2a44' : '#26345a'); disc(c, -14.5 + i * 9.7, -51, 2.2, '#fff'); } // split curtain over the door
    for (const x of [-32, 32]) { disc(c, x, -40, 6.5, '#e2402f'); box(c, x - 4, -48, 8, 2.4, INK); box(c, x - 4, -34.5, 8, 2.4, INK); box(c, x - 6, -41, 12, 1.4, 'rgba(255,220,160,.7)'); }
    box(c, 60, -30, 26, 26, '#fff'); for (let i = 0; i < 3; i++) { box(c, 63, -26 + i * 7.5, 9, 4, '#ff8a5c'); box(c, 74, -26 + i * 7.5, 9, 4, i % 2 ? '#e2402f' : '#4c8f45'); }
  },
  eatery(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e8c98a'); box(c, -86, -60, 172, 56, '#5a3b2c'); for (const x of [-60, 0, 60]) { box(c, x, -60, 1, 9, INK); disc(c, x, -48, 4, '#fff0b5'); }
    box(c, -84, -30, 74, 26, '#c9cfd3'); box(c, -84, -33, 74, 4, '#eef2f3'); for (const x of [-70, -46]) { c.fillStyle = '#8e979d'; rr(c, x - 10, -48, 20, 16, 3); c.fill(); for (const q of [-4, 4]) line(c, 'rgba(255,255,255,.6)', 2, [x + q, -50], [x + q + 3, -55], [x + q, -60]); } disc(c, -24, -44, 5.5, '#d9a27a'); box(c, -31, -39, 14, 9, '#fff');
    for (const x of [18, 58]) { box(c, x, -22, 28, 4, '#d8dde0'); box(c, x + 12, -18, 4, 14, '#8c9398'); for (const q of [-7, 27]) { box(c, x + q, -12, 9, 12, '#d8303a'); box(c, x + q - 1, -13, 11, 3, '#f0564f'); } disc(c, x + 9, -25, 4, '#fff'); }
    rr(c, 22, -56, 60, 16, 2); c.fillStyle = '#fff7df'; c.fill(); text(c, 'BÚN CÁ', 52, -47.5, 11, '#b8442f');
  },
  bakery(c, h, s) {
    box(c, -W / 2, -h, W, h, '#f6e3bf'); glass(c, -86, -60, 104, 38, '#ffe2a2'); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#d9933f' : '#e7ab55'; c.beginPath(); c.ellipse(-76 + i * 16, -47 + r * 17, 7.6, 4.4, -.3, 0, TAU); c.fill(); line(c, '#a86a2b', 1.2, [-79 + i * 16, -48 + r * 17], [-74 + i * 16, -46 + r * 17]); } for (const y of [-41, -24]) box(c, -86, y, 104, 2, '#a4794c'); shine(c, -86, -60, 104, 38);
    box(c, -86, -22, 104, 22, s.c); box(c, -88, -24, 108, 4, '#fff3d6'); text(c, 'BÁNH MÌ', -34, -10, 13, '#fff'); door(c, 44, 58, '#ffe2a2', 32); box(c, 66, -42, 22, 40, '#3b2f2b'); for (let i = 0; i < 4; i++) box(c, 69, -37 + i * 8, 15 - i % 2 * 5, 1.6, '#fff');
  },
  bikes(c, h, s) {
    box(c, -W / 2, -h, W, h, '#e6ebef'); glass(c, -86, -62, 74, 58, '#f6fbff'); glass(c, 22, -62, 64, 58, '#f6fbff'); bikeAt(c, -50, -34, .72, '#e2574c'); box(c, -80, -35, 62, 2, '#a0a8ae'); bikeAt(c, -50, -5, .8, '#2c6db5'); bikeAt(c, 54, -5, .8, '#3f9b5b'); for (const x of [32, 52, 72]) { c.strokeStyle = '#33323b'; c.lineWidth = 2; c.beginPath(); c.arc(x, -48, 7, 0, TAU); c.stroke(); } shine(c, -86, -62, 74, 58); shine(c, 22, -62, 64, 58);
    door(c, 5, 58, '#e3f1f8', 30);
  },
  running(c, h, s) {
    box(c, -W / 2, -h, W, h, '#2b2a33'); for (const x of [-86, 20]) glass(c, x, -62, 66, 58, '#fff6e6'); const C = ['#e4572e', '#2f8fd0', '#46a35a', '#ffb52e', '#c8558d', '#33323b']; for (let r = 0; r < 3; r++) { for (let i = 0; i < 3; i++) shoe(c, -74 + i * 21, -49 + r * 17, .85, C[(r * 2 + i) % 6]); box(c, -86, -44 + r * 17, 66, 1.6, '#b9ab98'); }
    for (const [x, f] of [[40, '#e4572e'], [66, '#2f8fd0']]) { disc(c, x, -50, 4.6, '#d8d2c8'); line(c, '#d8d2c8', 4, [x, -30], [x + 9, -20], [x + 5, -8]); line(c, '#d8d2c8', 4, [x, -30], [x - 8, -18], [x - 14, -20]); box(c, x - 6, -45, 12, 16, f); line(c, '#d8d2c8', 3, [x + 5, -42], [x + 12, -36], [x + 14, -43]); } for (const x of [-86, 20]) shine(c, x, -62, 66, 58);
    door(c, 0, 58, '#fff0d8', 32);
  },
  green(c, h, s, R) {
    box(c, -W / 2, -h, W, h, '#dfeacb'); box(c, -86, -60, 70, 56, '#4d6b3b'); shelves(c, -86, -60, 70, 30, R, ['#8bc34a', '#5c9a45', '#f2b134', '#c5e08a'], 2); box(c, 20, -60, 66, 56, '#4d6b3b'); shelves(c, 20, -60, 66, 30, R, ['#e2574c', '#f2b134', '#ffd67d', '#8bc34a'], 2); door(c, 0, 58, '#eef7dc', 32);
  },
  moto(c, h, s) {
    box(c, -W / 2, -h, W, h, '#8d959b'); box(c, -82, -60, 164, 58, '#39424a'); for (let i = 0; i < 3; i++) box(c, -82, -60 + i * 4, 164, 1.5, '#a9b1b7'); for (let i = 0; i < 7; i++) box(c, -74 + i * 9, -44, 3, 9 + i % 3 * 3, '#c7ccd0'); box(c, 30, -46, 44, 16, '#c8463c'); box(c, 30, -39, 44, 1.5, '#7d2a24'); moto(c, -46, 1, '#e2574c'); moto(c, 4, 1, '#2f7d6b'); moto(c, 56, 1, '#ffb52e');
  },
};
const SKY = { familymart: ['#1a9a57', '#fff', '#1b7fc4'], seven: ['#ef7d22', '#13805a', '#e2402f'], tokyodeli: ['#fff', '#fff', '#d8232f'] };
const cache = {};
function emblem(id) { return cache['e' + id] || (cache['e' + id] = (() => { const k = canvas(88, 88), c = k.getContext('2d'); c.scale(2, 2); c.translate(22, 22); c.lineCap = 'round'; (LOGO[id] || (q => disc(q, 0, 0, 20, '#8a6238')))(c); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 20.4, 0, TAU); c.stroke(); return k; })()); }
// Loose items on the pavement, drawn as small solids so they sort with people.
const item = (key, w, h, fn) => cache['i' + key] || (cache['i' + key] = (() => { const cv = canvas(w * RS, h * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(w / 2, h - 12); c.lineCap = 'round'; fn(c); return { cv, ax: w / 2, ay: h - 12, w, h }; })());
const blob = (c, rx) => { c.fillStyle = 'rgba(20,20,40,.22)'; c.beginPath(); c.ellipse(4, 1, rx, rx * .4, 0, 0, TAU); c.fill(); };
const oval = (c, x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const stool = (c, x, y, f) => { box(c, x - 6, y - 9, 12, 9, shade(f, .65)); oval(c, x, y, 6, 3, shade(f, .65)); oval(c, x, y - 9, 6.5, 3.4, f); };
const ITEM = {
  cafe: col => item('cafe' + col, 84, 90, c => { blob(c, 30); stool(c, -20, -5, col); stool(c, 20, -5, col); box(c, -1.5, -58, 3, 58, '#8a6a4c'); oval(c, 0, -16, 13, 6.5, '#b9a88e'); oval(c, 0, -18, 13, 6.5, '#fbf4e6'); oval(c, -5, -20, 2.6, 1.6, '#7b4a2b'); oval(c, 5, -18, 2.6, 1.6, '#7b4a2b'); stool(c, 2, 5, col); const n = 8, P = i => [Math.cos(i / n * TAU) * 35, -48 + Math.sin(i / n * TAU) * 15]; for (const i of [5, 6, 4, 7, 3, 0, 2, 1]) poly(c, i % 2 ? '#fff6e6' : shade(col, i < 4 ? .95 : 1.2), P(i), P(i + 1), [0, -66]); disc(c, 0, -67, 2.4, '#8a6a4c'); }),
  dine: col => item('dine' + col, 70, 50, c => { blob(c, 26); stool(c, -19, -4, col); stool(c, 19, -4, col); box(c, -2, -16, 4, 16, '#5b4a40'); oval(c, 0, -17, 15, 7.5, '#d9cdb8'); oval(c, 0, -19, 15, 7.5, '#fff'); box(c, -1, -27, 2, 8, '#fff'); disc(c, 0, -29, 2.2, '#ff9d3b'); }),
  pot: () => item('pot', 40, 56, c => { blob(c, 12); poly(c, '#b98258', [-9, -15], [9, -15], [7, 0], [-7, 0]); oval(c, 0, 0, 7, 3, '#9c6a45'); oval(c, 0, -15, 9, 4, '#7d5236'); for (const [x, y, k] of [[-7, -24, 0], [7, -24, 1], [0, -32, 1], [-3, -22, 1], [5, -19, 0]]) oval(c, x, y, 7, 8, k ? '#67a64e' : '#4c8f45'); }),
  bike: col => item('bike' + col, 64, 56, c => { blob(c, 24); bikeAt(c, 0, 0, .95, col); }),
  crate: n => item('crate' + n, 54, 44, c => { blob(c, 20); poly(c, '#8d5f3d', [-20, -2], [-20, -16], [8, -10], [8, 4]); poly(c, '#a8744a', [8, 4], [8, -10], [20, -17], [20, -3]); poly(c, '#5e3f2a', [-20, -16], [8, -10], [20, -17], [-8, -23]); const F = [['#e2574c', '#f39a2e'], ['#8bc34a', '#f2d13c'], ['#8a4fa0', '#e2574c'], ['#f39a2e', '#5c9a45']][n]; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) disc(c, -13 + i * 7 + j * 4, -17 + i * 1.5 - j * 2.4, 4, F[(i + j) % 2]); }),
  moto: col => item('moto' + col, 64, 56, c => { blob(c, 24); moto(c, 0, 0, col); }),
};
const OUT = { coffee: s => [[-56, 24, ITEM.cafe(s.c)], [58, 24, ITEM.cafe(s.c)]], resto: () => [[-54, 20, ITEM.dine('#8c2f39')], [56, 20, ITEM.dine('#8c2f39')]], bank: () => [[-74, 7, ITEM.pot()], [22, 7, ITEM.pot()]], pharma: () => [[-72, 8, ITEM.pot()], [72, 8, ITEM.pot()]], sushi: () => [[-56, 20, ITEM.dine('#26345a')], [58, 20, ITEM.dine('#26345a')]], eatery: () => [[56, 20, ITEM.dine('#d8303a')]], bikes: () => [[-58, 14, ITEM.bike('#ffb52e')], [52, 14, ITEM.bike('#e2574c')]], green: () => [[-62, 13, ITEM.crate(0)], [-34, 13, ITEM.crate(1)], [38, 13, ITEM.crate(2)], [66, 13, ITEM.crate(3)]], moto: () => [[-60, 16, ITEM.moto('#e2574c')]], running: () => [[-70, 8, ITEM.pot()]], mart: () => [], bakery: () => [[-70, 8, ITEM.pot()]] };

// ---------- the building: a solid block turned by angle a, seen from the same viewpoint as the rest of the map
const axes = a => ({ ux: Math.cos(a), uy: Math.sin(a), bx: Math.sin(a), by: -Math.cos(a) }); // u runs along the front, b points to the back
function plan(x, y, a) { const { ux, uy, bx, by } = axes(a), q = (u, b) => [x + ux * u + bx * b, y + uy * u + by * b]; return { q, p: [q(-HW, 0), q(-HW, D), q(HW, D), q(HW, 0)] }; }
const WALL = { bank: '#e4e0d6', mart: '#e6ecea', pharma: '#e6eff4', resto: '#2c3b47', sushi: '#c9c5bd', eatery: '#e8c98a', bakery: '#f0dcb4', bikes: '#dbe2e7', running: '#35333e', green: '#d3e0bb', moto: '#8d959b' };
function paint(c, B) {
  const { id, S: s, x, y, a, h } = B, { ux, uy, bx, by } = axes(a), { q } = plan(x, y, a), wall = s.wall || WALL[s.k] || '#6b4a34', up = (p, z) => [p[0], p[1] - z], left = a <= 0, col = s.k === 'coffee' || s.k === 'resto' ? shade(s.c, .92) : s.c;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // paving under the porch, then the side wall
  poly(c, '#cdbfab', q(-HW, 0), q(HW, 0), q(HW, IN + 2), q(-HW, IN + 2)); for (let i = -3; i < 4; i++) line(c, 'rgba(90,70,60,.25)', 1, q(i * 23, 0), q(i * 23, IN));
  const e = left ? -HW : HW, from = left ? q(e, D) : q(e, IN), dx = left ? -bx : bx, dy = left ? -by : by, L = D - IN;
  if (Math.abs(a) > .03) { c.save(); c.transform(dx, dy, 0, 1, from[0], from[1]); box(c, -.5, -h, L + 1, h, shade(wall[0] === '#' ? wall : '#cccccc', .74)); box(c, 0, -8, L, 8, 'rgba(40,30,40,.18)'); box(c, 9, -h * .66, L - 18, h * .42, '#3d5560'); box(c, 11, -h * .66 + 2, (L - 22) * .5, h * .42 - 4, '#ffdf9a'); box(c, 11 + (L - 22) * .55, -h * .66 + 2, (L - 22) * .45, h * .42 - 4, '#8fb6c2'); box(c, 6, -h * .66 - 5, L - 12, 5, shade(s.c, .8)); c.restore(); }
  // recessed front wall
  const o = q(0, IN); c.save(); c.transform(ux * SC, uy * SC, 0, SC, o[0], o[1]); FRONT[s.k](c, h / SC, s, rng(id.length * 91 + id.charCodeAt(0))); const g = c.createLinearGradient(0, -h / SC + 24, 0, -h / SC + 52); g.addColorStop(0, 'rgba(30,20,45,.5)'); g.addColorStop(1, 'rgba(30,20,45,0)'); c.fillStyle = g; c.fillRect(-W / 2, -h / SC + 24, W, 30); c.restore();
  // posts holding the canopy
  const post = (u, w, f) => { const p = q(u, 3); c.save(); c.transform(ux, uy, 0, 1, p[0], p[1]); box(c, -w / 2, -h + 20, w, h - 20, f); box(c, w / 4, -h + 20, w / 4, h - 20, 'rgba(60,40,60,.22)'); if (w > 6) { box(c, -w / 2 - 2, -6, w + 4, 6, '#cfc8bb'); box(c, -w / 2 - 2, -h + 26, w + 4, 5, '#cfc8bb'); } c.restore(); };
  if (s.k === 'bank') for (const u of [-HW + 6, -HW + 24, 12, HW - 6]) post(u, 10, '#fbf9f4'); else for (const u of [-HW + 3, HW - 3]) post(u, 4, '#5a4f55');
  // roof with a raised edge and a few rooftop things
  const R = (u, b) => up(q(u, b), h); poly(c, '#d3cabb', R(-HW, 0), R(HW, 0), R(HW, D), R(-HW, D)); poly(c, 'rgba(60,40,60,.1)', R(-HW + 6, 22), R(HW - 6, 22), R(HW - 6, D - 6), R(-HW + 6, D - 6));
  const cube = (u, b, w, d, z, f) => { const t = [R(u - w, b - d), R(u + w, b - d), R(u + w, b + d), R(u - w, b + d)]; poly(c, shade(f, .82), t[0], t[1], up(t[1], z), up(t[0], z)); const i = left ? [0, 3] : [1, 2]; poly(c, shade(f, .66), t[i[0]], t[i[1]], up(t[i[1]], z), up(t[i[0]], z)); poly(c, f, ...t.map(p => up(p, z))); };
  c.strokeStyle = '#f8f1e2'; c.lineWidth = 3.5; c.beginPath(); [R(-HW + 1, 1), R(HW - 1, 1), R(HW - 1, D - 1), R(-HW + 1, D - 1)].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
  cube(HW - 26, D - 22, 11, 8, 11, '#eceff0'); if (s.k === 'coffee' || s.k === 'resto' || s.k === 'green') { cube(-HW + 38, D - 20, 26, 6, 6, '#b98258'); for (let i = 0; i < 6; i++) { const p = up(R(-HW + 17 + i * 8.5, D - 20), 10); disc(c, p[0], p[1], 6, i % 2 ? '#5c9a45' : '#7db455'); } } else cube(-HW + 34, D - 22, 14, 7, 8, '#dfe3e4');
  // sign box along the canopy: side, top and face
  const T = 7, H = 29, st = SKY[id], z = h + T, k = left ? -HW : HW, r0 = q(k, 0), r1 = q(k, 9);
  poly(c, shade(st ? '#e4e8e6' : s.c, .62), up(r0, z), up(r1, z), up(r1, z - H), up(r0, z - H)); poly(c, shade(st ? '#ffffff' : s.c, 1.25), up(q(-HW, 0), z), up(q(HW, 0), z), up(q(HW, 9), z), up(q(-HW, 9), z));
  const f = q(0, 0); c.save(); c.transform(ux, uy, 0, 1, f[0], f[1]); const Y = -z;
  if (st) { box(c, -HW, Y, HW * 2, H, '#fff'); box(c, -HW, Y, HW * 2, 5, st[0]); if (id === 'seven') { box(c, -HW, Y + H - 9, HW * 2, 4, st[1]); box(c, -HW, Y + H - 5, HW * 2, 5, st[2]); } else box(c, -HW, Y + H - 5, HW * 2, 5, st[2]); } else { box(c, -HW, Y, HW * 2, H, col); box(c, -HW, Y + H - 3, HW * 2, 3, 'rgba(0,0,0,.22)'); }
  disc(c, -HW + 20, Y + 14, 19.5, INK); disc(c, -HW + 20, Y + 14, 18.6, '#fff'); c.drawImage(emblem(id), -HW + 3, Y - 3, 34, 34); if (id === 'tokyodeli') { text(c, 'TOKYO', 3, Y + H / 2 - 1, 19, '#1b1a20'); text(c, 'Deli', 60, Y + H / 2 - 1, 19, '#d8232f'); } else text(c, s.n, 19, Y + H / 2 + (id === 'seven' ? -1.5 : .5), 21, st ? (id === 'seven' ? '#13805a' : '#1b6fae') : '#fff', HW * 2 - 46); c.restore();
}
// Pay desk used inside the mall.
function desk(n, col, icon) { return cache['d' + n] || (cache['d' + n] = (() => { const w = 170, H = 120, cv = canvas(w * RS, H * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(85, 104); box(c, -48, -4, 100, 6, 'rgba(20,20,40,.2)'); box(c, -48, -34, 96, 34, col); box(c, -52, -52, 104, 18, '#f3e7d2'); box(c, -52, -36, 104, 3, '#cdb994'); for (let x = -40; x < 44; x += 16) box(c, x, -28, 10, 22, 'rgba(255,255,255,.16)'); box(c, 14, -64, 20, 17, '#33323b'); box(c, 16, -62, 16, 10, '#8fe0f2'); c.font = '20px "Segoe UI Emoji","Apple Color Emoji",Arial'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(icon, -24, -43); for (const x of [-44, 44]) box(c, x - 1.5, -84, 3, 46, '#6b5a4e'); rr(c, -68, -100, 136, 22, 5); c.fillStyle = INK; c.fill(); text(c, n, 0, -88.5, 14, '#ffe9b0', 124); return { cv, ax: 85, ay: 104, w, h: H }; })()); }
window.Stores = { paint, plan, axes, desk, emblem, HW, D, high, out: s => (OUT[s.k] || (() => []))(s), url: id => LOGO[id] ? emblem(id).toDataURL() : '' };
})();
