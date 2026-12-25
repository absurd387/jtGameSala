// Draws the home-screen icons (icon-180.png, icon-512.png): node tools/build-icon.mjs
import fs from 'node:fs'; import zlib from 'node:zlib';
const root = new URL('../', import.meta.url), INK = [43, 34, 51];
const el = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const at = (x, y) => { // unit square, last match wins
  let c = y > .74 ? [246, 238, 219] : [240, 88, 138]; if (y <= .74 && Math.floor((Math.atan2(y - .5, x - .5) / Math.PI + 1) * 9) % 2) c = [224, 56, 111];
  if (el(x, y, .5, 1.02, .4, .27)) c = INK; if (el(x, y, .5, 1.03, .37, .25)) c = [251, 246, 233];
  if (el(x, y, .17, .5, .075, .09) || el(x, y, .83, .5, .075, .09)) c = INK; if (el(x, y, .175, .5, .05, .065) || el(x, y, .825, .5, .05, .065)) c = [208, 140, 100];
  if (el(x, y, .5, .47, .345, .365)) c = INK; if (el(x, y, .5, .47, .315, .335)) c = [226, 166, 124]; if (el(x, y, .56, .235, .12, .05)) c = [255, 244, 232];
  for (const e of [.375, .625]) { if (el(x, y, e, .49, .105, .105)) c = INK; if (el(x, y, e, .49, .08, .08)) c = [255, 250, 240]; if (el(x, y, e + .012, .5, .036, .042)) c = INK; }
  if (Math.abs(x - .5) < .03 && Math.abs(y - .48) < .012) c = INK; if (el(x, y, .5, .655, .1, .055) && y > .655) c = INK; return c;
};
const crcT = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); let c = ~0; for (const v of b) c = crcT[(c ^ v) & 255] ^ c >>> 8; const l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(~c >>> 0); return Buffer.concat([l, b, e]); };
for (const N of [180, 512]) {
  const raw = Buffer.alloc(N * (N * 3 + 1)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const s = [0, 0, 0]; for (let q = 0; q < 9; q++) at((i + (q % 3 + .5) / 3) / N, (j + ((q / 3 | 0) + .5) / 3) / N).forEach((v, k) => s[k] += v / 9); s.forEach((v, k) => raw[j * (N * 3 + 1) + 1 + i * 3 + k] = Math.round(v)); }
  const h = Buffer.alloc(13); h.writeUInt32BE(N, 0); h.writeUInt32BE(N, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(new URL(`icon-${N}.png`, root), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
