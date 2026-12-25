// Art: everything is drawn in code. No external images.
(() => {
const { RS, canvas, rng } = WU, INK = '#2b2233', TAU = Math.PI * 2;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const FONT = '"Segoe UI",system-ui,Arial,sans-serif';

// ---------- buildings
const PAL = {
  tower: { w: '#e9e2d3', r: '#cfc6b4', g: '#6d8fa3' }, shop: { w: '#f1ebdf', r: '#ddd6c8', g: '#5f8296' },
  mall: { w: '#d9dde0', r: '#eef0ef', g: '#4a86a8' }, glass: { w: '#4d86a6', r: '#b9c3c8', g: '#8fd0e6' },
  office: { w: '#f4f1ea', r: '#f7f5ef', g: '#6f9db1' }, villa: { w: '#efe2c6', r: '#cf5a3c', g: '#6b8791' },
  terrace: { w: '#e6bfac', r: '#cdb79f', g: '#86aabd' }, shell: { w: '#a39b90', r: '#8d867c', g: '#4a4550' }, wall: { w: '#cfc5b8', r: '#efe9de', g: '#8aa' }, shelf: { w: '#b98a55', r: '#d9b27c', g: '#fff' }, counter: { w: '#7a5244', r: '#e6d3b3', g: '#fff' }, front: { w: '#f3eee4', r: '#fbf8f1', g: '#9cc9d8' },
};
function building(c, B, R) {
  if (B.k === 'store') return Stores.paint(c, B);
  if (B.k === 'lobby') return lobby(c, B);
  if (B.k === 'school') return school(c, B, R);
  const p = B.p, n = p.length, h = B.h, P = PAL[B.k] || PAL.shop, seg = [];
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; if (b[0] < a[0] - .5) seg.push([b, a]); }
  seg.sort((s, t) => (s[0][1] + s[1][1]) - (t[0][1] + t[1][1]));
  const tint = B.k === 'shop' ? ['#f1ebdf', '#efe3cd', '#e9e6e0', '#f3e9dd'][R() * 4 | 0] : P.w;
  let sign = null;
  for (const [a, b] of seg) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    c.save(); c.transform(ux, uy, 0, 1, a[0], a[1]);
    c.fillStyle = shade(tint, .8 + ux * .1 - uy * .14); c.fillRect(-.5, -h, L + 1, h);
    wall(c, B, L, h, P, R, uy);
    c.restore();
    if (!sign || L > sign.L) sign = { L, a, ux, uy };
  }
  roof(c, B, P, R);
  if (B.s && sign && sign.L > 60) {
    c.save(); c.transform(sign.ux, sign.uy, 0, 1, sign.a[0], sign.a[1]);
    const fs = B.k === 'mall' ? 42 : B.k === 'tower' ? 19 : 22; c.font = `800 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = c.measureText(B.s).width + 26;
    if (B.k === 'mall') { c.fillStyle = '#d3203a'; c.fillRect(sign.L / 2 - tw / 2, -h + 10, tw, 54); c.fillStyle = '#fff'; c.fillText(B.s, sign.L / 2, -h + 38); }
    else { if (B.k === 'terrace') { c.fillStyle = '#e9cbbb'; c.fillRect(sign.L / 2 - tw / 2, -h + 1, tw, 24); } c.fillStyle = '#8c3b2e'; c.fillText(B.s, sign.L / 2, -h + 13); }
    c.restore();
  }
}
// VAS school: a curved white building dotted with small windows in bright frames, with a planted roof.
function school(c, B, R) {
  const p = B.p, n = p.length, h = B.h, C = ['#e2402f', '#ffc529', '#3fae5a', '#2f8fd0', '#f08a2c'], box = (x, y, w, H, f) => { c.fillStyle = f; c.fillRect(x, y, w, H); };
  p.map((a, i) => [p[(i + 1) % n], a]).filter(([a, b]) => b[0] > a[0] + .5).sort((s, t) => s[0][1] + s[1][1] - t[0][1] - t[1][1]).forEach(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; c.save(); c.transform(ux, uy, 0, 1, a[0], a[1]); box(-.6, -h, L + 1.2, h, shade('#fbfaf6', .86 + ux * .09 - uy * .12));
    box(0, -20, L, 20, '#8fb3bf'); box(0, -20, L, 3, 'rgba(40,50,70,.35)'); for (let x = 5; x < L - 3; x += 20) box(x, -18, 4, 18, '#f4f2ec'); // glazed ground floor behind columns
    const m = Math.max(1, Math.floor(L / 19)), w = L / m; for (let f = 0; f < 4; f++) for (let i = 0; i < m; i++) { if (R() < .2 || L < 14) continue; const s = 7 + R() * 5, x = i * w + (w - s) * R(), y = -h + 7 + f * 16.5 + R() * 3; if (R() < .45) box(x - 1.8, y - 1.8, s + 3.6, s + 3.6, C[R() * 5 | 0]); else box(x - 1.2, y - 1.2, s + 2.4, s + 2.4, '#d9d6cf'); box(x, y, s, s, R() < .2 ? '#ffe08a' : '#48606e'); box(x, y, s * .45, s * .45, 'rgba(255,255,255,.3)'); }
    c.restore(); });
  const t = p.map(q => [q[0], q[1] - h]); WU.trace(c, t); c.fillStyle = '#e4dccb'; c.fill(); c.save(); c.clip(); c.lineWidth = 64; c.strokeStyle = '#d3c8b2'; c.stroke(); c.lineWidth = 42; c.strokeStyle = '#7fb257'; c.stroke(); c.lineWidth = 24; c.strokeStyle = '#efe9dc'; c.stroke();
  for (let i = 0; i < 130; i++) { const x = B.x0 + R() * (B.x1 - B.x0), y = B.y0 - h + R() * (B.y1 - B.y0); if (!WU.inPoly(x, y, t)) continue; if (i % 3) { c.fillStyle = ['#4c8f45', '#6aa648', '#8cc152'][i % 5 % 3]; c.beginPath(); c.ellipse(x, y, 9 + R() * 12, 6 + R() * 6, 0, 0, TAU); c.fill(); } else if (i % 9 === 0) { box(x - 13, y - 9, 26, 15, '#cfd6d8'); box(x - 13, y + 4, 26, 3, '#9aa4a8'); } }
  c.restore(); c.lineWidth = 5; c.strokeStyle = '#fff'; WU.trace(c, t); c.stroke(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(70,55,75,.5)'; c.stroke();
  // name board standing on the front edge of the roof
  const s = p.reduce((a, q) => q[1] > a[1] ? q : a), X = s[0] - 175, Y = s[1] - h - 62; for (const o of [-80, 80]) box(X + o - 2, Y + 16, 4, 40, '#8d959b'); c.fillStyle = '#17408b'; rr(c, X - 118, Y - 30, 236, 52, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); box(X - 118, Y + 13, 236, 4, '#e2402f');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 30px ${FONT}`; c.fillText('VAS', X - 74, Y - 6); c.font = `700 12.5px ${FONT}`; c.fillText('Vietnam Australia', X + 38, Y - 14); c.fillText('International School', X + 38, Y + 2);
}
const BLOOM = ['#d8327e', '#ee5f9d', '#c42a6a'];
// Sarica: pink granite with louvre bands and ribbon windows, a grey canopy over brown shopfronts, bougainvillea spilling off the terrace.
function granite(c, L, h, P, R) {
  const box = (x, y, w, H, f) => { c.fillStyle = f; c.fillRect(x, y, w, H); }, n = Math.max(1, Math.round(L / 58)), bw = L / n, G = 30, fh = (h - G - 8) / 3;
  c.fillStyle = 'rgba(120,60,50,.13)'; for (let y = -h + 6, r = 0; y < -G; y += 9, r++) { c.fillRect(0, y, L, 1); for (let x = r % 2 * 11; x < L; x += 22) c.fillRect(x, y, 1, 9); }
  for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) {
    const x = i * bw + 6, w = bw - 12, y = -h + 9 + f * fh; if (w < 6) continue;
    box(x, y, w, 5, '#6f6464'); c.fillStyle = '#a39794'; for (let k = 1; k < 5; k += 2) c.fillRect(x, y + k, w, .8);
    box(x, y + 6, w, fh - 10, '#4d5f6b'); for (let k = 0; k < 3; k++) box(x + 1 + k * (w - 1) / 3, y + 7, (w - 1) / 3 - 1.5, fh - 12, R() < .16 ? '#ffd98a' : k % 2 ? P.g : '#a9c6d3'); box(x, y + fh - 4, w, 1.5, '#f3d9cb');
  }
  box(0, -G, L, G, '#a06a52'); c.fillStyle = 'rgba(70,30,25,.16)'; for (let x = 0; x < L; x += 19) c.fillRect(x, -G, 1, G);
  for (let i = 0; i < n; i++) { const x = i * bw + 8, w = bw - 16, q = R(); if (w < 8) continue; box(x, -G + 8, w, G - 8, '#33404a'); if (q < .35) { c.fillStyle = '#8d8a8a'; for (let y = -G + 9; y < -1; y += 3) c.fillRect(x + 1, y, w - 2, 2); } else { box(x + 2, -G + 10, w * .45, G - 11, '#ffe0a0'); box(x + 4 + w * .45, -G + 10, w * .55 - 6, G - 11, '#9fc0cc'); } }
  c.fillStyle = '#5f9546'; for (let x = 3; x < L - 4; x += 8) if (R() < .6) { c.beginPath(); c.arc(x, -2, 4, 0, TAU); c.fill(); }
  box(0, -G + 3, L, 4, 'rgba(40,20,30,.3)'); box(-.5, -G - 2, L + 1, 5, '#b9bcbd'); box(-.5, -G - 2, L + 1, 1.5, '#e3e5e5');
  for (let x = 0; x < L; x += 5) { const d = 3 + Math.max(0, Math.sin(x * .045 + L) * 9) + R() * 5; for (let y = 0; y < d; y += 4) { c.fillStyle = R() < .38 ? BLOOM[R() * 3 | 0] : R() < .5 ? '#5c9a45' : '#447a38'; c.beginPath(); c.arc(x + R() * 4, -h + y, 3.2, 0, TAU); c.fill(); } }
}
// White set-back floors above the garden terrace.
function upper(c, B, R) {
  const H = 40, p = B.up.map(q => [q[0], q[1] - B.h]), n = p.length; c.fillStyle = 'rgba(50,35,60,.2)'; WU.trace(c, p.map(q => [q[0] + 16, q[1] + 8])); c.fill();
  p.map((a, i) => [p[(i + 1) % n], a]).filter(([a, b]) => b[0] > a[0] + .5).sort((s, t) => s[0][1] + s[1][1] - t[0][1] - t[1][1]).forEach(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; c.save(); c.transform(ux, uy, 0, 1, a[0], a[1]); c.fillStyle = shade('#f3f0ea', .84 + ux * .1 - uy * .1); c.fillRect(-.5, -H, L + 1, H);
    const m = Math.max(1, Math.round(L / 30)), w = L / m; for (let f = 0; f < 3; f++) for (let i = 0; i < m; i++) { c.fillStyle = R() < .2 ? '#ffd98a' : '#86a9bb'; c.fillRect(i * w + 3, -H + 3 + f * 13, w - 6, 7); c.fillStyle = 'rgba(190,225,235,.9)'; c.fillRect(i * w + 1, -H + 9 + f * 13, w - 2, 3); } c.restore(); });
  const t = p.map(q => [q[0], q[1] - H]); WU.trace(c, t); c.fillStyle = '#dcd8cf'; c.fill(); c.save(); c.clip(); c.lineWidth = 8; c.strokeStyle = '#fbf9f4'; c.stroke();
  for (let i = 1; i < 7; i++) { const e = i / 7, l = [t[0][0] + (t[3][0] - t[0][0]) * e, t[0][1] + (t[3][1] - t[0][1]) * e], r = [t[1][0] + (t[2][0] - t[1][0]) * e, t[1][1] + (t[2][1] - t[1][1]) * e], x = l[0] + (r[0] - l[0]) * (.3 + R() * .4), y = l[1] + (r[1] - l[1]) * .5; c.fillStyle = 'rgba(40,30,60,.18)'; c.fillRect(x - 10, y - 2, 28, 10); c.fillStyle = i % 2 ? '#eef0ef' : '#9fb7c4'; c.fillRect(x - 13, y - 12, 26, 15); c.fillStyle = i % 2 ? '#8d979c' : '#d3e6ee'; c.fillRect(x - 9, y - 9, i % 2 ? 8 : 18, i % 2 ? 8 : 3); }
  c.restore(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(70,55,75,.4)'; c.stroke();
}
// Sarica B2 entrance: a tall steel canopy on posts over a glass lobby.
function lobby(c, B) {
  const [f0, , , f1] = B.p, bl = B.p[1], br = B.p[2], h = B.h, W = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]), ux = (f1[0] - f0[0]) / W, uy = (f1[1] - f0[1]) / W, IN = 16;
  const at = (u, b, z = 0) => [f0[0] + ux * u + uy * b, f0[1] + uy * u - ux * b - z], fill = (f, ...p) => { WU.trace(c, p); c.fillStyle = f; c.fill(); }, box = (x, y, w, H, f) => { c.fillStyle = f; c.fillRect(x, y, w, H); };
  const face = (b, fn) => { const o = at(0, b); c.save(); c.transform(ux, uy, 0, 1, o[0], o[1]); fn(); c.restore(); };
  c.lineJoin = 'round'; fill('#d9cfc4', f0, bl, br, f1);
  face(IN, () => { // glass, gold name, flowers in the hall
    box(0, -h, W, h, '#8e5d49'); box(6, -h, W - 12, h, '#58727a'); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#3f5259'); g.addColorStop(.5, '#a9c4c0'); g.addColorStop(1, '#ffe6b0'); c.fillStyle = g; c.fillRect(8, -h, W - 16, h);
    for (let i = 0; i < 26; i++) { c.fillStyle = ['#f2c531', '#ffde59', '#5c9a45', '#e2452f'][i % 4]; c.beginPath(); c.arc(14 + (i * 37 % 100) / 100 * (W - 28), -8 - (i * 53 % 14), 3.2, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(240,248,248,.75)'; c.lineWidth = 1.2; for (let k = 1; k < 5; k++) { const x = 8 + k * (W - 16) / 5; c.beginPath(); c.moveTo(x, -33); c.lineTo(x, 0); c.stroke(); } c.beginPath(); c.moveTo(8, -33); c.lineTo(W - 8, -33); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = '#4a2f1c'; c.fillStyle = '#ffd98c'; c.font = `700 14px ${FONT}`; c.strokeText('Sarica', W / 2, -58); c.fillText('Sarica', W / 2, -58); c.font = `800 22px ${FONT}`; c.strokeText('B2', W / 2, -42); c.fillText('B2', W / 2, -42);
    box(W / 2 - 12, -31, 24, 31, '#fff1c9'); box(W / 2 - 14, -33, 28, 2.5, '#e8eded'); box(W / 2 - 14, -33, 2, 33, '#e8eded'); box(W / 2 + 12, -33, 2, 33, '#e8eded'); // open doorway
  });
  fill('#9b6550', at(W, IN), br, [br[0], br[1] - h], at(W, IN, h));
  face(3, () => { for (const x of [4, W - 4]) { box(x - 3, -h, 6, h, '#a7adb0'); box(x - 3, -h, 2, h, '#dfe3e4'); box(x - 5, -3, 10, 3, '#8b8f92'); } });
  // canopy: ribbed metal top and a deep front edge
  const T = 9, t = [[f0[0] - 6 * ux, f0[1] - 6 * uy], bl, br, [f1[0] + 6 * ux, f1[1] + 6 * uy]].map(q => [q[0], q[1] - h - T]); fill('#b4babd', ...t); c.save(); WU.trace(c, t); c.clip(); c.strokeStyle = 'rgba(90,100,108,.45)'; c.lineWidth = 1.5; for (let u = 4; u < W; u += 11) { c.beginPath(); c.moveTo(...at(u, 0, h + T)); c.lineTo(...at(u, 100, h + T)); c.stroke(); } c.restore();
  face(0, () => { box(-6, -h - T, W + 12, T + 3, '#7f878b'); box(-6, -h - T, W + 12, 2.5, '#eef1f1'); box(-6, -h + 1, W + 12, 2, '#565d61'); });
}
function wall(c, B, L, h, P, R, uy) {
  const k = B.k, win = (x, y, w, hh, lit) => { c.fillStyle = lit ? '#ffd67d' : P.g; c.fillRect(x, y, w, hh); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y, w * .4, hh * .5); };
  if (L < 14) return;
  if (k === 'terrace') return granite(c, L, h, P, R);
  if (k === 'villa') {
    const m = Math.max(1, Math.round(L / 46)); for (let i = 0; i < m; i++) { const x = (i + .5) * L / m; win(x - 9, -h + 12, 18, 16, R() < .3); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.strokeRect(x - 9, -h + 12, 18, 16); }
    c.fillStyle = '#7aa04b'; for (let x = 4; x < L; x += 12) { c.beginPath(); c.arc(x, -2, 6, 0, TAU); c.fill(); } return;
  }
  if (k === 'shell') { const m = Math.max(1, Math.round(L / 34)); for (let f = 0; f < 3; f++) for (let i = 0; i < m; i++) { c.fillStyle = '#3e3a45'; c.fillRect(i * L / m + 5, -h + 7 + f * h / 3, L / m - 10, h / 3 - 10); } c.strokeStyle = '#c46a3a'; c.lineWidth = 1.5; for (let x = 8; x < L; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h - 8); c.stroke(); } return; }
  if (k === 'glass') { for (let y = 0; y < h; y += 17) for (let x = 0; x < L; x += 17) { c.fillStyle = `rgba(${R() < .15 ? '255,225,150' : '165,225,245'},${.12 + R() * .4})`; c.fillRect(x + 1, -h + y + 1, Math.min(15, L - x - 1), 15); } return; }
  if (k === 'wall' || k === 'counter') { c.fillStyle = 'rgba(80,50,40,.25)'; c.fillRect(0, -6, L, 6); return; }
  if (k === 'front') { c.fillStyle = B.c || '#888'; c.fillRect(0, -h, L, 26); c.fillStyle = 'rgba(160,215,230,.55)'; for (let x = 6; x + 40 < L; x += 48) { c.fillRect(x, -h + 32, 42, h - 38); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 4, -h + 34, 8, h - 44); c.fillStyle = 'rgba(160,215,230,.55)'; } c.fillStyle = '#fff'; c.font = `800 17px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(B.t || '', L / 2, -h + 14, L - 10); return; }
  if (k === 'shelf') { const C = ['#e2574c', '#f2b134', '#4fb0a5', '#5b7fd1', '#e88cb0', '#8bc34a', '#fff3d6']; for (let y = 0; y < 2; y++) { for (let x = 3; x < L - 7; x += 9) { c.fillStyle = C[R() * 7 | 0]; const q = 9 + R() * 5; c.fillRect(x, -h + 17 + y * 19 - q + 3, 7, q); } c.fillStyle = '#7d5a34'; c.fillRect(0, -h + 20 + y * 19, L, 3); } return; }
  if (k === 'mall') {
    c.fillStyle = '#4a86a8'; c.fillRect(0, -44, L, 40); c.fillStyle = 'rgba(255,235,170,.55)'; for (let x = 4; x < L - 20; x += 26) c.fillRect(x, -40, 21, 34);
    c.strokeStyle = 'rgba(80,100,115,.35)'; c.lineWidth = 2; for (let x = 0; x < L; x += 14) { c.beginPath(); c.moveTo(x, -h + 4); c.lineTo(x, -48); c.stroke(); } c.fillStyle = '#d3203a'; c.fillRect(0, -50, L, 5); return;
  }
  const g = k === 'office' ? 0 : 26, fh = k === 'tower' ? 17 : 19, m = Math.max(1, Math.round(L / (k === 'tower' ? 25 : 28))), cw = L / m;
  if (g) { // ground-floor shopfronts with awnings
    const C = ['#c8463c', '#2f7d6b', '#3b5f9c', '#d98c2b', '#7a4a7d', '#456b3a'];
    for (let x = 0; x < L - 20; x += 56) { const w = Math.min(52, L - x - 3); c.fillStyle = '#3d5560'; c.fillRect(x + 3, -g + 7, w - 3, g - 7); c.fillStyle = '#ffdf9a'; c.fillRect(x + 7, -g + 11, w * .4, g - 15); c.fillStyle = C[R() * 6 | 0]; c.fillRect(x + 1, -g - 3, w + 1, 9); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < w; i += 10) c.fillRect(x + 1 + i, -g + 1, 5, 5); }
  }
  for (let y = -h + (k === 'tower' ? 26 : 9); y < -g - fh + 3; y += fh) for (let i = 0; i < m; i++) {
    win(i * cw + 5, y + 2, cw - 10, fh - 8, R() < .22);
    if (k === 'tower' && i % 3 === 1) { c.fillStyle = '#c3b9a6'; c.fillRect(i * cw + 1, y + fh - 8, cw - 2, 5); if (R() < .4) { c.fillStyle = '#6fa04c'; c.fillRect(i * cw + 4, y + fh - 11, cw * .5, 4); } }
    else if (k === 'shop' && R() < .22) { c.fillStyle = '#f7f7f2'; c.fillRect(i * cw + 7, y + fh - 8, 10, 6); c.fillStyle = '#9aa'; c.fillRect(i * cw + 9, y + fh - 6, 4, 3); }
  }
  c.fillStyle = 'rgba(70,50,60,.18)'; c.fillRect(0, -5, L, 5);
}
function roof(c, B, P, R) {
  const p = B.p.map(q => [q[0], q[1] - B.h]), n = p.length, cx = p.reduce((s, q) => s + q[0], 0) / n, cy = p.reduce((s, q) => s + q[1], 0) / n;
  c.lineJoin = 'round';
  if (B.k === 'villa') {
    const tip = [cx, cy - 20], C = R() < .8 ? '#cf5f40' : '#b9523a', o = p.map(q => [cx + (q[0] - cx) * 1.1, cy + (q[1] - cy) * 1.1 + 2]);
    const T = o.map((a, i) => [a, o[(i + 1) % n]]).sort((a, b) => a[0][1] + a[1][1] - b[0][1] - b[1][1]);
    for (const [a, b] of T) {
      const nx = (b[1] - a[1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...tip); c.closePath(); c.fillStyle = shade(C, 1 - nx / L * .2 + (b[0] > a[0] ? .1 : -.04)); c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(90,20,15,.22)'; c.lineWidth = 1.4; for (let t = .12; t < 1; t += .13) { c.beginPath(); c.moveTo(a[0] + (tip[0] - a[0]) * t, a[1] + (tip[1] - a[1]) * t); c.lineTo(b[0] + (tip[0] - b[0]) * t, b[1] + (tip[1] - b[1]) * t); c.stroke(); } c.restore();
      if (L > 40) { c.strokeStyle = 'rgba(255,190,150,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(...tip); c.stroke(); }
    }
    return;
  }
  WU.trace(c, p); c.fillStyle = P.r; c.fill(); c.save(); c.clip();
  c.lineWidth = 12; c.strokeStyle = 'rgba(60,50,70,.2)'; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fbf8f0'; if (B.k !== 'shell') c.stroke();
  const inside = (x, y) => WU.inPoly(x, y, p) && WU.inPoly(x - 16, y - 10, p) && WU.inPoly(x + 16, y + 10, p);
  const spot = f => { for (let i = 0; i < 12; i++) { const x = B.x0 + R() * (B.x1 - B.x0), y = B.y0 - B.h + R() * (B.y1 - B.y0); if (inside(x, y)) return f(x, y); } };
  const A = Math.abs(WU.area(p));
  if (B.k === 'shell') { for (let i = 0; i < 8; i++) spot((x, y) => { c.strokeStyle = '#c4703f'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14); c.stroke(); }); }
  else if (B.k === 'terrace') { // stepped green roof terraces with timber decks
    for (let i = 0; i < 70; i++) spot((x, y) => { c.save(); c.translate(x, y); c.rotate(-.5); c.fillStyle = i % 4 ? '#6aa84f' : '#b98f5f'; rr(c, -26, -14, 52, 28, 4); c.fill(); c.strokeStyle = 'rgba(255,250,235,.8)'; c.lineWidth = 2.5; c.stroke(); if (i % 4) for (let j = 0; j < 5; j++) { c.fillStyle = j % 2 ? '#4a8a3e' : '#93c763'; c.beginPath(); c.arc(-18 + j * 9, (j % 2) * 6 - 3, 6, 0, TAU); c.fill(); } else { c.strokeStyle = 'rgba(80,50,30,.3)'; c.lineWidth = 1; for (let j = -20; j < 26; j += 7) { c.beginPath(); c.moveTo(j, -13); c.lineTo(j, 13); c.stroke(); } } c.restore(); });
  } else if (['shop', 'tower', 'mall', 'office', 'glass'].includes(B.k)) {
    const m = Math.min(26, A / 9000 + 2);
    for (let i = 0; i < m; i++) spot((x, y) => {
      const q = R();
      if (q < .4) { c.fillStyle = 'rgba(40,30,60,.2)'; c.fillRect(x - 7, y, 22, 7); c.fillStyle = '#eceae4'; c.fillRect(x - 9, y - 9, 18, 13); c.fillStyle = '#8d979c'; c.beginPath(); c.arc(x, y - 3, 4.5, 0, TAU); c.fill(); }
      else if (q < .7) { c.fillStyle = '#9fb0ba'; rr(c, x - 13, y - 8, 26, 12, 6); c.fill(); c.fillStyle = '#e4eef2'; c.fillRect(x - 9, y - 6, 18, 3); c.fillStyle = '#566'; c.fillRect(x - 9, y + 4, 3, 4); c.fillRect(x + 6, y + 4, 3, 4); }
      else { c.fillStyle = '#5d9a4a'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + (j - 2) * 6, y + (j % 2) * 4, 5, 0, TAU); c.fill(); } }
    });
    if (B.k === 'office') { const w = (B.x1 - B.x0) * .27, hh = (B.y1 - B.y0) * .2; c.save(); c.translate(cx + 10, cy + 10); c.transform(1, -.55, .35, 1, 0, 0); c.fillStyle = '#dfe6e6'; c.fillRect(-w, -hh, w * 2, hh * 2); c.fillStyle = '#a9cbd6'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) c.fillRect(-w + 8 + i * (w * 2 - 8) / 6, -hh + 8 + j * (hh * 2 - 8) / 3, (w * 2 - 8) / 6 - 8, (hh * 2 - 8) / 3 - 8); c.restore(); }
    if (B.k === 'tower') { c.strokeStyle = '#a58d70'; c.lineWidth = 3; for (let y = B.y0 - B.h; y < B.y1 - B.h; y += 12) { c.beginPath(); c.moveTo(cx - 60, y); c.lineTo(cx + 60, y - 16); if (Math.abs(y - cy) < 60) c.stroke(); } }
    if (B.k === 'mall') { c.fillStyle = '#b7d7e4'; c.save(); c.translate(cx - 60, cy + 10); c.rotate(-.46); for (let i = 0; i < 9; i++) c.fillRect(-420 + i * 78, -60, 64, 120); c.restore(); }
  }
  c.restore(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(70,55,75,.45)'; WU.trace(c, p); c.stroke(); if (B.up) upper(c, B, R);
}

// ---------- sprites (cached). Anchor is the ground contact point.
const cache = {};
function sprite(k, w, h, ax, ay, f) { if (!cache[k]) { const cv = canvas(w * RS, h * RS), c = cv.getContext('2d'); c.scale(RS, RS); c.translate(ax, ay); c.lineJoin = c.lineCap = 'round'; f(c, rng(k.length * 99 + k.charCodeAt(k.length - 1))); cache[k] = { cv, w, h, ax, ay }; } return cache[k]; }
const blobs = (c, R, n, rx, ry, cy, cols) => { for (const [i, col] of cols.entries()) { c.fillStyle = col; for (let j = 0; j < n; j++) { const a = j / n * TAU + i, d = .45 + R() * .5, s = 1 - i * .2; c.beginPath(); c.arc(Math.cos(a) * rx * d * s - i * 4, cy + Math.sin(a) * ry * d * s - i * 6, (rx * .42) * (1 - i * .16), 0, TAU); c.fill(); } } };
const SP = {
  flag: () => sprite('flag', 44, 84, 10, 78, c => { c.strokeStyle = '#8f9598'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -70); c.stroke(); c.fillStyle = '#da251d'; c.beginPath(); c.moveTo(1, -69); c.quadraticCurveTo(10, -74, 27, -67); c.lineTo(27, -49); c.quadraticCurveTo(10, -56, 1, -51); c.fill(); c.fillStyle = '#ffdf2b'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.3 : 5.6; c.lineTo(14 + Math.cos(a) * r, -61 + Math.sin(a) * r); } c.fill(); }),
  tree: v => sprite('tree' + v, 150, 170, 75, 155, (c, R) => { c.strokeStyle = '#6b4a35'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(1, -52); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(0, -40); c.lineTo(-20, -70); c.moveTo(0, -44); c.lineTo(20, -74); c.stroke(); blobs(c, R, 9, 48, 32, -90, v % 2 ? ['#2f6a3a', '#44863f', '#6aa648'] : ['#356f37', '#4f913f', '#80b54c']); if (v > 1) for (let i = 0; i < 44; i++) { c.fillStyle = R() < .5 ? '#ffcf3d' : '#ffe27a'; c.beginPath(); c.arc((R() - .5) * 100, -92 + (R() - .5) * 62, 3.4, 0, TAU); c.fill(); } }),
  tier: v => sprite('tier' + v, 150, 175, 75, 160, (c, R) => { c.strokeStyle = '#7a5a42'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -125); c.stroke(); [[-66, 56, 15], [-94, 42, 13], [-119, 25, 11]].forEach(([y, w, h], i) => { c.fillStyle = '#2f7040'; c.beginPath(); c.ellipse(0, y, w, h, 0, 0, TAU); c.fill(); c.fillStyle = '#5da24b'; c.beginPath(); c.ellipse(-3, y - 4, w * .9, h * .75, 0, 0, TAU); c.fill(); c.fillStyle = '#9ccb5e'; for (let j = 0; j < 14; j++) { const a = R() * TAU; c.beginPath(); c.ellipse(Math.cos(a) * w * .6 - 4, y - 5 + Math.sin(a) * h * .4, 5, 2.4, 0, 0, TAU); c.fill(); } }); }),
  palm: v => sprite('palm' + v, 170, 180, 85, 160, (c, R) => { const lx = v ? 14 : -12; c.strokeStyle = '#8f7355'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-lx * .5, -60, lx, -104); c.stroke(); c.strokeStyle = 'rgba(60,40,30,.35)'; c.lineWidth = 1.5; for (let i = 1; i < 11; i++) { c.beginPath(); c.moveTo(-4, -i * 9); c.lineTo(5, -i * 9 - 1); c.stroke(); } for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.12 + i * 1.24 * Math.PI / 10, L = 58 + R() * 12, ex = lx + Math.cos(a) * L, ey = -104 + Math.sin(a) * L * .55 + 26; for (const [w, col] of [[11, '#2c6b3c'], [6, '#5fa348'], [2, '#a8cf66']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(lx, -104); c.quadraticCurveTo(lx + Math.cos(a) * L * .6, -112 + Math.sin(a) * L * .7, ex, ey); c.stroke(); } } c.fillStyle = '#8a5a2c'; for (const q of [-6, 2, 8]) { c.beginPath(); c.arc(lx + q, -98, 5, 0, TAU); c.fill(); } }),
  bush: v => sprite('bush' + v, 60, 44, 30, 36, (c, R) => { blobs(c, R, 6, 18, 10, -10, ['#2f6a3a', '#4b8d42', '#79b04f']); if (v) for (let i = 0; i < 16; i++) { c.fillStyle = v > 1 ? '#ff6fae' : '#ff9a4a'; c.beginPath(); c.arc((R() - .5) * 40, -14 + (R() - .5) * 20, 2.6, 0, TAU); c.fill(); } }),
  lamp: () => sprite('lamp', 40, 110, 20, 102, c => { c.strokeStyle = '#26262e'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -80); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.stroke(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.moveTo(-7, -92); c.lineTo(7, -92); c.lineTo(4, -80); c.lineTo(-4, -80); c.fill(); c.fillStyle = '#26262e'; c.beginPath(); c.moveTo(-11, -91); c.quadraticCurveTo(0, -104, 11, -91); c.fill(); }),
  funnel: v => sprite('funnel' + v, 170, 170, 85, 155, c => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#d6cfbf'); c.fillStyle = g; c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(-8, -70, -70, -122); c.lineTo(70, -122); c.quadraticCurveTo(8, -70, 9, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,135,115,.55)'; c.lineWidth = 1.2; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 1.4, 0); c.quadraticCurveTo(i * 1.3, -70, i * 11.6, -122 + Math.sqrt(1 - (i / 6.05) ** 2) * 16); c.stroke(); } c.fillStyle = '#f3eddd'; c.beginPath(); c.ellipse(0, -122, 70, 17, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fffef8'; c.stroke(); c.fillStyle = '#c9bfa9'; c.beginPath(); c.ellipse(0, -119, 54, 10, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(0, -114); c.lineTo(Math.cos(a) * 68, -122 + Math.sin(a) * 16); c.stroke(); } }),
  bench: () => sprite('bench', 60, 36, 30, 28, c => { c.fillStyle = '#33323b'; for (const x of [-20, 17]) c.fillRect(x, -12, 3, 13); c.fillStyle = '#a86b3c'; c.fillRect(-25, -22, 50, 7); c.fillStyle = '#c98a52'; c.fillRect(-25, -14, 50, 6); }),
  bike: v => sprite('bike' + v, 62, 46, 31, 38, c => { const C = ['#d0423c', '#3d74b8', '#f0efe9', '#2f8f7a'][v]; c.fillStyle = '#26242c'; for (const x of [-16, 16]) { c.beginPath(); c.arc(x, -7, 8, 0, TAU); c.fill(); } c.fillStyle = '#a8adb3'; for (const x of [-16, 16]) { c.beginPath(); c.arc(x, -7, 3.4, 0, TAU); c.fill(); } c.fillStyle = C; c.beginPath(); c.moveTo(-22, -16); c.lineTo(-2, -18); c.lineTo(4, -8); c.lineTo(10, -10); c.lineTo(14, -27); c.lineTo(20, -24); c.lineTo(16, -6); c.lineTo(-4, -4); c.closePath(); c.fill(); c.fillStyle = '#26242c'; rr(c, -21, -21, 22, 5, 2); c.fill(); c.strokeStyle = '#26242c'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, -28); c.lineTo(8, -32); c.stroke(); c.fillStyle = '#fff2b8'; c.fillRect(18, -24, 4, 4); }),
  cone: () => sprite('cone', 24, 30, 12, 26, c => { c.fillStyle = '#e8622c'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-2, -20); c.lineTo(2, -20); c.lineTo(9, 0); c.fill(); c.fillStyle = '#fff'; c.fillRect(-5, -11, 10, 4); }),
  table: () => sprite('table', 80, 60, 40, 42, c => { c.fillStyle = '#d14b3d'; for (const [x, y] of [[-26, 0], [26, 0], [0, 10]]) { rr(c, x - 7, y - 10, 14, 12, 3); c.fill(); } c.fillStyle = '#8c8a88'; c.fillRect(-3, -14, 6, 14); c.fillStyle = '#e8edf0'; c.beginPath(); c.ellipse(0, -18, 22, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#c84b32'; c.beginPath(); c.ellipse(-6, -19, 6, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = '#6fae52'; c.beginPath(); c.arc(8, -19, 3, 0, TAU); c.fill(); }),
  plant: () => sprite('plant', 60, 80, 30, 72, (c, R) => { c.fillStyle = '#c9a27a'; c.beginPath(); c.moveTo(-13, -18); c.lineTo(13, -18); c.lineTo(9, 0); c.lineTo(-9, 0); c.fill(); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; c.strokeStyle = i % 2 ? '#3f8445' : '#67a64e'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(Math.cos(a) * 12, -40, Math.cos(a) * 24, -34 + Math.sin(a) * 26); c.stroke(); } }),
  beso: () => sprite('beso', 150, 60, 75, 50, c => { // the name in big white letters
    c.fillStyle = 'rgba(24,20,45,.22)'; c.beginPath(); c.ellipse(4, 1, 68, 7, 0, 0, TAU); c.fill(); c.font = `900 46px ${FONT}`; c.textAlign = 'center'; for (let i = 5; i >= 0; i--) { c.fillStyle = i ? '#a9aeb8' : '#fff'; c.fillText('BESO', i * .8, -i * .6, 132); } c.lineWidth = 1.2; c.strokeStyle = INK; c.strokeText('BESO', 0, 0, 132); }),
  bus: () => sprite('bus', 270, 130, 135, 112, c => { c.fillStyle = 'rgba(20,20,40,.25)'; c.beginPath(); c.ellipse(8, 2, 128, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#2f8f6a'; rr(c, -122, -92, 244, 84, 12); c.fill(); c.fillStyle = '#e8f2ea'; rr(c, -122, -92, 244, 24, 12); c.fill(); c.fillStyle = '#ffcf3d'; c.fillRect(-122, -32, 244, 8); c.fillStyle = '#23323c'; for (let i = 0; i < 5; i++) { rr(c, -112 + i * 38, -70, 32, 30, 4); c.fill(); } rr(c, 82, -72, 34, 58, 4); c.fill(); c.fillStyle = 'rgba(255,230,150,.5)'; for (let i = 0; i < 5; i++) c.fillRect(-108 + i * 38, -66, 12, 20); for (const x of [-78, 58]) { c.fillStyle = '#1e1d24'; c.beginPath(); c.arc(x, -8, 15, 0, TAU); c.fill(); c.fillStyle = '#a9adb2'; c.beginPath(); c.arc(x, -8, 7, 0, TAU); c.fill(); } c.fillStyle = '#1f5f47'; c.font = `800 15px ${FONT}`; c.textAlign = 'center'; c.fillText('SALA RESCUE BUS', -20, -75); }),
};
function car(ang, col) { const k = 'car' + ang.toFixed(1) + col; return sprite(k, 150, 130, 75, 75, c => {
  const rot = (x, y) => [x * Math.cos(ang) - y * Math.sin(ang), (x * Math.sin(ang) + y * Math.cos(ang)) * .85], box = (l, w, z0, z1, C, top) => { const q = [[-l, -w], [l, -w], [l, w], [-l, w]].map(p => rot(...p)); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; if (b[0] < a[0]) { c.beginPath(); c.moveTo(a[0], a[1] - z0); c.lineTo(b[0], b[1] - z0); c.lineTo(b[0], b[1] - z1); c.lineTo(a[0], a[1] - z1); c.fillStyle = shade(C, .7 + .1 * i / 3); c.fill(); } } c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1] - z1) : c.moveTo(p[0], p[1] - z1)); c.closePath(); c.fillStyle = top || C; c.fill(); c.stroke(); };
  c.strokeStyle = 'rgba(40,30,50,.6)'; c.lineWidth = 1.5; c.fillStyle = 'rgba(20,20,40,.28)'; c.beginPath(); c.ellipse(5, 4, 54, 34, ang * .5, 0, TAU); c.fill(); box(46, 20, 0, 5, '#26242c'); box(46, 21, 4, 17, col); box(24, 17, 17, 29, '#48616f', col); const f = rot(45, 0); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(f[0], f[1] - 11, 4, 0, TAU); c.fill(); }); }
const put = (c, s, x, y, k = 1) => c.drawImage(s.cv, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);

// ---------- people
const limb = (c, x0, y0, mx, my, x1, y1, w, col) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.lineWidth = w + 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const LOOK = {
  hero: { skin: '#e2a67c', shirt: '#f4ecd8', pants: '#d9c7a0', shoe: '#8a5a3a', linen: 1 },
  walker: { skin: '#9dbb84', shirt: '#7d8a99', pants: '#4b4a5c', shoe: '#33313a', hair: '#3a3330', z: 1 },
  jogger: { skin: '#a9c98a', shirt: '#ff7f50', pants: '#33405e', shoe: '#e9e9e9', hair: '#41302a', band: '#fff', z: 1 },
  lady: { skin: '#a6bf93', shirt: '#b6669a', pants: '#6a3f63', shoe: '#3b2b3b', hair: '#2a2028', long: 1, z: 1 },
  rider: { skin: '#94b07d', shirt: '#ffd400', pants: '#22222c', shoe: '#f4f4f4', helmet: '#e8443a', bike: '#e8443a', z: 1 },
  guard: { skin: '#87a677', shirt: '#4a6ea9', pants: '#28365a', shoe: '#1c1c26', cap: '#28365a', fat: 1, z: 1 },
  boss: { skin: '#8fb073', shirt: '#f2efe6', pants: '#355e9d', shoe: '#c43c3c', hair: '#2d2624', fat: 1, tank: 1, z: 1, mic: 1 },
};
// Marathon runners wear their finisher shirts: VnExpress Marathon HCMC (42K pink, 21K navy), VMM black and blue, VJM green.
const RUN = [['#d92f86', 'VM', '#fff', 0, '#fff'], ['#1c2f66', 'VM', '#7ff0ff', 0, '#ff5fa8'], ['#17181d', 'VMM', '#38a3f5', '#1d4f86', '#38a3f5'], ['#1f9a52', 'VJM', '#fff', '#0f5c33', '#ffe14d']]
  .flatMap(([shirt, t, ink, fade, band], i) => [0, 1].map(j => ({ skin: j ? '#a6bf93' : '#a9c98a', shirt, tee: [t, ink, fade], pants: i === 2 ? '#2a5f9e' : '#23242e', shorts: 1, shoe: ['#d7ff3f', '#ff7a2f'][j], hair: j ? '#2a2028' : '#41302a', long: j, band, z: 1 })));
// Road bike under a cyclist, with legs on the pedals. The saddle is at the hips, the ground is at y 11.
function roadBike(c, col, ph) {
  const wheel = x => { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, 0, 10.5, 0, TAU); c.stroke(); c.strokeStyle = '#cfd4da'; c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 4; i++) { const a = ph * 1.4 + i * TAU / 8; c.moveTo(x + Math.cos(a) * 9.5, Math.sin(a) * 9.5); c.lineTo(x - Math.cos(a) * 9.5, -Math.sin(a) * 9.5); } c.stroke(); };
  const leg = q => { const a = ph * .7 + (q > 0 ? 0 : Math.PI), px = 1 + Math.cos(a) * 5, py = 1 + Math.sin(a) * 5; limb(c, -3, -15, 7, (py - 17) / 2, px, py - 2, 5.5, q > 0 ? '#22222c' : '#16161e'); c.fillStyle = '#f4f4f4'; c.strokeStyle = INK; c.lineWidth = 1.2; rr(c, px - 3.5, py - 3, 9, 4.5, 2); c.fill(); c.stroke(); };
  wheel(-17); wheel(19); leg(-1);
  const P = w => { c.lineWidth = w; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-7, -13); c.lineTo(1, 1); c.closePath(); c.moveTo(-7, -13); c.lineTo(14, -14); c.lineTo(1, 1); c.moveTo(19, 0); c.lineTo(14, -14); c.lineTo(13, -18); c.stroke(); }; c.strokeStyle = INK; P(4.4); c.strokeStyle = col; P(2.4);
  c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-12, -16); c.lineTo(-3, -16); c.moveTo(12, -18); c.lineTo(20, -18); c.quadraticCurveTo(24, -14, 18, -12); c.stroke(); leg(1);
}
const KID = [['#ff7a59', '#3b5b92'], ['#ffd23f', '#6b4c9a'], ['#4ecdc4', '#c44569'], ['#ff8fab', '#5b8e7d'], ['#8ac926', '#364f6b'], ['#b388eb', '#e07a5f']].map(([a, b], i) => ({ skin: '#f0bd94', shirt: a, pants: b, shoe: '#fff', hair: i % 2 ? '#2c2224' : '#4a3128', long: i % 2, kid: 1 }));
/* o: look, face(1/-1), back, ph, mv(0..1), s(scale), aim, swing(0..1|-1), side, weapon, arc, flash, wind(0..1), cower */
function human(c, x, y, o) {
  const l = o.look, z = l.z, f = o.face, s = o.s || 1, mv = o.mv, sw = Math.sin(o.ph), W = l.fat ? 1.45 : 1;
  c.save(); c.translate(x, y); c.scale(f * s, s); c.lineCap = c.lineJoin = 'round';
  if (o.fall) { c.rotate(-o.fall * 1.5); c.globalAlpha *= 1 - Math.max(0, o.fall - .6) * 2.5; }
  if (l.bike) c.translate(0, -11);
  const bob = l.bike ? 0 : Math.abs(sw) * 2 * mv + (mv < .1 ? Math.sin(o.t * 2.4) * .7 : 0), lean = l.bike ? 6 : z ? 3 + Math.sin(o.ph * .5) * 1.5 : mv * 1.5;
  if (o.cower) c.scale(1.06, .82);
  const T = l.fat ? 12 : 8.5; // torso half-width
  if (l.bike) roadBike(c, l.bike, o.ph);
  else for (const q of [-1, 1]) { const k = sw * q * mv * (l.shorts ? 1.5 : 1), hx = q * 4 * W, fx = hx + k * 7, fy = -Math.max(0, -k * q * q) * 4; limb(c, hx, -16 - bob, hx + k * 4 + 1, -8, fx, fy - 4, l.linen ? 8 : l.shorts ? 5 : 6.5, shade(l.shorts ? l.skin : l.pants, q < 0 ? .85 : 1)); if (l.shorts) limb(c, hx, -16 - bob, hx + k * 2, -13, hx + k * 3, -10, 7.5, shade(l.pants, q < 0 ? .85 : 1)); c.fillStyle = INK; rr(c, fx - 5, fy - 5, 12, 6.5, 3); c.fill(); c.fillStyle = l.shoe; rr(c, fx - 3.6, fy - 4, 9.4, 4, 2); c.fill(); }
  const by = -bob, arm = (sx, ex, ey, front) => { const sh = [sx + lean * .5, -32 + by], m = [(sh[0] + ex) / 2 - 2, (sh[1] + ey) / 2 + 4]; limb(c, ...sh, ...m, ex, ey, 5, l.tank ? l.skin : shade(l.skin, .95)); if (!l.tank) limb(c, ...sh, sh[0] + (m[0] - sh[0]) * .6, sh[1] + (m[1] - sh[1]) * .6, sh[0] + (ex - sh[0]) * .55, sh[1] + (ey - sh[1]) * .55 + 1.5, l.linen ? 8 : 6.5, shade(l.shirt, front ? .97 : .82)); c.fillStyle = l.skin; c.beginPath(); c.arc(ex, ey, 3.7, 0, TAU); c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); };
  // weapon hand
  let hand = [11 * W + sw * -4 * mv, -19 + by], wa = -1.15, la = o.aim === undefined ? 0 : (f < 0 ? Math.PI - o.aim : o.aim);
  if (o.swing >= 0 && o.swing <= 1) { const e = 1 - (1 - o.swing) ** 3; wa = la + (e - .5) * o.arc * o.side * f; hand = [Math.cos(wa) * 15 + 2, -25 + by + Math.sin(wa) * 11]; }
  const drawW = () => { if (o.weapon) weapon(c, o.weapon, hand[0], hand[1], wa); };
  const wb = o.swing >= 0 && Math.sin(wa) < -.3 || o.back; if (wb) { drawW(); arm(7 * W, ...hand); }
  // back arm
  if (z) { const r = (o.wind || 0) * 9; arm(-5 * W, 15 - r + lean, -29 + by - r + Math.sin(o.ph) * 1.5, 0); } else if (o.cower) arm(-6, 3, -40, 0); else arm(-8, -10 + sw * 5 * mv, -18 + by, 0);
  // torso
  c.beginPath(); c.moveTo(-T + lean, -36 + by); c.quadraticCurveTo(lean, -39 + by, T + lean, -36 + by); c.quadraticCurveTo(T + 2 + (l.fat ? 4 : 0), -25 + by, T + 1, -13 + by); c.quadraticCurveTo(0, -10 + by, -T - 1, -13 + by); c.quadraticCurveTo(-T - 1, -26 + by, -T + lean, -36 + by); c.closePath(); c.fillStyle = l.shirt; c.fill(); c.save(); c.clip();
  c.fillStyle = 'rgba(60,40,80,.16)'; c.fillRect(-T - 3, -40 + by, 7, 30);
  if (l.linen) { c.strokeStyle = 'rgba(160,135,95,.55)'; c.lineWidth = 1.1; for (const q of [-5, 0, 5]) { c.beginPath(); c.moveTo(q, -28 + by); c.quadraticCurveTo(q + 2, -20 + by, q - 1, -12 + by); c.stroke(); } if (!o.back) { c.fillStyle = l.skin; c.beginPath(); c.moveTo(-1 + lean, -38 + by); c.lineTo(8 + lean, -38 + by); c.lineTo(4 + lean, -28 + by); c.fill(); c.strokeStyle = '#b9a478'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(4 + lean, -28 + by); c.lineTo(4, -12 + by); c.stroke(); } }
  if (l.cap) { c.fillStyle = '#e8c84a'; c.fillRect(4, -33 + by, 5, 4); c.fillStyle = '#161620'; c.fillRect(-20, -17 + by, 40, 4); }
  if (l.tee) { const [t, ink, fade] = l.tee; if (fade) { const g = c.createLinearGradient(0, -36 + by, 0, -12 + by); g.addColorStop(.35, l.shirt); g.addColorStop(1, fade); c.fillStyle = g; c.fillRect(-14, -40 + by, 34, 30); } c.save(); c.translate(lean * .6 - 1.5, 0); c.scale(f, 1); c.textAlign = 'center'; c.fillStyle = ink; c.font = `900 8px ${FONT}`; c.fillText(t, 0, -25 + by, 16); c.font = `800 4px ${FONT}`; c.fillText('FINISHER', 0, -20 + by, 16); c.restore(); }
  if (z && !l.mic && !l.tee && !l.bike) { c.fillStyle = 'rgba(110,30,45,.55)'; c.beginPath(); c.arc(4, -20 + by, 4, 0, TAU); c.arc(-3, -28 + by, 2.4, 0, TAU); c.fill(); }
  c.restore(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  // head
  const hx = lean * 1.2 + (o.back ? 0 : 1.5), hy = -46 + by + (z ? 1 : 0), hr = l.kid ? 12.5 : 11;
  if (l.long && !o.back) { c.fillStyle = l.hair; c.strokeStyle = INK; rr(c, hx - hr - 1.5, hy - 6, 11, 22, 5); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(hx, hy, hr, hr * 1.04, 0, 0, TAU); c.fillStyle = l.skin; c.fill(); c.lineWidth = 1.7; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(90,40,70,.15)'; c.beginPath(); c.arc(hx - hr * .9, hy + 5, hr * .85, 0, TAU); c.fill(); c.restore();
  if (l.linen) { // the glorious bald head
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(hx + 1, hy - 7, 3.8, 1.9, -.35, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(hx + 6.4, hy - 5.4, 1.1, 0, TAU); c.fill();
  }
  c.fillStyle = l.skin; c.beginPath(); c.arc(hx - (o.back ? hr : 3.5), hy + 2, 2.8, 0, TAU); c.fill(); c.lineWidth = 1.2; c.stroke(); if (o.back) { c.beginPath(); c.arc(hx + hr, hy + 2, 2.8, 0, TAU); c.fill(); c.stroke(); }
  if (l.hair) { c.fillStyle = l.hair; c.beginPath(); if (o.back) c.arc(hx, hy - .5, hr + 1, 0, TAU); else { c.arc(hx, hy, hr + .8, Math.PI * .86, Math.PI * 1.92); c.quadraticCurveTo(hx + 3, hy - 6, hx - 4, hy - 3); c.closePath(); } c.fill(); c.stroke(); }
  if (l.band) { c.strokeStyle = l.band; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - hr, hy - 3); c.lineTo(hx + hr, hy - 4.5); c.stroke(); }
  if (l.helmet || l.cap) { c.fillStyle = l.helmet || l.cap; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(hx, hy - 2, hr + 2, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hx + 4, hy - 3); c.lineTo(hx + hr + 7, hy - 2); c.stroke(); }
  if (!o.back) {
    if (z) { c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(hx + 2, hy, 3.1, 0, TAU); c.arc(hx + 8, hy - .5, 2.5, 0, TAU); c.fill(); c.fillStyle = '#c4272f'; c.beginPath(); c.arc(hx + 2.8, hy, 1.2, 0, TAU); c.arc(hx + 8.6, hy - .5, 1.1, 0, TAU); c.fill(); c.fillStyle = '#3d1826'; c.beginPath(); c.ellipse(hx + 5, hy + 6, 4, 1.8 + (o.wind || 0) * 2.4, 0, 0, TAU); c.fill(); c.fillStyle = '#efe6c4'; c.fillRect(hx + 3, hy + 4.6, 1.8, 1.8); c.fillRect(hx + 6, hy + 4.6, 1.6, 1.8); }
    else { const bl = (o.t % 3.4) < .12; c.fillStyle = INK; if (bl) { c.fillRect(hx + 1, hy + .5, 3, 1.3); c.fillRect(hx + 7, hy + .5, 2.6, 1.3); } else { c.beginPath(); c.ellipse(hx + 2.4, hy + .5, 1.4, l.kid ? 2.4 : 1.9, 0, 0, TAU); c.ellipse(hx + 8, hy + .3, 1.3, l.kid ? 2.4 : 1.9, 0, 0, TAU); c.fill(); } if (!l.kid) { c.strokeStyle = '#4a3026'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(hx - .5, hy - 3.4); c.lineTo(hx + 4, hy - 2.7); c.moveTo(hx + 6.8, hy - 2.7); c.lineTo(hx + 10, hy - 3.4); c.stroke(); c.fillStyle = 'rgba(90,70,70,.2)'; c.beginPath(); c.ellipse(hx + 4.5, hy + 7, 5.5, 3, 0, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); if (o.cower) c.arc(hx + 5, hy + 8, 2, Math.PI, TAU); else c.arc(hx + 5, hy + 4.6, 2.2, .2, 2.6); c.stroke(); }
  }
  // front arm
  if (!wb) { if (z) { const r = (o.wind || 0) * 14; arm(5 * W, l.mic ? hx + 12 : 18 - r + lean, l.mic ? hy + 9 : -26 + by - r - Math.sin(o.ph) * 1.5, 1); if (l.mic) { c.strokeStyle = '#33323b'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(hx + 13, hy + 11); c.lineTo(hx + 11, hy + 5); c.stroke(); c.fillStyle = '#c9ced2'; c.beginPath(); c.arc(hx + 10, hy + 4, 3, 0, TAU); c.fill(); } } else if (o.cower) arm(6, 9, -42, 1); else { drawW(); arm(7 * W, ...hand, 1); } }
  c.restore();
}
function weapon(c, k, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  const ln = (x0, x1, w, col) => { c.lineCap = 'round'; c.lineWidth = w + 2.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, 0); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  if (k === 'stick') { ln(-8, 34, 4, '#b9a24a'); c.fillStyle = '#7d6b2a'; for (const q of [4, 15, 26]) c.fillRect(q, -2, 1.6, 4); }
  else if (k === 'bat') { ln(-6, 12, 3.4, '#5b3a28'); ln(14, 34, 7, '#d79a55'); }
  else if (k === 'cleaver') { ln(-6, 4, 4, '#5b3a28'); c.fillStyle = '#dfe7ea'; c.strokeStyle = INK; c.lineWidth = 1.4; rr(c, 6, -5, 22, 13, 2); c.fill(); c.stroke(); }
  else if (k === 'pole') { ln(-26, 52, 5, '#a8743c'); ln(48, 54, 6, '#d9b27c'); }
  else if (k === 'machete') { ln(-8, 5, 4, '#3a2c44'); c.fillStyle = '#eaf3f6'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(6, -3); c.lineTo(42, -5); c.quadraticCurveTo(52, 0, 44, 4); c.lineTo(6, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff5b6e'; c.fillRect(4, -5, 3, 10); }
  c.restore();
}
// ---------- magical flowers
const FL = { sala: ['#ff7ab0', '#ffd0e0', 6], sen: ['#ff9ecb', '#fff0f6', 9], giay: ['#e6249a', '#ff7ad1', 3], su: ['#fffaf0', '#ffd95a', 5], mai: ['#ffc91f', '#fff0a0', 5] };
function flower(c, k, x, y, t, s = 1) { const [a, b, n] = FL[k]; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#3f8445'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -8, 0, -16 - Math.sin(t * 2) * 2); c.stroke(); c.translate(0, -20 - Math.sin(t * 2) * 2); c.rotate(Math.sin(t) * .15); for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.fillStyle = a; c.strokeStyle = 'rgba(80,20,60,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -7.5, n > 6 ? 3.6 : 5, 7.5, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = b; c.beginPath(); c.ellipse(0, -5, 2, 4, 0, 0, TAU); c.fill(); } c.fillStyle = '#ffd95a'; c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.fill(); c.restore(); }

// ---------- the giant Sala flower pavilion over the bridge
function pavilion() { return sprite('pavilion', 440, 400, 220, 230, c => {
  c.save(); c.scale(1, .8); for (const [n, r0, r1, C] of [[14, 120, 208, ['#d4386a', '#ff8fae']], [14, 95, 178, ['#ef5a80', '#ffb0b8']]]) for (let i = 0; i < n; i++) { const a = (i + (r0 > 100 ? 0 : .5)) / n * TAU; c.save(); c.rotate(a); const g = c.createLinearGradient(r0 * .6, 0, r1, 0); g.addColorStop(0, '#ff9a4d'); g.addColorStop(.35, C[0]); g.addColorStop(1, C[1]); c.fillStyle = g; c.beginPath(); c.moveTo(70, -20); c.quadraticCurveTo(r1 * .8, -56, r1, 0); c.quadraticCurveTo(r1 * .8, 56, 70, 20); c.closePath(); c.fill(); c.strokeStyle = 'rgba(130,20,60,.45)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,240,220,.5)'; c.beginPath(); c.moveTo(80, 0); c.lineTo(r1 - 14, 0); c.stroke(); c.restore(); }
  c.lineWidth = 14; c.strokeStyle = '#ffd27a'; c.beginPath(); c.arc(0, 0, 78, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff2c8'; c.stroke();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
  c.strokeStyle = '#c23a62'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(Math.cos(i * Math.PI / 2 + .8) * 72, Math.sin(i * Math.PI / 2 + .8) * 72); c.lineTo(0, 0); c.stroke(); } c.fillStyle = '#ffd95a'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.fillStyle = '#ff9a3d'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i * .698) * 11, Math.sin(i * .698) * 11, 3, 0, TAU); c.fill(); } c.restore(); }); }
// ---------- Bim, the English bulldog: red-brown coat, white wrinkled face with a dark muzzle and an underbite, one brown ear and one spotted, wine-red bandana
// o: face, pose ('lie' | 'sit' | 'run'), ph, t, wag 0..1, sleep, bark 0..1
function dog(c, x, y, o) {
  const t = o.t, run = o.pose === 'run', B = '#bb7138', D = '#8f4f25', L = '#d79a5e', W = '#f7ece0'; c.save(); c.translate(x, y); c.scale(o.face * 1.08, 1.08); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.7;
  const paw = (px, py, r = 5) => { c.fillStyle = W; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(px, py, r + 1.5, r * .72, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1; c.beginPath(); for (const k of [0, 3]) { c.moveTo(px + k, py + .4); c.lineTo(px + k + .6, py + r * .6); } c.stroke(); };
  const hop = run ? Math.abs(Math.sin(o.ph)) * 3 : 0, br = 1 + Math.sin(t * (o.sleep ? 1.6 : 2.6)) * .025, up = run ? 12 + hop : 0, wag = Math.sin(t * 22) * .75 * o.wag;
  c.save(); c.translate(-30, -15 - up); c.rotate(-.5 + wag); limb(c, 0, 0, -5, -1, -7, -6, 4.5, B); c.restore(); // stubby tail
  if (run) for (const [lx, q, k] of [[-20, 1, .8], [9, -1, .8], [-14, -1, 1], [14, 1, 1]]) { const s = Math.sin(o.ph + (q > 0 ? 0 : Math.PI)) * 7; limb(c, lx, -14 - hop, lx + s * .3, -8, lx + s, -4, 7.5, shade(B, k)); paw(lx + s + 2, -3, 4); }
  else { limb(c, -20, -6, -26, -3, -31, -3, 7, D); paw(-34, -3, 4); limb(c, 14, -8, 24, -6, 31, -4, 7.5, B); paw(34, -3.5); }
  // barrel body
  c.save(); c.translate(-7, -13 - up); c.scale(1, br); const g = c.createLinearGradient(0, -15, 0, 14); g.addColorStop(0, D); g.addColorStop(.35, B); g.addColorStop(1, L); c.fillStyle = g; c.beginPath(); c.moveTo(-25, 8); c.bezierCurveTo(-32, -10, -20, -17, -4, -15.5); c.bezierCurveTo(14, -17, 26, -10, 25, 3); c.quadraticCurveTo(22, 12, 8, 12.5); c.lineTo(-14, 12.5); c.quadraticCurveTo(-23, 13, -25, 8); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke();
  c.strokeStyle = 'rgba(90,45,20,.5)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(4, -14); c.quadraticCurveTo(9, -8, 7, -1); c.moveTo(-18, -3); c.quadraticCurveTo(-13, 3, -15, 10); c.stroke(); c.restore();
  if (!run) { limb(c, 7, -10, 1, -6, 0, -3, 8, B); paw(1, -2); }
  // bandana
  const hy = (run ? -35 - hop : o.sleep ? -14 : -22 - o.wag * 1.5) - (o.bark || 0) * 3, hx = run ? 19 : 18; c.fillStyle = '#86324f'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(hx - 6, hy + 5, 8, 12.5, .35, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hx - 10, hy - 6); c.lineTo(hx - 20, hy - 14); c.lineTo(hx - 13, hy - 1); c.closePath(); c.fill(); c.stroke();
  // head
  c.save(); c.translate(hx, hy); c.rotate(o.wag * Math.sin(t * 5) * .07);
  c.fillStyle = B; c.beginPath(); c.moveTo(-12, 3); c.bezierCurveTo(-16, -9, -8, -14, 1, -13); c.bezierCurveTo(10, -14, 17, -9, 13.5, 3); c.bezierCurveTo(16, 11, 8, 14, 1, 13); c.bezierCurveTo(-7, 14, -14, 11, -12, 3); c.closePath(); c.fill(); c.save(); c.clip();
  c.fillStyle = W; c.beginPath(); c.moveTo(-9, 16); c.quadraticCurveTo(-13, -1, -4, -6); c.quadraticCurveTo(-1, -14, 3, -14); c.lineTo(20, -12); c.lineTo(20, 16); c.closePath(); c.fill(); c.fillStyle = B; c.beginPath(); c.ellipse(12, -12, 6, 4, .5, 0, TAU); c.fill(); c.restore(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke();
  for (const [q, f] of [[-1, '#7a4526'], [1, W]]) { c.fillStyle = f; c.beginPath(); c.moveTo(q * 7 + 1, -12); c.quadraticCurveTo(q * 15 + 1, -16, q * 17 + 1, -6); c.quadraticCurveTo(q * 15 + 1, -1, q * 12 + 1, -5); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke(); } c.fillStyle = '#9a6a48'; for (const [a, b, r] of [[14, -10, 1.3], [16, -6, 1.1], [12, -8, .9]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(120,75,60,.65)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-3, -8); c.quadraticCurveTo(1, -6, 5, -8); c.moveTo(0, -11); c.lineTo(0, -8); c.moveTo(3, -11); c.lineTo(3, -8); c.moveTo(-8, 1); c.quadraticCurveTo(-6, 5, -8, 9); c.moveTo(10, 1); c.quadraticCurveTo(9, 5, 11, 9); c.stroke();
  if (o.sleep) { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); for (const e of [-5, 7.5]) { c.moveTo(e - 2.5, -3); c.quadraticCurveTo(e, -1, e + 2.5, -3); } c.stroke(); }
  else for (const e of [-5, 7.5]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(e, -3, 3, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(e + .7, -2.8, 1.9, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(e + 1.3, -3.6, .6, 0, TAU); c.fill(); if (run) { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); const q = e < 0 ? 1 : -1; c.moveTo(e - 3 * q, -7.5); c.lineTo(e + 3 * q, -5.4); c.stroke(); } }
  // muzzle: tongue, open jaw, jowls, two bottom teeth, nose
  const pant = o.wag > .3, jaw = (o.bark || 0) * 4 + (pant ? 2 : 0); if (jaw > 1) { c.fillStyle = '#5b2030'; c.beginPath(); c.ellipse(1.5, 8 + jaw * .5, 5.5, 3 + jaw * .6, 0, 0, TAU); c.fill(); }
  if (pant) { c.fillStyle = '#f0708a'; c.strokeStyle = INK; c.lineWidth = 1.1; rr(c, -1.5, 8, 6, 8 + Math.sin(t * 12) * 1.2, 3); c.fill(); c.stroke(); }
  c.fillStyle = '#4a4248'; c.beginPath(); c.moveTo(1.5, 1); c.bezierCurveTo(9, 0, 12, 8, 8, 10.5); c.bezierCurveTo(5, 11.5, 3, 9, 1.5, 7.5); c.bezierCurveTo(0, 9, -3, 11.5, -6, 10.5); c.bezierCurveTo(-9, 8, -6, 0, 1.5, 1); c.fill(); c.fillStyle = '#fff6da'; for (const q of [-2.6, 4.4]) { c.beginPath(); c.moveTo(q, 9.6); c.lineTo(q + .9, 6.4); c.lineTo(q + 1.9, 9.6); c.fill(); }
  c.fillStyle = '#17141a'; c.beginPath(); c.ellipse(1.5, 1.2, 3.8, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(.6, .2, 1.2, .6, 0, 0, TAU); c.fill(); c.restore(); c.restore();
  if (o.sleep) { c.save(); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.5; c.textAlign = 'center'; for (let i = 0; i < 2; i++) { const p = (t * .45 + i * .5) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.font = `900 ${9 + p * 6}px ${FONT}`; const X = x + o.face * (30 + p * 12), Y = y - 26 - p * 24; c.strokeText('z', X, Y); c.fillText('z', X, Y); } c.restore(); }
  else if (o.wag > .5) for (let i = 0; i < 2; i++) { const p = (t * .6 + i * .5) % 1; c.save(); c.globalAlpha = Math.sin(p * Math.PI); c.fillStyle = '#ff5d86'; heart(c, x + o.face * 18 + Math.sin(p * 6 + i * 2) * 7, y - 44 - p * 26, 4.5); c.fill(); c.restore(); }
}
// ---------- Beso, the giant robot on the square by the mall: white shell, black visor with LED eyes, a round LED heart, ball-tipped antennas.
const cap = (c, x0, y0, x1, y1, w, col = '#e9ebee') => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w + 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const shell = (c, cx, cy, r) => { const g = c.createRadialGradient(cx - r * .3, cy - r * .5, r * .1, cx, cy, r * 1.15); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#eceef1'); g.addColorStop(1, '#b4bac6'); return g; };
const visor = c => { c.beginPath(); c.moveTo(-50, -196); c.quadraticCurveTo(-46, -207, -34, -206); c.quadraticCurveTo(0, -200, 34, -206); c.quadraticCurveTo(46, -207, 50, -196); c.quadraticCurveTo(57, -172, 41, -155); c.quadraticCurveTo(0, -183, -41, -155); c.quadraticCurveTo(-57, -172, -50, -196); c.closePath(); };
const besoArm = () => sprite('besoarm', 110, 70, 12, 35, c => { // points right from the shoulder
  c.lineWidth = 2; c.strokeStyle = INK; for (const [a, l] of [[-1.15, 17], [-.5, 22], [.02, 23], [.5, 20], [1.05, 15]]) cap(c, 58, 0, 58 + Math.cos(a) * l, Math.sin(a) * l, 6.5); c.lineWidth = 2; c.strokeStyle = INK;
  c.fillStyle = shell(c, 57, 0, 12); c.beginPath(); c.arc(57, 0, 11, 0, TAU); c.fill(); c.stroke(); c.fillStyle = shell(c, 32, -2, 20); c.beginPath(); c.moveTo(17, -9); c.lineTo(46, -11.5); c.lineTo(46, 11.5); c.lineTo(17, 9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = shell(c, 8, 0, 12); rr(c, -6, -10, 24, 20, 9); c.fill(); c.stroke(); });
const besoBody = () => sprite('besobody', 250, 260, 125, 248, c => {
  c.lineWidth = 2; c.strokeStyle = INK;
  for (const q of [-1, 1]) { c.save(); c.scale(q, 1); c.fillStyle = shell(c, 20, -34, 40); c.beginPath(); c.moveTo(2, -52); c.lineTo(38, -74); c.quadraticCurveTo(47, -44, 42, -16); c.quadraticCurveTo(49, -10, 47, -2); c.quadraticCurveTo(27, 7, 7, -1); c.quadraticCurveTo(4, -24, 2, -52); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(7, -14); c.quadraticCurveTo(24, -8, 42, -16); c.stroke(); c.restore(); c.lineWidth = 2; }
  c.fillStyle = shell(c, 0, -84, 42); c.beginPath(); c.moveTo(-26, -118); c.quadraticCurveTo(-42, -92, -38, -73); c.quadraticCurveTo(-20, -58, 0, -45); c.quadraticCurveTo(20, -58, 38, -73); c.quadraticCurveTo(42, -92, 26, -118); c.closePath(); c.fill(); c.stroke();
  for (const q of [-1, 1]) { cap(c, q * 72, -174, q * 113, -170, 1.6, '#8d95a0'); c.lineWidth = 1.8; c.strokeStyle = INK; c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 114, -170, 4.2, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 2; c.fillStyle = shell(c, q * 66, -176, 18); c.beginPath(); c.moveTo(q * 58, -198); c.quadraticCurveTo(q * 80, -188, q * 80, -174); c.quadraticCurveTo(q * 78, -160, q * 58, -152); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = shell(c, 0, -172, 66); c.beginPath(); c.ellipse(0, -174, 66, 62, 0, 0, TAU); c.fill(); c.stroke();
  c.save(); c.clip(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(80,85,105,.5)'; c.beginPath(); c.ellipse(0, -214, 46, 15, 0, Math.PI, TAU); c.moveTo(-10, -228); c.lineTo(-13, -238); c.moveTo(10, -228); c.lineTo(13, -238); c.stroke(); c.fillStyle = 'rgba(70,70,110,.13)'; c.beginPath(); c.ellipse(0, -112, 60, 17, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(0, -180); c.scale(1.07, 1.1); c.translate(0, 180); visor(c); c.fillStyle = '#c6cbd4'; c.fill(); c.restore(); visor(c); c.fillStyle = '#23262f'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 2; c.beginPath(); c.moveTo(-27, -141); c.quadraticCurveTo(0, -132, 27, -141); c.stroke();
  c.fillStyle = '#23262f'; c.beginPath(); c.arc(0, -82, 14.5, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -105, 1.6, 0, TAU); c.fill();
});
const FACES = ['open', 'happy', 'open', 'love', 'wink', 'open', 'sad'];
function beso(c, x, y, t) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round'; const arm = besoArm(), w = Math.sin(t * 1.3) * .09, F = FACES[(t / 3.4 | 0) % FACES.length], wave = F === 'happy' ? Math.sin(t * 7) * .16 - .45 : 0;
  for (const [q, a] of [[-1, .42 + w], [1, -.08 + w + wave]]) { c.save(); c.translate(q * 31, -107); c.scale(q, 1); c.rotate(a); put(c, arm, 0, 0); c.restore(); }
  put(c, besoBody(), 0, 0);
  // LED eyes
  const shut = t % 3.4 < .14; c.strokeStyle = '#35d3ee'; c.lineWidth = 3; for (const q of [-1, 1]) { c.save(); c.translate(q * 29, -183); c.beginPath();
    if (shut) { c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); }
    else if (F === 'happy' || F === 'wink' && q > 0) { c.moveTo(q * 8, -8); c.lineTo(q * -7, 0); c.lineTo(q * 8, 7); c.stroke(); }
    else if (F === 'love') { heart(c, 0, 0, 10); c.fillStyle = '#ff5d86'; c.fill(); }
    else { c.ellipse(0, 0, 11, 10, 0, 0, TAU); c.stroke(); c.fillStyle = '#b9d6ff'; for (const [a, b, r] of [[1, -3.5, 4], [-4.5, 2.5, 2], [1.5, 5, 1.4]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } if (F === 'sad') { c.beginPath(); c.moveTo(q * -9, -15); c.lineTo(q * 9, -11); c.stroke(); } else { c.lineWidth = 1.6; c.beginPath(); c.moveTo(q * 7, -10); c.lineTo(q * 9, -14); c.moveTo(q * 10, -7); c.lineTo(q * 13, -10); c.stroke(); } }
    if (F !== 'sad') { c.fillStyle = 'rgba(255,95,140,.75)'; c.beginPath(); c.ellipse(q * 10, 15, 4, 1.8, 0, 0, TAU); c.fill(); } c.restore(); }
  const b = 1 + Math.max(0, Math.sin(t * 4)) * .14; c.fillStyle = `hsl(${F === 'love' ? 345 : t * 22 % 360},85%,60%)`; heart(c, 0, -82, 8.5 * b); c.fill(); c.restore();
}
const heart = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .9, y - r * 1.3, x, y - r * .45); c.bezierCurveTo(x + r * .9, y - r * 1.3, x + r * 1.7, y - r * .1, x, y + r); c.closePath(); };
window.Art = { beso, dog, RUN, building, SP, car, put, human, weapon, flower, pavilion, LOOK, KID, FL, shade, rr, INK, FONT, TAU };
})();
