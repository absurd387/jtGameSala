// Converts data/sala-osm.json (OpenStreetMap, ODbL) into js/map-data.js
// Usage: node tools/build-map.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const osm = JSON.parse(fs.readFileSync(new URL('data/sala-osm.json', root)));
const S = 10; // game pixels per metre
const LAT0 = 10.7746, LON0 = 106.7203;
const N = 896; // strip added north of LAT0. Positions placed by eye below are measured from LAT0, so they go through at0().
const at0 = (x, y) => [x, y + N];
const P = (lat, lon) => at0(Math.round((lon - LON0) * 109360 * S), Math.round((LAT0 - lat) * 110600 * S));
const [W, H] = at0(11600, 11400);
const M = 400;
const ring = g => { const p = g.map(q => P(q.lat, q.lon)); const a = p[0], b = p[p.length - 1]; if (p.length > 2 && a[0] === b[0] && a[1] === b[1]) p.pop(); return p; };
const hit = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return c > -M && d > -M && a < W + M && b < H + M; };
const out = { w: W, h: H, n: N, roads: [], paths: [], water: [], parks: [], forest: [], pitches: [], pools: [], tracks: [], buildings: [], flower: null };

function stitch(members) {
  const segs = members.filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry.slice()), rings = [];
  const eq = (a, b) => a.lat === b.lat && a.lon === b.lon;
  while (segs.length) {
    const r = segs.shift(); let go = true;
    while (go && !eq(r[0], r[r.length - 1])) {
      go = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], e = r[r.length - 1];
        if (eq(s[0], e)) r.push(...s.slice(1)); else if (eq(s[s.length - 1], e)) r.push(...s.reverse().slice(1)); else continue;
        segs.splice(i, 1); go = true; break;
      }
    }
    rings.push(r);
  }
  return rings;
}
const roadW = t => {
  const l = +t.lanes || 0;
  const d = { trunk: 11, primary: 11, secondary: 13, tertiary: 10, residential: 8, service: 5, trunk_link: 6, primary_link: 6, secondary_link: 6 }[t.highway];
  return d && (l ? Math.max(d, l * 3.3) : d);
};
for (const e of osm.elements) {
  const t = e.tags || {};
  if (e.type === 'relation') {
    if (t.natural === 'water' || t.leisure === 'track') for (const r of stitch(e.members)) { const p = ring(r); if (hit(p)) (t.natural ? out.water : out.tracks).push(p); }
    continue;
  }
  if (e.type !== 'way' || !e.geometry) continue;
  const p = ring(e.geometry);
  if (!hit(p)) continue;
  if (e.id === 1293018237) { out.tracks.push(p); continue; } // running track of the school, untagged in OSM
  if (t.highway) {
    const line = e.geometry.map(q => P(q.lat, q.lon)), br = t.bridge ? 1 : 0, w = roadW(t);
    if (w) out.roads.push({ n: t.name || '', c: t.highway, w: Math.round(w * S), br, p: line });
    else if (/footway|path|cycleway|steps|pedestrian/.test(t.highway)) out.paths.push({ c: t.highway, w: t.highway === 'cycleway' ? 40 : 34, br, p: line });
  } else if (t.building) {
    if (t.building === 'roof') { out.flower = [Math.round(p.reduce((s, q) => s + q[0], 0) / p.length), Math.round(p.reduce((s, q) => s + q[1], 0) / p.length)]; continue; }
    const c = e.bounds, lat = (c.minlat + c.maxlat) / 2, lon = (c.minlon + c.maxlon) / 2, h = +t.height || 0;
    let k = 'shop', vh = 84, sign = '';
    if (t.building === 'apartments' && t.name || /^1046735/.test(e.id)) { k = 'tower'; vh = 130; sign = (t.name || 'SARINA').toUpperCase(); }
    else if (t.shop === 'mall') { k = 'mall'; vh = 105; sign = 'THISO MALL'; }
    else if (e.id === 1101905772) { k = 'school'; vh = 92; sign = 'VAS'; }
    else if (h === 70) { k = 'glass'; vh = 175; }
    else if (t.building === 'commercial') { k = 'office'; vh = 60; sign = 'SALA'; }
    else if (e.id === 695900409) { k = 'office'; vh = 46; sign = 'CLUBHOUSE'; }
    else if (/^60577402[67]$/.test(e.id)) { k = 'terrace'; vh = 104; sign = 'SARICA'; }
    else if (!h && lat < 10.7709 && (c.maxlon - c.minlon) * 109360 < 40) { k = 'villa'; vh = 38; }
    out.buildings.push({ k, h: vh, s: sign, p });
  } else if (t.natural === 'water') out.water.push(p);
  else if (t.leisure === 'park') out.parks.push(p);
  else if (t.leisure === 'pitch') out.pitches.push(p);
  else if (t.leisure === 'swimming_pool') out.pools.push(p);
  else if (t.landuse === 'forest') out.forest.push(p);
}
// Unfinished concrete townhouse rows are missing in OSM: placed by eye from aerial imagery.
const row = (a, b, c, d, n) => {
  const mix = (p, q, t) => [Math.round(p[0] + (q[0] - p[0]) * t), Math.round(p[1] + (q[1] - p[1]) * t)];
  const A = P(...a), B = P(...b), C = P(...c), D = P(...d);
  for (let i = 0; i < n; i++) { const s = (i + .08) / n, e = (i + .92) / n; out.buildings.push({ k: 'shell', h: 70, s: '', p: [mix(A, B, s), mix(A, B, e), mix(D, C, e), mix(D, C, s)] }); }
};
const Q = (x, y) => [10.7750 - y / 1090 * .0085, 106.7195 + x / 1200 * .0095];
row(Q(815, 465), Q(1105, 330), Q(1130, 372), Q(840, 512), 8);
row(Q(858, 556), Q(1135, 425), Q(1160, 470), Q(882, 606), 8);

// Sarica: the south building is split at its inside corner, where the B2 lobby stands, so depth sorting works in the pocket.
// "up" is the set-back upper block, placed by eye.
{
  const S = out.buildings.filter(b => b.k === 'terrace').sort((a, b) => a.p[0][1] - b.p[0][1]), s = S[1], p = s.p;
  const i = p.findIndex(q => q[0] === 6595 && q[1] === 7217 + N), j = p.findIndex(q => q[0] === 6762 && q[1] === 7160 + N);
  if (i < 0 || j < 0) throw new Error('Sarica outline changed, check the B2 split');
  const up = (...l) => l.map(q => at0(...q));
  S[0].up = up([5890, 5810], [5995, 5755], [6320, 6345], [6210, 6400]);
  out.buildings.push({ ...s, s: '', p: p.slice(i, j + 1), up: up([6632, 7265], [6762, 7262], [6672, 7690], [6590, 7660]) });
  s.p = [...p.slice(0, i + 1), ...p.slice(j)]; s.up = up([6340, 6790], [6470, 6700], [6700, 7130], [6590, 7165]);
  out.buildings.push({ k: 'lobby', h: 88, s: '', p: up([6465, 7206], [6505, 7141], [6556, 7225], [6550, 7259]) });
}

// Sarica courtyard, traced by eye from aerial imagery: pools and planted beds.
const A = (x, y) => P(10.7702 - y / 1160 * .0052, 106.7240 + x / 1000 * .0045);
out.pools.push([A(420, 352), A(490, 318), A(505, 350), A(436, 386)], [A(461, 288), A(470, 283), A(486, 312), A(477, 317)], [A(500, 362), A(508, 358), A(520, 384), A(512, 389)]);
out.beds = [[A(352, 238), A(372, 230), A(392, 268), A(384, 300), A(366, 296)], [A(446, 448), A(470, 440), A(496, 488), A(492, 524), A(470, 516)]];

// Beso square, the paved corner in front of the mall where the giant robot stands. Outline by eye.
out.plazas = [[[2850, 2525], [3120, 2520], [3215, 2745], [2935, 2905], [2800, 2790]].map(q => at0(...q))];

const at = (lat, lon) => P(lat, lon);
out.places = {
  bus: at(10.7733000, 106.7234936), mall: at(10.77165, 106.72215), start: at(10.77325, 106.72365),
  // Shops: OpenStreetMap nodes and public map listings, see docs/shops.md. A key like highlands_2 is another branch.
  banhmi: at(10.7699465, 106.7251985), starbucks: at(10.7722284, 106.72251), cosmic: at(10.7723124, 106.722813), quanan: at(10.7728199, 106.7252577),
  trisport: at(10.7707659, 106.7245525), grocery: at(10.7703284, 106.7248339), tigit: at(10.772631, 106.7238093), cubes: at(10.7711619, 106.7244717),
  familymart: at(10.771452, 106.72435), familymart_2: at(10.7735365, 106.7269623), familymart_3: at(10.7700542, 106.7251357),
  runhub: at0(5190, 5740), // 68 Nguyễn Cơ Thạch, estimated from the street number
  pharmacity: at(10.771345, 106.72442), seven: at(10.7717691, 106.7241878),
  highlands: at(10.7704276, 106.7239511), highlands_2: at(10.7716799, 106.7238025), highlands_3: at(10.7716966, 106.7257395), highlands_4: at(10.7694751, 106.7257944), highlands_5: at(10.7673269, 106.7261513),
  trungnguyen: at(10.7722324, 106.7255578), ecoffee: at(10.7679771, 106.7265612), lahaye: at(10.7728775, 106.7255554),
  tokyodeli: at(10.7735556, 106.7273528), xedap: at(10.7734927, 106.7261711),
  sacombank: at(10.7691954, 106.7251553), vietcombank: at(10.7703277, 106.7246944), vietinbank: at(10.769637, 106.7243851), acb: at(10.7708408, 106.7237262), shinhan: at(10.7710914, 106.7236283), vpbank: at(10.7716375, 106.7233402), ncb: at(10.7683987, 106.7256408),
  home: at0(6491, 7262), beso: at0(3015, 2715), bim: at0(6755, 6290), fountain: at(10.7699318, 106.7227308),
  kidPark: at(10.77045, 106.7258), kidTrack: at(10.7707, 106.7224), kidVilla: at(10.7672, 106.7237),
  kidEast: at(10.7729, 106.7268), kidRiver: at(10.7676, 106.7269),
};
out.funnels = [[10.77205, 106.72458], [10.77192, 106.7247], [10.77178, 106.72466], [10.77165, 106.72478], [10.7704, 106.72535], [10.77028, 106.72547], [10.77014, 106.7255]].map(q => P(...q));
fs.writeFileSync(new URL('js/map-data.js', root), '// Generated by tools/build-map.mjs. Map data © OpenStreetMap contributors (ODbL).\nwindow.SALA=' + JSON.stringify(out) + ';\n');
console.log({ W, H, ...Object.fromEntries(Object.entries(out).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length])), flower: out.flower });
