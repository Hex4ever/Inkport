{
const $ = (s, el = document) => el.querySelector(s), panel = $('#panel'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nf = n => Math.round(n).toLocaleString('en-IN');
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const nice = d => { if (!d) return 'No date'; const [y, m, n] = d.split('-'); return +n + ' ' + MON[m - 1] + ' ' + y; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const framed = window.self !== window.top;            // inside a preview frame the browser never shares location
const KEY = 'inkport.v1';

const ICON = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  stamp: '<path d="M5 20h14M6 16h12v-2.500q0-1.500-2-1.500h-2.500q-1-2 .5-4a3 3 0 1 0-4 0q1.500 2 .5 4H8q-2 0-2 1.500z"/>',
  plane: '<path d="M10.500 21l1.500-1 1.500 1v-6l7 2.500v-2.200L13.500 10V5q0-2-1.500-2t-1.500 2v5l-7 5.300v2.200l7-2.500z"/>',
  star: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>',
  ranks: '<path d="M4 20v-7h5v7M9.500 20V5h5v15M15 20v-10h5v10M3 20h18"/>',
  pin: '<path d="M12 21q-7-7-7-11.500a7 7 0 0 1 14 0Q19 14 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  city: '<path d="M3 20h18M5 20V10h5v10M10 20V4h5v16M15 20v-8h4v8M12.500 8v0M12.500 12v0M7.500 14v0"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
  moon: '<path d="M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10z"/>',
  island: '<path d="M4 18q4-5 8-5t8 5M12 13q-1-5 1-8M13 5q-4-2-6 1.500M13 5q4-1.500 6 2M3 21q3-1.500 6 0t6 0 6 0"/>',
  peak: '<path d="M2 20L9 7l4 7 2.500-4L22 20zM7 11l2 1.500 2-1.500"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
ICON.arch = '<path d="M3 21h18M5 21V10M19 21V10M4 10h16L12 4zM9 21v-6a3 3 0 0 1 6 0v6"/>';
ICON.gear = '<path d="M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z"/><path d="M19.400 15a1.650 1.650 0 0 0 .330 1.820l.060.060a2 2 0 1 1-2.830 2.830l-.060-.060a1.650 1.650 0 0 0-1.820-.330 1.650 1.650 0 0 0-1 1.510V21a2 2 0 1 1-4 0v-.090A1.650 1.650 0 0 0 9 19.400a1.650 1.650 0 0 0-1.820.330l-.060.060a2 2 0 1 1-2.830-2.830l.060-.060a1.650 1.650 0 0 0 .330-1.820 1.650 1.650 0 0 0-1.510-1H3a2 2 0 1 1 0-4h.090A1.650 1.650 0 0 0 4.600 9a1.650 1.650 0 0 0-.330-1.820l-.060-.060a2 2 0 1 1 2.830-2.830l.060.060a1.650 1.650 0 0 0 1.820.330H9a1.650 1.650 0 0 0 1-1.510V3a2 2 0 1 1 4 0v.090a1.650 1.650 0 0 0 1 1.510 1.650 1.650 0 0 0 1.820-.330l.060-.060a2 2 0 1 1 2.830 2.830l-.060.060a1.650 1.650 0 0 0-.330 1.820V9a1.650 1.650 0 0 0 1.510 1H21a2 2 0 1 1 0 4h-.090a1.650 1.650 0 0 0-1.510 1z"/>';
ICON.user = '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>';
ICON.home = '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>';
ICON.camera = '<path d="M4 8h3l2-3h6l2 3h3q1 0 1 1v9q0 1-1 1H4q-1 0-1-1V9q0-1 1-1z"/><circle cx="12" cy="13" r="3.500"/>';
ICON.cal = '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>';
ICON.scan = '<path d="M4 8V5q0-1 1-1h3M16 4h3q1 0 1 1v3M20 16v3q0 1-1 1h-3M8 20H5q-1 0-1-1v-3M8 8v8M11 8v8M13.500 8v8M16 8v8"/>';
const TABS = [['home','Globe','globe'],['passport','Passport','stamp'],['flights','Flights','plane'],['badges','Badges','star'],['ranks','Levels','ranks']];

const DB = {}; let photosReady = false, S, T, globe, tab = 'home', ranksBy = 'points', region = 'All', view = null, show = 'todo', fly = 'flights', cmap, nearby = null, undo = null, pp = 'stamps', mk = 'w', fresh = null;

/* ---------- sample content ---------- */
function sample() {
  const c = (cc, date, gps) => ({ id: uid(), t: 'c', cc, date, gps }), y = (cc, name, date, gps) => { const k = DB.cities.find(q => q.cc === cc && fold(q.n) === fold(name)); return k && { id: uid(), t: 'y', cc, name: k.n, lat: k.lat, lng: k.lng, date, gps }; };
  const l = (name, date, gps) => { const m = DB.marks.find(x => x.n === name); return m && { id: uid(), t: 'l', k: m.k, cc: m.cc, date, gps }; };
  return { v: 2, sample: true, home: 'IN',
    stamps: [c('IN','2026-01-04',true),c('AE','2024-02-11',false),c('SG','2022-03-01',true),c('TH','2023-12-20',true),c('JP','2026-04-03',true),c('LK','2023-08-19',false),c('FR','2024-09-14',false),c('IT','2024-09-20',false),c('KE','2026-08-12',true),
      y('IN','Bengaluru','2026-01-04',true),y('IN','Kochi','2026-01-20',true),y('AE','Dubai','2024-02-11',false),y('SG','Singapore','2025-05-02',true),y('TH','Bangkok','2025-05-07',true),y('JP','Tokyo','2026-04-03',true),y('JP','Kyoto','2026-04-08',true),y('FR','Paris','2024-09-14',false),y('IT','Rome','2024-09-20',false),y('KE','Nairobi','2026-08-12',true),y('TH','Phi Phi Islands','2025-05-10',true),{ id: uid(), t: 'r', cc: 'IN', name: 'Goa', date: '', gps: false },{ id: uid(), t: 'r', cc: 'IN', name: 'Tamil Nadu', date: '', gps: false },
      l('Eiffel Tower','2024-09-15',false),l('Colosseum','2024-09-21',false),l('Fushimi Inari Shrine','2026-04-08',true),l('Mount Fuji','2026-04-06',false),l('Marina Bay Sands','2025-05-03',true),l('Grand Palace, Bangkok','2025-05-08',true),l('Hampi','2025-11-02',false)].filter(Boolean),
    visits: [['TH','2023-12-20','2023-12-27',1],['TH','2025-05-07','2025-05-12',1],['SG','2022-03-01','2022-03-04',1],['SG','2025-05-02','2025-05-07',1],['JP','2026-04-03','2026-04-12',1],['AE','2024-02-11','2024-02-14',0],['FR','2024-09-14','2024-09-20',0],['IT','2024-09-20','2024-09-26',0],['KE','2026-08-12','2026-08-19',1],['LK','2023-08-19','2023-08-24',0]]
      .map(([cc, from, to, gps]) => ({ id: uid(), cc, from, to, gps: !!gps })),
    flights: [['BLR','NRT','2026-04-03','JL 754'],['NRT','BLR','2026-04-12','JL 753'],['BLR','SIN','2025-05-02','SQ 503'],['SIN','BKK','2025-05-07','SQ 976'],['BKK','BLR','2025-05-12','TG 325'],['BLR','HKT','2025-12-20','6E 1065'],['HKT','BLR','2025-12-26','6E 1066'],['BLR','DXB','2024-02-11','EK 567'],['DXB','BLR','2024-02-14','EK 566'],['BLR','DOH','2024-09-14','QR 573'],['DOH','CDG','2024-09-14','QR 39'],['FCO','BLR','2024-09-26','EK 96'],['BOM','NBO','2026-08-12','KQ 203'],['NBO','BOM','2026-08-19','KQ 202']].map(([a, b, date, flight]) => ({ id: uid(), a, b, date, flight, scan: true })) };
}
// [name, home, countries, cities, km flown, share of points that is GPS verified]

/* ---------- state ---------- */
// Version 2 keeps every visit, a home country and landmarks. Older saves get one visit per dated country stamp.
function migrate(s) {
  if (s?.v === 1) { s.v = 2; s.visits = s.stamps.filter(x => x.t === 'c' && x.date).map(x => ({ id: uid(), cc: x.cc, from: x.date, to: x.date, gps: !!x.gps })); s.home = null; }
  return s?.v === 2 ? s : null;
}
async function load() { try { const s = migrate(JSON.parse(await Native.read(KEY))); if (s) return s; } catch {} return sample(); }
function save() { Native.write(KEY, JSON.stringify(S)); }
const doneSet = () => new Set(T.info.filter(c => { const p = T.progress(c.cc); return p.total > 1 && p.pct >= 100; }).map(c => c.cc));
function commit(change, msg) {
  const tiers = new Map(T.info.map(c => [c.cc, tierOf(T.progress(c.cc).pct)])), before = JSON.stringify(S), had = new Set(earned()), lv = T.level, was = doneSet();
  change(); save(); refresh(); if (typeof msg === 'function') msg = msg();
  const won = BADGES.filter(b => b.get(T) >= b.goal && !had.has(b.name)), gone = msg.indexOf('removed') >= 0;
  if (won.length) msg += '. Badge earned: ' + won.map(b => b.name).join(', ');
  for (const c of T.info) { const p = T.progress(c.cc), t = tierOf(p.pct); if (p.total > 4 && t && t !== tiers.get(c.cc) && p.pct >= 10 && !gone) msg += `. ${c.name}: ${t} level`; }
  undo = before; toast(msg, true);
  if (gone) return;
  const full = [...doneSet()].filter(cc => !was.has(cc)), wait = fresh ? 650 : 0;
  // the stamp lands first, then the celebration
  if (T.level > lv) setTimeout(() => { const nx = LEVELS[T.level + 1]; FX.levelUp(T.level + 1, LEVELS[T.level][1], nf(T.points) + ' points', nx ? nf(nx[0] - T.points) + ' points to ' + nx[1] : 'You have reached the top level', full.length ? 'You also completed ' + full.map(cc => DB.byCC.get(cc).name).join(' and ') + '.' : won.length ? 'New badge: ' + won.map(b => b.name).join(', ') + '.' : ''); }, wait);
  else if (full.length) setTimeout(FX.done, wait);
  else if (won.length) setTimeout(() => FX.reveal(medal(won[0], won[0].goal), won[0].name, won[0].how + (won.length > 1 ? `. Plus ${won.length - 1} more` : ''), tierOfBadge(won[0])), wait);
}
const earned = () => BADGES.filter(b => b.get(T) >= b.goal).map(b => b.name);
let tt; function toast(m, canUndo) {
  const t = $('#toast'); t.textContent = m;
  if (canUndo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { S = JSON.parse(undo); save(); refresh(); t.className = ''; if (sheet.open) sheet.close(); }; t.append(b); }
  t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 5200);
}
const stampOf = cc => S.stamps.find(s => s.t === 'c' && s.cc === cc);
function addPlace(cc, city, gps, date, reg) {
  let c = stampOf(cc);
  if (!c) S.stamps.push(c = { id: uid(), t: 'c', cc, date, gps }); else if (gps && !c.gps) { c.gps = true; c.date = date; }
  if (city) {
    const k = S.stamps.find(s => s.t === 'y' && s.cc === cc && s.name === city.n);
    if (!k) S.stamps.push({ id: uid(), t: 'y', cc, name: city.n, lat: city.lat, lng: city.lng, date, gps }); else if (gps && !k.gps) { k.gps = true; k.date = date; }
  }
  if (reg) {
    const r = S.stamps.find(s => s.t === 'r' && s.cc === cc && s.name === reg);
    if (!r) S.stamps.push({ id: uid(), t: 'r', cc, name: reg, date, gps }); else if (gps) { r.gps = true; r.date = date; }
  }
}
function refresh() {
  if (photosReady && S.photos) for (const k of Object.keys(S.photos)) if (!Photos.has(k)) delete S.photos[k];
  T = tally(S, DB, today());
  globe?.set({ seen: new Map(T.countries.map(s => [s.cc, !!s.gps])), dots: T.cities, arcs: T.flights, ports: T.airports, thru: new Set(T.passed.keys()), marks: [...T.marks.got.values()], home: S.home });
  const next = LEVELS[T.level + 1];
  $('#me').innerHTML = `<span>${LEVELS[T.level][1]}<br>${nf(T.points)} points</span>${avatar()}`;
  $('#me').title = next ? nf(next[0] - T.points) + ' points to ' + next[1] : 'Top level';
  render();
}

/* ---------- stamps ---------- */
const INKS = ['#ff8fa3','#6cc6ff','#b9a5ff','#4fe0a0','#ffb26b'];
// A stamp is an illustrated scene in one ink inside a themed frame, with the date underneath.
const FRAME = {
  oval: { o: '<rect x="26" y="3" width="68" height="114" rx="34"/>', clip: 'M60 3a34 34 0 0 1 34 34v46a34 34 0 0 1-68 0V37A34 34 0 0 1 60 3z', name: [36, 54], art: [10, 53, 100] },
  arch: { o: '<path d="M14 117V58A46 46 0 0 1 106 58V117Z"/>', clip: 'M14 117V58A46 46 0 0 1 106 58V117Z', name: [40, 72], art: [14, 58, 92] },
  rect: { o: '<rect x="8" y="10" width="104" height="104" rx="6"/>', clip: 'M8 10h104v104H8z', name: [36, 90], art: [12, 53, 96] },
  circle: { o: '<circle cx="60" cy="60" r="56"/><circle cx="60" cy="60" r="50" stroke-width="1.2"/>', clip: 'M10 60a50 50 0 1 0 100 0a50 50 0 1 0-100 0z', arc: 'M25 62a35 35 0 0 1 70 0', art: [12, 51, 96] },
  house: { o: '<path d="M60 4L114 52V116H6V52Z"/>', clip: 'M60 4L114 52V116H6V52Z', name: [58, 90], art: [18, 64, 84] },
  square: { o: '<rect x="6" y="6" width="108" height="108" rx="4"/><rect x="11" y="11" width="98" height="98" rx="2" stroke-width="1.2"/><path d="M18 37h84" stroke-width="1.2"/>', clip: 'M11 11h98v98H11z', name: [30, 86], art: [12, 48, 96] },
  hoval: { o: '<ellipse cx="60" cy="62" rx="57" ry="44"/><ellipse cx="60" cy="62" rx="52" ry="39" stroke-width="1.2"/>', clip: 'M8 62a52 39 0 1 0 104 0a52 39 0 1 0-104 0z', arc: 'M21 66a39 28 0 0 1 78 0', art: [10, 42, 100] },
  diamond: { o: '<path d="M60 2L118 60L60 118L2 60Z"/>', clip: 'M60 2L118 60L60 118L2 60Z', name: [55, 74], art: [16, 58, 88] },
  band: { o: '<path d="M12 117V54A48 48 0 0 1 108 54V117Z"/>', clip: 'M12 96V54A48 48 0 0 1 108 54V96Z', band: 'M12 96H108V117H12Z', name: [112, 86], art: [14, 36, 92] },
  badge: { o: '<circle cx="60" cy="58" r="54"/>', clip: 'M6 58a54 54 0 1 0 108 0a54 54 0 1 0-108 0z', name: [92, 70], art: [20, 14, 80] }
};
function stamp(s) {
  const c = DB.byCC.get(s.cc), { scene, frame, ink } = StampArt.pick(c), f = FRAME[frame], id = 'st' + String(s.id).replace(/\W/g, '');
  const n = c.name.toUpperCase(), [ax, ay, aw] = f.art, sc = aw / 100;
  const words = n.split(' '), two = n.length > 13 && words.length > 1 && !f.arc;
  const half = two ? (() => { let best = 1, d = 1e9; for (let i = 1; i < words.length; i++) { const k = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (k < d) { d = k; best = i; } } return [words.slice(0, best).join(' '), words.slice(best).join(' ')]; })() : [n];
  const line = (t, y, size, max) => `<text x="60" y="${y}" font-size="${size}" text-anchor="middle"${t.length * size * .58 > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(t)}</text>`;
  let name;
  if (f.arc) name = `<path id="${id}a" d="${f.arc}" fill="none" stroke="none"/><text font-size="14" text-anchor="middle" letter-spacing=".5"><textPath href="#${id}a" startOffset="50%"${n.length > 9 ? ` textLength="${Math.min(96, n.length * 8.6)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(n)}</textPath></text>`;
  else { const [y, max] = f.name, fill = f.band ? ` style="fill:${StampArt.PAPER}"` : ''; name = `<g${fill}>` + (two ? line(half[0], y - (f.band ? 7 : 8), 12.5, max) + line(half[1], y + (f.band ? 4 : 5), 12.5, max) : line(n, y, n.length > 9 ? 14 : 16, max)) + '</g>'; }
  const [yy, mm, dd] = (s.date || '').split('-'), when = s.date ? `${dd}/${mm}/${yy.slice(2)}` : 'no date';
  return `<svg class="stamp" viewBox="0 0 120 140" role="img" aria-label="${esc(c.name)}, ${nice(s.date)}, ${s.gps ? 'GPS verified' : 'added by hand'}" style="color:${ink}">
  <defs><clipPath id="${id}c"><path d="${f.clip}"/></clipPath></defs>
  <g clip-path="url(#${id}c)"><g transform="translate(${ax} ${ay}) scale(${sc})" fill="currentColor">${StampArt.scene(scene)}</g></g>
  ${f.band ? `<path d="${f.band}" fill="currentColor"/>` : ''}
  <g fill="none" stroke="currentColor" stroke-width="2.6">${f.o}</g>
  <g fill="currentColor">${name}</g>
  <text class="when" x="60" y="135" text-anchor="middle" font-size="10.5">${when}${s.gps ? ' ✓' : ''}</text></svg>`;
}
/* ---------- badge medals ---------- */
// Each badge is a layered medal: metal rim by tier, a glossy coloured face, an embossed icon, and a light sweep.
// Locked badges are dark silhouettes with a ring that fills as you get closer.
const TIER = { platinum: ['Century','Moonshot','Seven wonders','All six','Whole country','Heritage keeper','Terminal regular'],
  gold: ['Half the way','Quarter century','Metropolitan','Hundred corners','No doubt','Round the world','Long haul','Northern lights','Photo album','Heritage lens','Frequent flyer','Long way from home','Layover pro'],
  silver: ['Double digits','City lights','Off the trail','Explorer','Insider','Three corners','Gate crasher','Castaway','No coast','Monsoon run','Old friend','Second home','Sightseer','Heritage hunter','Shutterbug','Proof of presence','Wonder wall','Both halves'] };
const tierOfBadge = b => Object.keys(TIER).find(t => TIER[t].includes(b.name)) || 'bronze';
const METAL = { bronze: ['#ffd2a6', '#c9824a', '#6b3a17'], silver: ['#ffffff', '#b9c3cd', '#5d6873'], gold: ['#fff4c2', '#f2c14e', '#8a5a12'], platinum: ['#f2fdff', '#9fd8f0', '#3f7590'] };
const poly = (n, r, rot = 0, r2) => { let d = ''; const k = r2 ? n * 2 : n; for (let i = 0; i < k; i++) { const a = rot + i * Math.PI * 2 / k - Math.PI / 2, q = r2 && i % 2 ? r2 : r; d += (i ? 'L' : 'M') + (50 + Math.cos(a) * q).toFixed(2) + ' ' + (50 + Math.sin(a) * q).toFixed(2); } return d + 'Z'; };
const SHAPE = {
  seal: s => poly(18, 41 * s, 0, 37 * s),
  burst: s => poly(8, 44 * s, 0, 33 * s),
  hex: s => poly(6, 42 * s, Math.PI / 6),
  oct: s => poly(8, 41 * s, Math.PI / 8),
  penta: s => poly(5, 43 * s),
  circle: s => `M${50 - 40 * s} 50a${40 * s} ${40 * s} 0 1 0 ${80 * s} 0a${40 * s} ${40 * s} 0 1 0 ${-80 * s} 0Z`,
  shield: s => { const p = (x, y) => (50 + (x - 50) * s).toFixed(1) + ' ' + (50 + (y - 50) * s).toFixed(1); return `M${p(50, 7)}L${p(86, 18)}V${p(86, 48).split(' ')[1]}Q${p(86, 78)} ${p(50, 94)}Q${p(14, 78)} ${p(14, 48)}V${p(14, 18).split(' ')[1]}Z`; },
  arch: s => { const p = (x, y) => (50 + (x - 50) * s).toFixed(1) + ' ' + (50 + (y - 50) * s).toFixed(1); return `M${p(13, 90)}L${p(13, 46)}A${37 * s} ${37 * s} 0 0 1 ${p(87, 46)}L${p(87, 90)}Z`; },
  square: s => { const a = 50 - 38 * s, w = 76 * s, r = 16 * s; return `M${a + r} ${a}H${a + w - r}Q${a + w} ${a} ${a + w} ${a + r}V${a + w - r}Q${a + w} ${a + w} ${a + w - r} ${a + w}H${a + r}Q${a} ${a + w} ${a} ${a + w - r}V${a + r}Q${a} ${a} ${a + r} ${a}Z`; },
  stamp: s => { const a = 50 - 37 * s, w = 74 * s, n = 7, st = w / n, r = st * .32; let d = `M${a} ${a}`; const edge = (x0, y0, dx, dy) => { for (let i = 0; i < n; i++) { const cx = x0 + dx * (i + .5) * st, cy = y0 + dy * (i + .5) * st; d += `L${(cx - dx * r).toFixed(1)} ${(cy - dy * r).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(cx + dx * r).toFixed(1)} ${(cy + dy * r).toFixed(1)}`; } d += `L${x0 + dx * w} ${y0 + dy * w}`; };
    edge(a, a, 1, 0); edge(a + w, a, 0, 1); edge(a + w, a + w, -1, 0); edge(a, a + w, 0, -1); return d + 'Z'; }
};
const SHAPE_OF = { globe: 'seal', stamp: 'stamp', pin: 'shield', city: 'shield', compass: 'hex', star: 'burst', plane: 'circle', moon: 'oct', island: 'circle', peak: 'penta', arch: 'arch', camera: 'square' };
let medalN = 0;
function medal(b, v, big) {
  const on = v >= b.goal, tier = tierOfBadge(b), [m1, m2, m3] = METAL[tier], id = 'md' + (++medalN), shape = SHAPE[SHAPE_OF[b.icon] || 'circle'], pct = Math.max(0, Math.min(1, v / b.goal));
  const fancy = tier === 'gold' || tier === 'platinum', wings = b.icon === 'plane';
  const dark = (hex, f) => '#' + hex.slice(1).match(/../g).map(x => Math.round(parseInt(x, 16) * f).toString(16).padStart(2, '0')).join('');
  const light = (hex, f) => '#' + hex.slice(1).match(/../g).map(x => Math.round(parseInt(x, 16) + (255 - parseInt(x, 16)) * f).toString(16).padStart(2, '0')).join('');
  const c = b.color;
  const ribbon = fancy ? `<g ${on ? '' : 'opacity=".5"'}><path d="M34 70L24 104L32 99L37 107L46 74Z" fill="${on ? dark(c, .7) : '#1a1a1d'}"/><path d="M66 70L76 104L68 99L63 107L54 74Z" fill="${on ? dark(c, .7) : '#1a1a1d'}"/><path d="M36.500 73L29 100M63.500 73L71 100" stroke="${on ? m1 : '#2a2a2e'}" stroke-width="2" opacity=".7"/></g>` : '';
  const wing = side => { const f = x => side < 0 ? 100 - x : x; return `<path d="M${f(80)} 40Q${f(104)} 30 ${f(110)} 22Q${f(108)} 40 ${f(98)} 48Q${f(106)} 47 ${f(108)} 44Q${f(104)} 58 ${f(90)} 60Q${f(96)} 61 ${f(99)} 60Q${f(92)} 70 ${f(80)} 64Z" fill="url(#${id}r)" stroke="${on ? m3 : '#2a2a2e'}" stroke-width=".8"/>`; };
  const icon = ICON[b.icon];
  return `<svg class="bdg ${on ? 'on' : 'off'} ${tier}" viewBox="-12 -8 124 120" role="img" aria-label="${esc(b.name)}, ${tier} badge, ${on ? 'earned' : Math.floor(pct * 100) + '% of the way'}" style="--glow:${c}">
  <defs>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${on ? m1 : '#3a3a3f'}"/><stop offset=".45" stop-color="${on ? m2 : '#232327'}"/><stop offset=".55" stop-color="${on ? m3 : '#18181b'}"/><stop offset="1" stop-color="${on ? m2 : '#2a2a2e'}"/></linearGradient>
    <radialGradient id="${id}f" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${on ? light(c, .45) : '#202024'}"/><stop offset=".55" stop-color="${on ? c : '#141416'}"/><stop offset="1" stop-color="${on ? dark(c, .45) : '#0b0b0c'}"/></radialGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${id}c"><path d="${shape(1)}"/></clipPath><clipPath id="${id}i"><path d="${shape(.82)}"/></clipPath>
  </defs>
  ${ribbon}${wings ? wing(1) + wing(-1) : ''}
  ${on ? '' : `<circle cx="50" cy="50" r="49" fill="none" stroke="#232327" stroke-width="3.500"/><circle cx="50" cy="50" r="49" fill="none" stroke="#5cbcff" stroke-width="3.500" stroke-linecap="round" pathLength="100" stroke-dasharray="${(pct * 100).toFixed(1)} 100" transform="rotate(-90 50 50)" ${pct ? '' : 'opacity="0"'}/>`}
  <path d="${shape(1)}" fill="url(#${id}r)" stroke="${on ? m3 : '#2c2c30'}" stroke-width=".8"/>
  <path d="${shape(.9)}" fill="none" stroke="${on ? m3 : '#0d0d0e'}" stroke-opacity=".6" stroke-width="1.200"/>
  <path d="${shape(.82)}" fill="url(#${id}f)" stroke="${on ? m1 : '#2a2a2e'}" stroke-opacity=".7" stroke-width="1"/>
  <circle cx="50" cy="50" r="25" fill="none" stroke="${on ? '#fff' : '#3a3a40'}" stroke-opacity="${on ? .35 : .6}" stroke-width="1" stroke-dasharray="1.500 2.500"/>
  <g transform="translate(31 31) scale(1.580)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${on ? `<g stroke="#000" stroke-opacity=".35" stroke-width="2.600" transform="translate(.5 .9)">${icon}</g>` : ''}
    <g stroke="${on ? '#fff' : '#5b5b62'}" stroke-width="2">${icon}</g></g>
  ${on ? `<g clip-path="url(#${id}i)"><ellipse cx="44" cy="22" rx="46" ry="30" fill="url(#${id}g)"/></g>
  <g clip-path="url(#${id}c)"><rect class="sh" x="-30" y="-20" width="22" height="140" fill="url(#${id}s)" transform="rotate(20 50 50)"/></g>
  ${tier === 'platinum' ? `<g fill="#fff" class="spk"><path d="M84 12l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/><path d="M14 74l1 2.800 2.800 1-2.800 1-1 2.800-1-2.800-2.800-1 2.800-1z"/></g>` : ''}` : ''}
  </svg>`;
}

/* ---------- completion ---------- */
const pc = p => p >= 100 ? '100%' : (p < 10 ? Math.floor(p * 10) / 10 : Math.floor(p)) + '%';
const words = cc => DB.regions.get(cc) || { w: 'regions', w1: 'region', r: [] };
const count = (cc, n) => n + ' ' + (n === 1 ? (cc === 'IN' ? 'state or territory' : words(cc).w1) : words(cc).w);
const inRegion = (cc, name) => T.cities.filter(y => y.cc === cc && DB.cityRegion.get([cc, y.name, y.lat].join('|')) === name);
function countryView() {
  const c = DB.byCC.get(view), p = T.progress(view), seen = T.regionMap.get(view) || new Map(), all = words(view).r, next = TIERS.find(t => p.pct < t[0]);
  const need = next ? Math.ceil(next[0] / 100 * p.total - 1e-9) - p.n : 0, l = all.filter(r => show === 'all' || seen.has(r) === (show === 'done'));
  return `<div class="find"><input id="cp" type="search" autocomplete="off" placeholder="Choose another country" aria-label="Choose another country"><div class="hits"></div></div>
  <div><h2>${esc(c.name)}</h2><p class="dim">${tierOf(p.pct) ? tierOf(p.pct) + ' level' : stampOf(view) ? 'Just getting started' : T.passed.has(view) ? 'Airport only. You have passed through but not visited yet' : 'Not visited yet'}</p></div>
  <div class="xp"><div class="pct"><b class="num">${pc(p.pct)}</b><span>explored<br><span class="dim sm">${all.length > 1 ? p.n + ' of ' + count(view, p.total) : 'Counts as one place'}</span></span></div><div class="bar"><i style="width:${p.pct}%"></i></div>${next && all.length > 1 ? `<small class="dim">${count(view, need).replace(' ', ' more ')} to reach ${next[1]} level</small>` : ''}</div>
  ${all.length > 1 ? `<div class="find"><input id="cq" type="search" data-cc="${view}" autocomplete="off" placeholder="Add a city or region in ${esc(c.name)}" aria-label="Add a city or region"><div class="hits"></div></div>
  <div class="chips">${[['todo', 'Not visited', p.total - p.n], ['done', 'Visited', p.n], ['all', 'All', p.total]].map(([k, n, v]) => `<button data-show="${k}" aria-pressed="${k === show}">${n} ${v}</button>`).join('')}</div>
  <ul class="list">${l.map(r => { const v = seen.get(r), k = esc(view + '|' + r); return `<li><button class="name" data-r="${k}">${esc(r)}${v ? `<br><small class="dim">${esc(v.cities.join(', ') || 'Marked as visited')}${v.gps ? ', GPS verified' : ''}</small>` : ''}</button>${v ? `<button class="mark on" data-r="${k}" aria-label="${esc(r)}, visited. Open details">Visited</button>` : `<button class="mark" data-mark="${k}" aria-label="Mark ${esc(r)} as visited">Mark</button>`}</li>`; }).join('') || `<li class="dim">${show === 'todo' ? 'Nothing left. You have seen all of ' + esc(c.name) + '.' : 'Nothing marked yet. Tap a region on the map or add a city.'}</li>`}</ul>`
  : stampOf(view) ? '' : `<button class="go" data-add="${view}">${ic('stamp')}I've been here, +25</button>`}${note('These are sample trips.')}`;
}
function regionSheet(cc, name) {
  const c = DB.byCC.get(cc), v = T.regionMap.get(cc)?.get(name), ys = inRegion(cc, name), key = esc(cc + '|' + name), p = T.progress(cc);
  if (view === cc) cmap.select(name);
  open(head(esc(name), `${esc(c.name)}, ${pc(p.pct)} explored`) + (v ? `<p>${v.gps ? 'Visited, GPS verified.' : 'Visited, added by hand.'}</p>` : `<button class="go" data-mark="${key}">${ic('stamp')}I've been here, +${POINTS.region.hand}</button>`) +
    (v?.gps ? '' : `<button class="alt" data-do="checkin">Check in by GPS for +${POINTS.region.gps}${v ? ' instead' : ''}</button>`) +
    (ys.length ? `<h3>Your places here</h3><div class="tags">${ys.map(y => `<button data-rm="${y.id}" aria-label="Remove ${esc(y.name)}">${esc(y.name)} ×</button>`).join('')}</div>` : '') +
    (view !== cc || tab !== 'home' ? `<button class="alt" data-view="${cc}">See all of ${esc(c.name)}</button>` : '') + (v ? `<button class="txt" data-rmr="${key}">Remove ${esc(name)}</button>` : ''));
}
function showCountry(cc) { view = cc; tab = 'home'; if (sheet.open) sheet.close(); render(); panel.scrollTop = 0; }

/* ---------- airports ---------- */
const times = n => n === 1 ? 'Once' : n === 2 ? 'Twice' : n + ' times';
const codes = l => l.map(a => a.i).join(', ');
function airportsView() {
  const only = [...T.passed];
  return `<div class="figs"><div><b class="num">${T.airports.length}</b><span class="dim sm">${T.airports.length === 1 ? 'airport' : 'airports'}</span></div><div><b class="num">${T.layovers}</b><span class="dim sm">${T.layovers === 1 ? 'layover' : 'layovers'}</span></div><div><b class="num">${only.length}</b><span class="dim sm">airport-only ${only.length === 1 ? 'country' : 'countries'}</span></div></div>
  <div class="find"><input id="ap" type="search" autocomplete="off" placeholder="Add an airport by hand" aria-label="Add an airport by hand"><div class="hits"></div></div>
  ${only.length ? `<div><h3>Passed through, not visited</h3><p class="dim sm">These don't count towards your countries.</p><ul class="list">${only.map(([cc, l]) => `<li><div class="mid"><button class="name" data-cc="${cc}"><b>${esc(DB.byCC.get(cc)?.name)}</b><br><small class="dim">${codes(l)}</small></button></div><button class="mini" data-add="${cc}">I visited too</button></li>`).join('')}</ul></div>` : ''}
  <div><h3>All airports</h3><ul class="list">${T.airports.map(a => `<li><span class="iata">${a.i}</span><button class="name" data-port="${a.i}"><b>${esc(a.c)}</b><br><small class="dim">${times(a.times)}${a.layovers ? ', ' + a.layovers + (a.layovers === 1 ? ' layover' : ' layovers') : ''}${a.gps ? ', GPS verified' : ''}</small></button><span class="tag ${T.passed.has(a.cc) ? '' : 'yes'}">${T.passed.has(a.cc) ? 'Airport only' : 'Country visited'}</span></li>`).join('') || '<li class="dim">No airports yet. Log a flight and both ends show up here.</li>'}</ul></div>
  <small class="dim">A layover is when you land and fly on within a day. Airports earn 5 points each, or 10 with a GPS check-in.</small>${note('These are sample flights.')}`;
}
function portSheet(i) {
  const a = T.airports.find(x => x.i === i), l = T.flights.filter(f => f.a === i || f.b === i), c = DB.byCC.get(a.cc), only = T.passed.has(a.cc);
  globe.go(a.lng, a.lat);
  open(head(`${a.i}, ${esc(a.c)}`, esc(a.n)) + `<p>${times(a.times)}${a.layovers ? `, including ${a.layovers} ${a.layovers === 1 ? 'layover' : 'layovers'}` : ''}. ${only ? `You have only been to the airport, so ${esc(c.name)} isn't counted as visited.` : `${esc(c.name)} is on your visited list.`}</p>
  ${only ? `<button class="go" data-add="${a.cc}">${ic('stamp')}I visited ${esc(c.name)} too, +25</button>` : ''}${l.length ? `<h3>Flights</h3><ul class="list">${l.map(f => `<li><b>${f.a} to ${f.b}</b><span class="dim sm">${nice(f.date)}</span></li>`).join('')}</ul>` : ''}${a.own ? `<button class="txt" data-rma="${a.own}">Remove ${a.gps ? 'check-in' : 'this airport'}</button>` : ''}`);
}
function addPort(i, gps, date) { const s = S.stamps.find(x => x.t === 'a' && x.code === i); if (!s) S.stamps.push({ id: uid(), t: 'a', code: i, cc: DB.byIATA.get(i).cc, date, gps }); else if (gps) { s.gps = true; s.date = date; } }
function portAt(lat, lng) { let best = null, m = 1e9; for (const a of DB.airports) if (Math.abs(a.lat - lat) < .1) { const d = km({ lat, lng }, a); if (d < (a.L ? 4 : 2) && d < m) { m = d; best = a; } } return best; }
let here = null;
// At an airport the app asks first, so a layover never stamps the country by accident.
function atAirport(at, test) {
  const p = at.port, c = DB.byCC.get(at.cc) || DB.byCC.get(p.cc); here = { at, test };
  open(head('Are you visiting ' + esc(c.name) + '?', `${test ? 'Test check-in. ' : ''}You're at ${esc(p.n)}.`) + `<button class="go" data-do="passing">${ic('plane')}Just the airport</button><button class="alt" data-do="visiting">${ic('stamp')} Yes, I'm visiting</button><small class="dim">On a layover, choose the airport. ${esc(c.name)} won't be marked as visited.</small>`);
}

/* ---------- repeat visits ---------- */
const dd = n => n + (n === 1 ? ' day' : ' days');
function range(v) {
  const a = v.from, b = v.to && v.to !== v.from ? v.to : ''; if (!b) return nice(a);
  const [y1, m1, d1] = a.split('-'), [y2, m2] = b.split('-');
  return y1 !== y2 ? nice(a) + ' to ' + nice(b) : m1 !== m2 ? +d1 + ' ' + MON[m1 - 1] + ' to ' + nice(b) : +d1 + ' to ' + nice(b);
}
const visitRow = (v, named) => `<li><div class="mid">${named ? `<button class="name" data-cc="${v.cc}"><b>${esc(DB.byCC.get(v.cc)?.name)}</b>${v.cc === S.home ? ' <span class="tag home">Home</span>' : ''}<br><small class="dim">${range(v)}</small></button>` : `<span>${range(v)}</span>`}</div><span class="dim sm">${dd(span(v))}${v.gps ? ', GPS' : ''}</span><button class="x sm" data-rmv="${v.id}" aria-label="Remove visit, ${range(v)}">×</button></li>`;
// A new visit that touches or overlaps one you already have extends it, so daily GPS check-ins make one stay.
function addVisit(cc, from, to, gps) {
  S.visits ??= []; to = to && to >= from ? to : from;
  const near = S.visits.find(v => v.cc === cc && dayNo(from) <= dayNo(v.to || v.from) + 1 && dayNo(to) >= dayNo(v.from) - 1);
  if (near) { if (from < near.from) near.from = from; if (to > (near.to || near.from)) near.to = to; near.gps ||= gps; }
  else S.visits.push({ id: uid(), cc, from, to, gps });
  const st = stampOf(cc); if (st && !st.gps && (!st.date || from < st.date)) st.date = from;
}
function visitSheet(cc, from = '', to = '') {
  const c = cc && DB.byCC.get(cc);
  open(head(c ? 'Add a visit to ' + esc(c.name) : 'Add a visit', 'When did you arrive and leave?') + `<form id="vf" data-cc="${cc || ''}">${c ? '' : '<div class="find"><input id="vq" type="search" autocomplete="off" placeholder="Which country?" aria-label="Which country"><div class="hits"></div></div>'}
    <div class="two"><label>Arrived<input id="va" type="date" max="${today()}" value="${from}"></label><label>Left<input id="vb" type="date" max="${today()}" value="${to}"></label></div>
    <button class="go">${ic('cal')}Save visit</button><small class="dim">Leave the second date empty for a day trip.</small></form>`);
}
// Flights into a country and out again at least 2 days later suggest a stay that isn't on the timeline yet.
function trips() {
  const out = [], fl = [...T.flights].filter(f => f.date).sort((a, b) => a.date.localeCompare(b.date));
  for (const f of fl) {
    const cc = f.B.cc; if (cc === S.home || f.A.cc === cc) continue;
    const back = fl.find(x => x !== f && x.A.cc === cc && x.B.cc !== cc && x.date >= f.date);
    if (!back || dayNo(back.date) - dayNo(f.date) < 2) continue;
    if ((S.visits || []).some(v => v.cc === cc && v.from <= back.date && (v.to || v.from) >= f.date)) continue;
    if (!out.some(o => o.cc === cc && o.from === f.date)) out.push({ cc, from: f.date, to: back.date });
  }
  return out.reverse();
}
function timelineView() {
  const vs = (S.visits || []).filter(v => v.from).sort((a, b) => b.from.localeCompare(a.from)), sug = trips(), yrs = [...new Set(vs.map(v => v.from.slice(0, 4)))];
  const away = vs.filter(v => v.cc !== S.home), mv = T.mostVisits, md = T.mostDays;
  return `<div class="figs"><div><b class="num">${away.length}</b><span class="dim sm">${away.length === 1 ? 'trip' : 'trips'} abroad</span></div><div><b class="num">${nf(T.daysAway)}</b><span class="dim sm">days abroad</span></div><div><b class="num">${[...T.visits.keys()].filter(cc => cc !== S.home).length}</b><span class="dim sm">countries with dates</span></div></div>
  ${mv ? `<div class="duo"><button data-cc="${mv.cc}"><small class="dim">Most visited</small><b>${esc(DB.byCC.get(mv.cc).name)}</b><span class="dim sm">${mv.n === 1 ? 'once' : times(mv.n).toLowerCase()}</span></button><button data-cc="${md.cc}"><small class="dim">Most days</small><b>${esc(DB.byCC.get(md.cc).name)}</b><span class="dim sm">${dd(md.days)}</span></button></div>` : ''}
  <button class="go" data-visit="">${ic('cal')}Add a visit</button>
  ${sug.length ? `<div><h3>Found in your flights</h3><p class="dim sm">You flew in and out of these. Add them as visits?</p><ul class="list">${sug.slice(0, 6).map(v => `<li><div class="mid"><b>${esc(DB.byCC.get(v.cc).name)}</b><br><small class="dim">${range(v)}, ${dd(span(v))}</small></div><button class="mini" data-sug="${v.cc}|${v.from}|${v.to}">Add</button></li>`).join('')}</ul></div>` : ''}
  ${yrs.map(y => { const l = vs.filter(v => v.from.startsWith(y)), n = l.filter(v => v.cc !== S.home).reduce((a, v) => a + span(v), 0); return `<div><div class="row"><h3>${y}</h3><span class="dim sm">${l.length} ${l.length === 1 ? 'visit' : 'visits'}${n ? ', ' + dd(n) + ' abroad' : ''}</span></div><ul class="list">${l.map(v => visitRow(v, true)).join('')}</ul></div>`; }).join('') || '<p class="dim">No dated visits yet. Add one, or check in by GPS and the visit is logged for you.</p>'}
  <small class="dim">Checking in by GPS on days in a row extends the same visit. Coming back doesn't earn extra points, but it does count towards some badges.</small>${note('These are sample trips.')}`;
}

/* ---------- landmarks ---------- */
const short = n => n.length > 44 ? n.slice(0, 42).replace(/[\s,(–-]+[^\s]*$/, '') + '…' : n;
const SETS = { w: 'New 7 Wonders', i: 'Icons', u: 'World Heritage', got: 'Collected' };
const placeOf = m => m.cc ? DB.byCC.get(m.cc)?.name || '' : (m.all || []).map(c => DB.byCC.get(c)?.name).filter(Boolean).slice(0, 3).join(', ') + ((m.all || []).length > 3 ? ' and more' : '');
const markIcon = m => m.s === 'w' ? 'star' : m.s === 'i' ? 'pin' : m.c === 'N' ? 'peak' : 'arch';
const markRow = m => { const h = T.marks.got.get(m.k), ph = h && Photos.url(m.k); return `<li><span class="lmk${h ? ' on' : ''}${ph ? ' pic' : ''}">${ph ? `<img src="${ph}" alt="">` : ic(markIcon(m))}</span><button class="name" data-mk="${m.k}"><b>${esc(short(m.n))}</b><br><small class="dim">${esc(placeOf(m))}${h ? h.gps ? ', GPS verified' : '' : ''}</small></button>${h ? '<span class="tag yes">Seen</span>' : `<button class="mark" data-mkadd="${m.k}" aria-label="Mark ${esc(m.n)} as seen">Mark</button>`}</li>`; };
function marksView() {
  const g = T.marks, have = m => g.got.has(m.k), seen = new Set(T.info.map(c => c.cc)); let l;
  if (mk === 'got') l = [...g.got.values()].sort((a, b) => (Photos.has(b.k) - Photos.has(a.k)) || (b.date || '').localeCompare(a.date || ''));
  else if (mk === 'u') l = DB.marks.filter(m => m.s === 'u' && (seen.has(m.cc) || m.all?.some(c => seen.has(c)))).sort((a, b) => (g.heritage.has(b.k) - g.heritage.has(a.k)) || placeOf(a).localeCompare(placeOf(b)));
  else l = DB.marks.filter(m => m.s === mk);
  const n = mk === 'u' ? l.filter(m => g.heritage.has(m.k)).length : l.filter(have).length;
  return `<div class="figs"><div><b class="num">${g.got.size}</b><span class="dim sm">landmarks</span></div><div><b class="num">${g.wonders} <small class="dim">of 7</small></b><span class="dim sm">wonders</span></div><div><b class="num">${g.heritage.size}</b><span class="dim sm">World Heritage sites</span></div></div>
  <div class="find"><input id="lq" type="search" autocomplete="off" placeholder="Find a landmark or World Heritage site" aria-label="Find a landmark"><div class="hits"></div></div>
  <div class="chips">${Object.entries(SETS).map(([k, v]) => `<button data-mkset="${k}" aria-pressed="${k === mk}">${v}</button>`).join('')}</div>
  ${mk === 'got' ? '' : `<div class="xp"><div class="row sm"><span>${mk === 'u' ? 'In the countries you have visited' : SETS[mk]}</span><span class="dim">${n} of ${l.length}</span></div><div class="bar"><i style="width:${l.length ? n / l.length * 100 : 0}%"></i></div>${mk === 'u' ? `<small class="dim">${g.heritage.size} of ${nf(DB.heritage)} sites worldwide. Search to find any other.</small>` : ''}</div>`}
  ${mk === 'got' && l.length ? `<div class="snaps">${l.map(m => { const ph = Photos.url(m.k); return `<button data-mk="${m.k}">${ph ? `<img src="${ph}" alt="Your photo of ${esc(m.n)}">` : `<span class="ph">${ic(markIcon(m))}<small>Add a photo</small></span>`}<b>${esc(short(m.n))}</b><small class="dim">${esc(placeOf(m))}</small></button>`; }).join('')}</div>` : `<ul class="list">${l.slice(0, 200).map(m => mk === 'u' && !have(m) && g.heritage.has(m.k) ? markRow(m).replace('<span class="lmk">', '<span class="lmk on">').replace(/<button class="mark"[^]*?<\/button>/, '<span class="tag yes">Seen</span>') : markRow(m)).join('') || `<li class="dim">${mk === 'got' ? 'Nothing collected yet. Mark a landmark, or check in by GPS when you are at one.' : 'Visit a country to see its World Heritage sites here.'}</li>`}</ul>`}
  <small class="dim">A landmark earns 10 points, or 30 when you check in by GPS on the spot. A photo adds 10 more, or 20 if the photo shows it was taken right there. Icons like the Taj Mahal also count the World Heritage site they belong to. World Heritage list: UNESCO, 2024.</small>${note('These are sample landmarks.')}`;
}
function seal(m, h) {                            // gold seal for a collected landmark
  const n = short(m.n).toUpperCase(), id = 'm' + m.k, f = n.length > 24 ? 12 : 15, fit = n.length * f * .58 > 150 ? 'textLength="150" lengthAdjust="spacingAndGlyphs"' : '';
  return `<svg class="stamp" viewBox="0 0 160 160" role="img" aria-label="${esc(m.n)}, collected ${nice(h.date)}"><g transform="rotate(-6 80 80)" fill="none" stroke="#ffd25e" stroke-width="3.500"><circle cx="80" cy="80" r="74" ${h.gps ? '' : 'stroke-dasharray="6 4"'}/><circle cx="80" cy="80" r="44" stroke-width="1.500"/><path id="${id}" d="M27 80a53 53 0 0 1 106 0" stroke="none"/><text fill="#ffd25e" stroke="none" font-size="${f}" text-anchor="middle"><textPath href="#${id}" startOffset="50%" ${fit}>${esc(n)}</textPath></text><g transform="translate(65 52) scale(1.250)" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${ICON[markIcon(m)]}</g><text x="80" y="98" fill="#ffd25e" stroke="none" font-size="12" text-anchor="middle">${esc(h.date ? nice(h.date).toUpperCase() : 'SEEN')}</text><text x="80" y="138" fill="#ffd25e" stroke="none" font-size="11" text-anchor="middle">${h.gps ? 'GPS VERIFIED' : 'BY HAND'}</text></g></svg>`;
}
function markSheet(k) {
  const m = DB.byMark.get(k), h = T.marks.got.get(k), part = m.u && DB.byMark.get(m.u), kids = m.s === 'u' ? DB.marks.filter(x => x.u === k) : [], nu = fresh === k;
  fresh = null; globe.go(m.lng, m.lat);
  const kind = m.s === 'w' ? 'One of the New 7 Wonders' : m.s === 'i' ? 'Landmark' : `World Heritage site, ${{ C: 'cultural', N: 'natural', M: 'cultural and natural' }[m.c]}, listed ${m.y}`;
  const ph = h && Photos.url(k), pi = Photos.info(k), here = pi?.lat != null && km(pi, m) <= m.r + 2;
  const pick = `<label class="file sec">${ic('camera')}${ph ? 'Change photo' : (h ? 'Add your photo' : 'Add a photo from your visit') + `, +${POINTS.photo.any}`}<input id="mp" data-k="${k}" type="file" accept="image/*"></label>`;
  open(head(esc(m.n), esc(kind + (placeOf(m) ? '. ' + placeOf(m) : ''))) + (ph ? `<figure class="snap ink${nu ? ' fresh' : ''}"><img src="${ph}" alt="Your photo of ${esc(m.n)}">${seal(m, h)}<figcaption>${pi?.date ? 'Taken ' + nice(pi.date) : 'Your photo'}${here ? `, right here. +${POINTS.photo.here} points` : `. +${POINTS.photo.any} points`}</figcaption></figure>` : h ? `<div class="ink${nu ? ' fresh' : ''}">${seal(m, h)}</div>` : m.s === 'u' && T.marks.heritage.has(k) ? '<p>Counted, because you have seen a landmark that is part of it.</p>' : '') +
    (h ? pick + (ph ? `<button class="txt" data-rmp="${k}">Remove photo</button>` : '') : '') +
    (h?.gps ? '' : `${h ? '' : `<button class="go" data-mkadd="${k}">${ic('arch')}I've been here, +${POINTS.landmark.hand}</button>${pick}`}<button class="alt" data-do="checkin">${ic('pin')}Check in by GPS for +${POINTS.landmark.gps}${h ? ' instead' : ''}</button>`) +
    (m.d ? '<p class="dim sm">UNESCO lists this site as in danger.</p>' : '') +
    (part ? `<p class="dim sm">Part of the World Heritage site <button class="txt inl" data-mk="${part.k}">${esc(part.n)}</button>.</p>` : '') +
    (kids.length ? `<p class="dim sm">Includes ${kids.map(x => `<button class="txt inl" data-mk="${x.k}">${esc(x.n)}</button>`).join(', ')}.</p>` : '') +
    (m.cc ? `<button class="alt" data-cc="${m.cc}">See ${esc(DB.byCC.get(m.cc).name)}</button>` : '') +
    (h ? `<button class="txt" data-rmk="${h.id}">Remove ${esc(short(m.n))}</button>` : ''));
  if (nu) FX.thud($('.ink', sheet));
}
function countryMarks(cc) {
  const l = DB.marks.filter(m => m.cc === cc || m.all?.includes(cc)).sort((a, b) => (T.marks.got.has(b.k) - T.marks.got.has(a.k)) || a.s.localeCompare(b.s) * -1);
  open(head('Landmarks in ' + esc(DB.byCC.get(cc).name), `${l.filter(m => T.marks.got.has(m.k) || T.marks.heritage.has(m.k)).length} of ${l.length} seen`) + `<ul class="list">${l.map(markRow).join('')}</ul>`);
}
async function addMark(k, gps, date, also, note = '') {
  const m = DB.byMark.get(k); if (T.marks.got.has(k)) return markSheet(k);
  let reg = null; if (m.cc) try { reg = (await shapes(m.cc)).find(f => d3.geoContains(f, [m.lng, m.lat]))?.properties.n || null; } catch {}
  const newC = m.cc && !stampOf(m.cc); fresh = k;
  commit(() => { S.stamps.push({ id: uid(), t: 'l', k, cc: m.cc, date, gps }); if (m.cc) addPlace(m.cc, null, gps, date, reg); also?.(); }, short(m.n) + ' collected' + note + (newC ? '. ' + DB.byCC.get(m.cc).name + ' added too' : ''));
  markSheet(k);
}
// A photo of a landmark you haven't collected collects it, dated from the photo when it says when it was taken.
async function addPhoto(k, f) {
  const m = DB.byMark.get(k); open(head('Adding your photo', esc(m.n)));
  let got; try { got = await Photos.add(k, f); } catch (e) { console.warn(e); markSheet(k); return open(head("That photo couldn't be read", 'Try a JPG or PNG photo.') + `<button class="go" data-mk="${k}">Back</button>`); }
  const h = T.marks.got.get(k), date = got.date && got.date <= today() ? got.date : '', here = got.lat != null && km(got, m) <= m.r + 2, had = !!S.photos?.[k];
  const keep = () => { S.photos ??= {}; S.photos[k] = { date, here }; }, pts = had ? '' : `, +${here ? POINTS.photo.here : POINTS.photo.any}`;
  if (!h) return addMark(k, false, date, keep, ' with your photo' + pts);
  const st = S.stamps.find(s => s.id === h.id);
  commit(() => { keep(); if (st && !st.date && date) st.date = date; }, (had ? 'Photo changed' : 'Photo added' + pts) + (here ? '. Taken right here' : ''));
  markSheet(k);
}
const marksNear = (lat, lng) => DB.marks.filter(m => Math.abs(m.lat - lat) < .3 && km({ lat, lng }, m) <= m.r);

/* ---------- flight stats ---------- */
const AIRLINES = { '6E':'IndiGo', AI:'Air India', IX:'Air India Express', UK:'Vistara', SG:'SpiceJet', QP:'Akasa Air', I5:'AIX Connect', '9W':'Jet Airways', EK:'Emirates', QR:'Qatar Airways', EY:'Etihad', FZ:'flydubai', G9:'Air Arabia', WY:'Oman Air', GF:'Gulf Air', SV:'Saudia', KU:'Kuwait Airways', TK:'Turkish Airlines', PC:'Pegasus',
  SQ:'Singapore Airlines', TR:'Scoot', MH:'Malaysia Airlines', AK:'AirAsia', D7:'AirAsia X', TG:'Thai Airways', FD:'Thai AirAsia', PG:'Bangkok Airways', VZ:'Thai Vietjet', VN:'Vietnam Airlines', VJ:'Vietjet', GA:'Garuda Indonesia', QZ:'Indonesia AirAsia', PR:'Philippine Airlines', '5J':'Cebu Pacific', CX:'Cathay Pacific', UO:'HK Express',
  JL:'Japan Airlines', NH:'ANA', MM:'Peach', KE:'Korean Air', OZ:'Asiana', CA:'Air China', MU:'China Eastern', CZ:'China Southern', BR:'EVA Air', CI:'China Airlines', UL:'SriLankan', BG:'Biman', PK:'PIA', RA:'Nepal Airlines', KB:'Druk Air', '8M':'Myanmar Airways',
  QF:'Qantas', JQ:'Jetstar', VA:'Virgin Australia', NZ:'Air New Zealand', FJ:'Fiji Airways',
  BA:'British Airways', VS:'Virgin Atlantic', U2:'easyJet', FR:'Ryanair', W6:'Wizz Air', AF:'Air France', KL:'KLM', LH:'Lufthansa', LX:'Swiss', OS:'Austrian', SN:'Brussels Airlines', EW:'Eurowings', AZ:'ITA Airways', IB:'Iberia', VY:'Vueling', UX:'Air Europa', TP:'TAP Air Portugal', SK:'SAS', AY:'Finnair', DY:'Norwegian', EI:'Aer Lingus', LO:'LOT', A3:'Aegean', OK:'Czech Airlines', SU:'Aeroflot',
  AA:'American Airlines', DL:'Delta', UA:'United', WN:'Southwest', B6:'JetBlue', AS:'Alaska Airlines', NK:'Spirit', F9:'Frontier', AC:'Air Canada', WS:'WestJet', AM:'Aeroméxico', Y4:'Volaris', LA:'LATAM', AV:'Avianca', CM:'Copa', AR:'Aerolíneas Argentinas', G3:'GOL', AD:'Azul',
  ET:'Ethiopian', KQ:'Kenya Airways', MS:'EgyptAir', SA:'South African Airways', AT:'Royal Air Maroc', WB:'RwandAir', MK:'Air Mauritius', HM:'Air Seychelles' };
const airline = f => { const m = /^([A-Z0-9]{2})\s*\d/.exec((f.flight || '').toUpperCase()); return m && /[A-Z]/.test(m[1]) ? m[1] : null; };
const hrs = d => d / 800 + .5;
const dur = d => { const m = Math.round(hrs(d) * 12) * 5; return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
function statsView() {
  const fl = T.flights; if (!fl.length) return '<p class="dim">Log or scan a flight to see your stats.</p>';
  const cnt = key => { const m = new Map(); for (const f of fl) { const k = key(f); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
  const air = cnt(airline), routes = cnt(f => [f.a, f.b].sort().join(' – ')), years = cnt(f => f.date?.slice(0, 4)).sort((a, b) => b[0].localeCompare(a[0]));
  const h = fl.reduce((n, f) => n + hrs(f.d), 0), dom = fl.filter(f => f.A.cc === f.B.cc).length, long = fl.reduce((a, f) => f.d > a.d ? f : a), low = fl.reduce((a, f) => f.d < a.d ? f : a), named = air.reduce((n, a) => n + a[1], 0);
  const ports = [...T.airports].map(a => [a.i, a.times + a.layovers]).sort((a, b) => b[1] - a[1]);
  const bars = (l, label) => { const top = Math.max(...l.map(x => x[1])); return `<ul class="list bars">${l.slice(0, 5).map(([k, n]) => `<li><div class="mid"><div class="row"><span>${label(k)}</span><b>${n}</b></div><div class="bar"><i style="width:${n / top * 100}%"></i></div></div></li>`).join('')}</ul>`; };
  return `<div class="figs"><div><b class="num">${nf(h)}</b><span class="dim sm">hours in the air</span></div><div><b class="num">${(h / 24).toFixed(1)}</b><span class="dim sm">days in the air</span></div><div><b class="num">${air.length}</b><span class="dim sm">${air.length === 1 ? 'airline' : 'airlines'}</span></div></div>
  <div class="duo"><div><small class="dim">Longest flight</small><b>${long.a} to ${long.b}</b><span class="dim sm">${nf(long.d)} km, about ${dur(long.d)}</span></div><div><small class="dim">Shortest flight</small><b>${low.a} to ${low.b}</b><span class="dim sm">${nf(low.d)} km, about ${dur(low.d)}</span></div></div>
  <div><h3>Top airlines</h3>${air.length ? bars(air, k => esc(AIRLINES[k] || 'Airline ' + k) + ` <span class="dim sm">${k}</span>`) : '<p class="dim sm">Add flight numbers to see your airlines. Scanned boarding passes include them.</p>'}${air.length && fl.length > named ? `<small class="dim">${fl.length - named} ${fl.length - named === 1 ? 'flight has' : 'flights have'} no flight number.</small>` : ''}</div>
  <div><h3>Most flown routes</h3>${bars(routes, k => k)}</div>
  <div><h3>Busiest airports</h3>${bars(ports, k => esc(DB.byIATA.get(k)?.c || k) + ` <span class="dim sm">${k}</span>`)}</div>
  <div><h3>Flights by year</h3>${bars(years, k => k)}</div>
  <div class="duo"><div><small class="dim">International</small><b class="num">${fl.length - dom}</b></div><div><small class="dim">Domestic</small><b class="num">${dom}</b></div></div>
  <small class="dim">Hours are estimated from distance, at 800 km/h plus 30 minutes for take-off and landing. Airlines come from flight numbers.</small>${note('These are sample flights.')}`;
}

/* ---------- profile ---------- */
// Round avatar: your initials (or a person), a ring that fills towards the next level, and the level number.
function avatar(big) {
  const lo = LEVELS[T.level][0], nx = LEVELS[T.level + 1], pct = nx ? (T.points - lo) / (nx[0] - lo) * 100 : 100;
  const ini = (S.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => [...w][0].toUpperCase()).join('');
  return `<i class="ava${big ? ' big' : ''}" style="--p:${pct.toFixed(1)}%"><i>${ini ? esc(ini) : ic('user')}</i><em>${T.level + 1}</em></i>`;
}
function profileSheet() {
  const nx = LEVELS[T.level + 1];
  open(`<div class="prof">${avatar(true)}<div><h2>${esc(S.name || 'Traveller')}</h2><p class="dim">Level ${T.level + 1}, ${LEVELS[T.level][1]}. ${nf(T.points)} points${nx ? ', ' + nf(nx[0] - T.points) + ' to ' + nx[1] : ''}.</p></div><button class="x" data-do="close" aria-label="Close">×</button></div>
    <label>Your name<input id="pname" maxlength="40" autocomplete="name" placeholder="Add your name" value="${esc(S.name || '')}"></label>
    <div class="menu">
      <button data-go="ranks">${ic('ranks')}<span>Levels and records</span></button>
      <button data-go="badges">${ic('star')}<span>Badges</span></button>
      <button data-do="settings">${ic('gear')}<span>Settings</span><small class="dim">Home country, sounds, vibration</small></button>
      <button data-do="backup">${ic('home')}<span>Save a backup</span><small class="dim">Keep your trips safe</small></button>
    </div>`);
}

/* ---------- settings ---------- */
function settingsSheet() {
  const p = FX.prefs, h = S.home && DB.byCC.get(S.home);
  open(head('Settings', 'Home country, sounds and vibration.') + `<div class="xp"><h3>Home country</h3><p class="dim sm">${h ? `<b style="color:#e9b949">${esc(h.name)}</b> shows in gold on the globe. Its cities and regions count towards exploring, but it isn't counted as a country you've travelled to.` : "Set where you live, so it's kept apart from the places you've travelled to."}</p></div>
    <div class="find"><input id="hq" type="search" autocomplete="off" placeholder="${h ? 'Change your home country' : 'Where do you live?'}" aria-label="Home country"><div class="hits"></div></div>${h ? '<button class="txt" data-home="">Clear home country</button>' : ''}
    <h3>Fun moments</h3><label class="tick"><input type="checkbox" id="pSound" ${p.sound ? 'checked' : ''}>Sounds</label><label class="tick"><input type="checkbox" id="pBuzz" ${p.buzz ? 'checked' : ''}>Vibration</label>
    ${Native.on || 'vibrate' in navigator ? '' : "<small class=\"dim\">This browser can't vibrate. The Android and iPhone apps can.</small>"}
    <h3>Backup</h3><p class="dim sm">Your trips and photos are kept only on this device. Save a backup file now and then, and after a trip, so nothing is lost if the phone is lost or the app is removed. A backup can also move everything to another phone or to the app.</p>
    <button class="alt" data-do="backup">Save a backup</button><label class="file sec">Restore from a backup<input type="file" id="restore" accept=".json,application/json"></label>`);
}
const homeHits = q => DB.countries.filter(c => starts(c.f, q) < 9).slice(0, 6).map(c => `<button type="button" data-home="${c.cc}"><span>${esc(c.name)}</span><small class="dim">${c.cc === S.home ? 'Home now' : 'Set as home'}</small></button>`).join('') || '<p class="dim sm">No country found.</p>';

/* ---------- views ---------- */
const note = what => S.sample ? `<div class="note row"><span>${what}</span><button class="txt" data-do="clear">Start mine</button></div>` : '';
const by = (a, b) => (b.date || '').localeCompare(a.date || '');
const VIEW = {
  home() {
    if (view) return countryView();
    const lo = LEVELS[T.level][0], nx = LEVELS[T.level + 1], w = nx ? (T.points - lo) / (nx[0] - lo) * 100 : 100, g = T.points ? T.gps / T.points : 0;
    return `${nearby ? `<div class="here"><b>${nearby.port ? 'You seem to be at ' + esc(nearby.port.n) : 'You seem to be in ' + esc(nearby.city ? nearby.city.n + ', ' : '') + esc(DB.byCC.get(nearby.cc).name)}</b><button class="go" data-do="nearby">${ic(nearby.port ? 'pin' : 'stamp')}${nearby.port ? 'Check in' : 'Stamp it'}</button></div>` : ''}
    ${!S.home && !S.sample ? `<div class="here"><b>${ic('home')} Where do you live?</b><span class="dim sm">Your home country shows in gold and is kept apart from your travels.</span><div class="find"><input id="hq" type="search" autocomplete="off" placeholder="Your home country" aria-label="Your home country"><div class="hits"></div></div></div>` : ''}
    <div class="figs"><div><b class="num">${T.un}</b><span class="dim sm">${S.home ? 'countries abroad' : 'of 195 countries'}</span></div><div><b class="num">${T.cities.length}</b><span class="dim sm">${T.cities.length === 1 ? 'city' : 'cities'}</span></div><div><b class="num">${T.regionCount}</b><span class="dim sm">${T.regionCount === 1 ? 'state or region' : 'states and regions'}</span></div></div>
    ${nearby ? '' : `<button class="go" data-do="checkin">${ic('pin')}Check in where I am</button>`}
    <div class="find"><input id="q" type="search" autocomplete="off" placeholder="Add a country or city" aria-label="Add a country or city"><div class="hits"></div></div>
    <div class="xp"><div class="row"><h3>Level ${T.level + 1}, ${LEVELS[T.level][1]}</h3><span class="dim sm">${nx ? nf(nx[0] - T.points) + ' to ' + nx[1] : 'Top level'}</span></div><div class="bar"><i style="width:${w * g}%"></i><i style="width:${w * (1 - g)}%"></i></div></div>
    ${note('These are sample trips.')}
    ${T.countries.length ? `<div class="page strip">${[...T.countries].sort(by).slice(0, 8).map(s => `<button data-cc="${s.cc}">${stamp(s)}</button>`).join('')}</div>` : ''}
    ${T.info.length ? `<div class="cont"><h3>Your countries</h3>${T.info.map(c => [c, T.progress(c.cc)]).sort((a, b) => b[1].pct - a[1].pct).map(([c, p]) => `<button class="ctry" data-view="${c.cc}"><span class="row"><span>${esc(c.name)}${c.cc === S.home ? ' <span class="tag home">Home</span>' : T.visits.get(c.cc)?.n > 1 ? ` <span class="tag">${T.visits.get(c.cc).n} visits</span>` : ''}<br><small class="dim">${p.total > 1 ? p.n + ' of ' + count(c.cc, p.total) : 'Counts as one place'}</small></span><b>${pc(p.pct)}</b></span><span class="bar"><i style="width:${p.pct}%"></i></span></button>`).join('')}</div>` : ''}
    ${T.passed.size ? `<div><h3>Airport only</h3><p class="dim sm">Passed through, so not counted as visited.</p><ul class="list">${[...T.passed].map(([cc, l]) => `<li><button class="name" data-cc="${cc}">${esc(DB.byCC.get(cc)?.name)}</button><span class="tag">${codes(l)}</span></li>`).join('')}</ul></div>` : ''}
    <div class="xp"><div class="row"><h3>World explored</h3><b>${pc(T.regionCount / DB.total * 100)}</b></div><div class="bar"><i style="width:${T.regionCount / DB.total * 100}%"></i></div><small class="dim">${nf(T.regionCount)} of ${nf(DB.total)} states and regions on Earth</small></div>
    <div class="cont"><h3>Countries by continent</h3>${REGIONS.map(r => { const all = DB.countries.filter(c => c.un && c.reg === r).length, n = T.info.filter(c => c.un && c.reg === r).length; return `<div><div class="row sm"><span>${r}</span><span class="dim">${n} of ${all}</span></div><div class="bar"><i style="width:${n / all * 100}%"></i></div></div>`; }).join('')}</div>
    <small class="dim">195 counts UN members plus Vatican City and Palestine. Other territories can be stamped and earn points too. Cities: GeoNames. Airports: airport-data-js. Both CC BY 4.0. Map: Natural Earth.</small>`;
  },
  passport() {
    const pick = `<div class="chips">${[['stamps', 'Stamps'], ['timeline', 'Timeline'], ['marks', 'Landmarks']].map(([k, n]) => `<button data-pp="${k}" aria-pressed="${k === pp}">${n}</button>`).join('')}</div>`;
    if (pp === 'timeline') return pick + timelineView();
    if (pp === 'marks') return pick + marksView();
    return pick + this.stamps();
  },
  stamps() {
    const l = T.countries.filter(s => region === 'All' || DB.byCC.get(s.cc).reg === region).sort(by);
    return `<div><h2>Passport</h2><p class="dim">${T.countries.length} stamps. A ✓ by the date means it was GPS verified.</p></div>
    <div class="chips">${['All', ...REGIONS].map(r => `<button data-region="${r}" aria-pressed="${r === region}">${r}</button>`).join('')}</div>
    <div class="page"><div class="pghead"><span>Stamps</span><span>Entry / Sortie</span></div>${l.length ? `<div class="stamps">${l.map(s => `<button data-cc="${s.cc}">${stamp(s)}</button>`).join('')}</div>` : `<div class="empty"><h3>This page is blank</h3><p>${region === 'All' ? 'Check in or add a country to get your first stamp.' : 'No stamps from ' + region + ' yet.'}</p></div>`}</div>
    <button class="go" data-do="checkin">${ic('pin')}Check in where I am</button>${note('These are sample trips.')}`;
  },
  flights() {
    const pick = `<div class="chips"><button data-fly="flights" aria-pressed="${fly === 'flights'}">Flights</button><button data-fly="airports" aria-pressed="${fly === 'airports'}">Airports ${T.airports.length}</button><button data-fly="stats" aria-pressed="${fly === 'stats'}">Stats</button></div>`;
    if (fly === 'airports') return pick + airportsView();
    if (fly === 'stats') return pick + statsView();
    return pick + `<div class="figs"><div><b class="num">${T.flights.length}</b><span class="dim sm">${T.flights.length === 1 ? 'flight' : 'flights'}</span></div><div><b class="num">${nf(T.dist)}</b><span class="dim sm">km flown</span></div><div><b class="num">${(T.dist / EARTH).toFixed(1)}</b><span class="dim sm">times round Earth</span></div></div>
    <button class="go" data-do="scan">${ic('scan')}Scan a boarding pass or ticket</button>
    <form id="ff"><h3>Or log it by hand</h3><div class="two"><label>From<span class="find"><input id="fa" autocomplete="off" placeholder="City or code"><span class="hits"></span></span></label><label>To<span class="find"><input id="fb" autocomplete="off" placeholder="City or code"><span class="hits"></span></span></label></div><div class="two"><label>Date<input id="fd" type="date" value="${today()}"></label><label>Flight number<input id="fn" autocomplete="off" placeholder="Optional, like QR 573" maxlength="9"></label></div><button class="go alt" style="color:var(--ink)">${ic('plane')}Add flight</button></form>
    <div class="passes">${[...T.upcoming, ...T.flights].map(f => `<div class="pass"><div class="a"><div class="legs"><b class="num">${f.a}</b><i></i><b class="num">${f.b}</b></div><div class="row sm"><span>${esc(f.A.c)}</span><span>${esc(f.B.c)}</span></div><small>${nice(f.date)}, ${nf(f.d)} km${f.flight ? ', ' + esc(f.flight) + (AIRLINES[airline(f)] ? ' ' + esc(AIRLINES[airline(f)]) : '') : ''}${f.ok ? ', verified' : f.scan ? ', from boarding pass' : ''}</small></div><div class="b"><span>${f.soon ? 'Upcoming' : '+' + f.p + ' points'}</span><button data-del="${f.id}" aria-label="Remove flight ${f.a} to ${f.b}">Remove</button></div></div>`).join('') || '<p class="dim">No flights yet. Your routes will arc across the globe.</p>'}</div>
    <small class="dim">A flight counts as verified when you check in by GPS in the destination country within 3 days. Upcoming flights earn points once the date arrives.</small>${note('These are sample flights.')}`;
  },
  badges() {
    const l = BADGES.map((b, i) => ({ b, i, v: b.get(T) })), on = l.filter(x => x.v >= x.b.goal), off = l.filter(x => x.v < x.b.goal).sort((x, y) => y.v / y.b.goal - x.v / x.b.goal);
    const cell = ({ b, i, v }, n) => { const ok = v >= b.goal; return `<button data-badge="${i}" class="${ok ? 'won' : ''}" style="--d:${n * 60}ms">${medal(b, v)}<b>${b.name}</b><span class="dim">${ok ? 'Earned' : nf(v) + ' of ' + nf(b.goal) + (b.unit ? ' ' + b.unit : '')}</span></button>`; };
    return `<div><h2>${on.length} of ${BADGES.length} badges</h2>${off[0] ? `<p class="dim">Closest: ${off[0].b.name}. ${off[0].b.how}.</p>` : ''}</div><div class="pins">${on.map(cell).join('')}</div>${off.length ? `<h3>Still to earn</h3><div class="pins">${off.map(cell).join('')}</div>` : ''}${note('Badges reflect sample trips.')}`;
  },
  ranks() {
    const lo = LEVELS[T.level][0], nx = LEVELS[T.level + 1], w = nx ? (T.points - lo) / (nx[0] - lo) * 100 : 100, g = T.points ? T.gps / T.points : 0;
    const rec = [[T.un, S.home ? 'countries abroad' : 'countries'], [T.regionCount, 'regions'], [T.cities.length, 'cities'], [T.airports.length, 'airports'], [T.flights.length, 'flights'], [Math.round(T.dist), 'km flown'], [T.marks.got.size, 'landmarks'], [T.photos.length, 'landmark photos'], [Math.round(g * 100) + '%', 'points GPS verified']];
    return `<div><h2>Level ${T.level + 1}, ${LEVELS[T.level][1]}</h2><p class="dim">${nf(T.points)} points. ${nx ? nf(nx[0] - T.points) + ' more to reach ' + nx[1] + '.' : 'You have reached the top level.'}</p></div>
    <div class="xp"><div class="bar"><i style="width:${w * g}%"></i><i style="width:${w * (1 - g)}%"></i></div></div>
    <ol class="list ladder">${LEVELS.map(([at, name], i) => { const done = i < T.level, now = i === T.level; return `<li class="${now ? 'me' : done ? 'done' : 'off'}"><span class="rank">${i + 1}</span><div class="mid"><b>${name}</b><br><small class="dim">${at ? 'From ' + nf(at) + ' points' : 'Where everyone starts'}</small></div><span class="tag${done || now ? ' yes' : ''}">${done ? 'Reached' : now ? 'You are here' : nf(at - T.points) + ' to go'}</span></li>`; }).join('')}</ol>
    <h3>Your records</h3><div class="figs recs">${rec.map(([v, l]) => `<div><b class="num">${typeof v === 'number' ? nf(v) : v}</b><span class="dim sm">${l}</span></div>`).join('')}</div>
    ${note('These are sample trips.')}
    <small class="dim">Only your own trips are shown. Leaderboards with other travellers need accounts, so they aren't in the app yet.</small>`;
  }
};
function render() {
  $('#app').dataset.tab = tab;
  const flat = tab === 'home' && !!view;
  $('#globe').hidden = flat; $('#cmap').toggleAttribute('hidden', !flat); $('#zoom').hidden = !flat;
  document.querySelectorAll('#seg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mode === 'country') === !!view));
  if (flat) cmap.show(view, T.regionMap.get(view), (T.countries.find(s => s.cc === view)));
  $('#nav').innerHTML = TABS.map(([k, n, i]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
  panel.innerHTML = VIEW[tab]();
}
const goTab = t => { tab = t; globe.set({ sel: null }); render(); panel.scrollTop = 0; };

/* ---------- sheets ---------- */
function open(html) { sheet.innerHTML = '<div class="in">' + html + '</div>'; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
const head = (t, s) => `<div class="row"><div><h2>${t}</h2><p class="dim">${s}</p></div><button class="x" data-do="close" aria-label="Close">×</button></div>`;
function countrySheet(cc) {
  const c = DB.byCC.get(cc), s = stampOf(cc), ys = T.cities.filter(y => y.cc === cc), p = T.progress(cc);
  globe.set({ sel: cc }); globe.go(c.lng, c.lat);
  const vs = (S.visits || []).filter(v => v.cc === cc).sort((a, b) => b.from.localeCompare(a.from)), vl = T.visits.get(cc), lm = DB.marks.filter(m => m.cc === cc || m.all?.includes(cc)), got = lm.filter(m => T.marks.got.has(m.k)), isHome = S.home === cc, nu = fresh === cc;
  fresh = null;
  open(head(esc(c.name), (isHome ? '<span class="tag home">Home</span> ' : '') + esc([c.cap && 'Capital ' + c.cap, c.reg].filter(Boolean).join(', '))) + (s ? `<div class="ink${nu ? ' fresh' : ''}">${stamp(s)}</div>` : '') +
    (s ? `<div><div class="row"><h3>${vs.length ? vs.length === 1 ? '1 visit' : vs.length + ' visits' : 'Visits'}</h3>${vl ? `<span class="dim sm">${vl.days} ${vl.days === 1 ? 'day' : 'days'} in all</span>` : ''}</div>${vs.length ? `<ul class="list">${vs.map(v => visitRow(v, false)).join('')}</ul>` : `<p class="dim sm">Add the dates you were here to see your days spent${isHome ? '' : ' and how often you come back'}.</p>`}<button class="alt" data-visit="${cc}">${ic('cal')}Add a visit</button></div>` : '') +
    (p.total > 1 ? `<div class="xp"><div class="row"><span>${p.n} of ${count(cc, p.total)}</span><b>${pc(p.pct)}</b></div><div class="bar"><i style="width:${p.pct}%"></i></div></div><button class="alt" data-view="${cc}">See regions</button>` : '') +
    (T.passed.has(cc) ? `<p>You've only passed through ${codes(T.passed.get(cc))}, so this doesn't count as a visit yet.</p>` : '') +
    (!s ? `<button class="go" data-add="${cc}">${ic('stamp')}I've been here, +25</button>` : '') + (!s?.gps ? `<button class="alt" data-do="checkin">Check in by GPS for ${s ? '100 instead of 25' : '+100'}</button>` : '') +
    `<div class="find"><input id="cq" type="search" data-cc="${cc}" autocomplete="off" placeholder="Add a city or region in ${esc(c.name)}" aria-label="Add a city or region"><div class="hits"></div></div>` +
    (ys.length ? `<h3>Cities</h3><div class="tags">${ys.map(y => `<button data-rm="${y.id}" aria-label="Remove ${esc(y.name)}">${esc(y.name)}${y.gps ? ', verified' : ''} ×</button>`).join('')}</div>` : '') +
    (lm.length ? `<div><div class="row"><h3>Landmarks</h3><span class="dim sm">${got.length} of ${lm.length}</span></div><div class="tags">${[...got, ...lm.filter(m => !T.marks.got.has(m.k))].sort((a, b) => (T.marks.got.has(b.k) - T.marks.got.has(a.k)) || (a.s === 'u') - (b.s === 'u')).slice(0, 6).map(m => `<button data-mk="${m.k}" class="${T.marks.got.has(m.k) ? 'got' : ''}">${T.marks.got.has(m.k) ? '★ ' : ''}${esc(short(m.n))}</button>`).join('')}</div>${lm.length > 6 ? `<button class="txt" data-mklist="${cc}">See all ${lm.length}</button>` : ''}</div>` : '') +
    (isHome ? `<p class="dim sm">This is your home country. Its regions and cities count towards exploring, but it isn't counted as a country you've travelled to.</p>` : `<button class="txt" data-home="${cc}">${ic('home')} I live here</button>`) +
    (s ? `<button class="txt" data-rmc="${cc}">Remove ${esc(c.name)}</button>` : ''));
  if (nu) FX.thud($('.ink', sheet));
}
function badgeSheet(i) { const b = BADGES[i], v = b.get(T), ok = v >= b.goal; open(head(b.name, b.how) + `<div class="big-medal">${medal(b, v)}<span class="tier ${tierOfBadge(b)}">${tierOfBadge(b)} badge</span></div><div class="bar"><i style="width:${Math.min(100, v / b.goal * 100)}%"></i></div><p>${ok ? 'Earned.' : nf(b.goal - v) + (b.unit ? ' ' + b.unit : '') + ' to go.'}</p>`); }

/* ---------- ticket scan ---------- */
let legs = [];
const cityAt = a => { let best = null, top = 0; for (const c of DB.cities) if (c.cc === a.cc && Math.abs(c.lat - a.lat) < 1) { const d = km(a, c), v = fold(c.n) === fold(a.c) ? 1e12 : c.p / (1 + d * d / 200); if (d < 80 && v > top) { top = v; best = c; } } return best; };
const sameFlight = l => S.flights.some(f => f.a === l.a && f.b === l.b && f.date === l.date);
// Is there an onward or inbound flight within a day, in this scan or already saved?
const gapOk = (from, to) => from && to && dayNo(to) - dayNo(from) >= 0 && dayNo(to) - dayNo(from) <= 1;
function connects(l) {
  const all = [...legs, ...S.flights].filter(x => x !== l), out = all.find(x => x.a === l.b && x.b !== l.a && gapOk(l.date, x.date)), into = all.find(x => x.b === l.a && x.a !== l.b && gapOk(x.date, l.date));
  return { out, into };
}
function scanSheet(msg) {
  Scan.stop(); Scan.warm();
  open(head('Scan a ticket', 'Point at the barcode on a boarding pass, or use a screenshot or PDF.') + (msg ? `<p role="alert">${msg}</p>` : '') +
    (framed || !navigator.mediaDevices ? '' : '<div class="cam" hidden><video muted playsinline autoplay></video></div><p id="scanst" class="dim sm" hidden></p><div class="two" id="camgo" hidden><label class="file go" id="snapl">Take a sharp photo<input id="tf2" type="file" accept="image/*" capture="environment"></label><button class="alt" data-do="scan">Stop</button></div><button class="alt" data-do="cam">Use the live camera</button>') +
    `<p class="dim sm">Is the pass in Wallet or an airline app on this phone? Take a screenshot of it, then choose it here.</p><label class="file">${ic('scan')}Take or choose a photo or PDF<input id="tf" type="file" accept="image/*,application/pdf"></label>
    <label>Or paste the text from your booking email<textarea id="tt" placeholder="Bengaluru (BLR) to Tokyo (NRT), 3 Apr 2026"></textarea></label><button class="alt" data-do="paste">Find flights in this text</button>
    <small class="dim">Everything is read on your device. Only the airports, date and flight number are saved, never your name, booking code or the picture.</small>`);
}
function legSheet() {
  open(head(legs.length === 1 ? 'Found your flight' : `Found ${legs.length} flights`, 'Check the details, then add.') + `<form id="sf">${legs.map((l, i) => {
    const A = DB.byIATA.get(l.a), B = DB.byIATA.get(l.b), dup = sameFlight(l), c = B && cityAt(B);
    return `<div class="leg"><label class="tick"><input type="checkbox" id="lk${i}" ${dup ? '' : 'checked'}>${esc(l.flight || 'Flight ' + (i + 1))}</label>
    <div class="two"><label>From<span class="find"><input id="la${i}" data-air-in autocomplete="off" value="${A ? esc(A.c + ' ' + A.i) : ''}" ${A ? `data-i="${A.i}"` : ''} placeholder="City or code"><span class="hits"></span></span></label><label>To<span class="find"><input id="lb${i}" data-air-in autocomplete="off" value="${B ? esc(B.c + ' ' + B.i) : ''}" ${B ? `data-i="${B.i}"` : ''} placeholder="City or code"><span class="hits"></span></span></label></div>
    <label>Date<input id="ld${i}" type="date" value="${esc(l.date)}"></label>
    ${dup ? '<span class="warn">Already in your flights.</span>' : !l.date ? '<span class="warn">No date found. Please add it.</span>' : !l.sure ? '<span class="warn">Boarding passes leave out the year. Please check it.</span>' : ''}${!A || !B ? `<span class="warn">Airport ${esc(!A ? l.a : l.b)} is not in the list. Pick the closest one.</span>` : ''}
    ${(({ out, into }) => (into ? `<span><span class="tag">Layover</span> Connects at ${esc(A?.c || l.a)} from ${into.a}${legs.includes(into) ? '' : ', already saved'}.</span>` : '') + (out ? `<span><span class="tag">Layover</span> ${esc(B?.c || l.b)}, then on to ${out.b}${legs.includes(out) ? '' : ', already saved'}. Saved as an airport only.</span>` : ''))(connects(l))}
    ${c && l.date <= today() && !T.cities.some(y => y.cc === c.cc && y.name === c.n) ? `<label class="tick"><input type="checkbox" id="lc${i}">I also visited ${esc(c.n)}, not just the airport</label>` : ''}</div>`; }).join('')}
    <button class="go">${ic('plane')}Add to my flights</button><button type="button" class="txt" data-do="scan">Scan again</button></form>`);
}
function gotLegs(r) {
  legs = r.legs || r; if (legs.length) return legSheet();
  scanSheet(r.other ? 'That barcode is not from a boarding pass. Try the large one on the pass itself.' : r.typed ? 'No flights found. Include airport codes, such as BLR to NRT.' : 'No boarding pass barcode found. If the pass is on this phone, use a screenshot of it. Otherwise try a sharper, closer photo, or paste the booking text.');
}
// gives up with a message instead of waiting forever
const within = (ms, p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('took too long')), ms))]);
async function readFile(f) {
  open(head('Reading your ticket', 'This takes a moment.'));
  try { const r = await within(45000, Scan.file(f, c => DB.byIATA.has(c))); if (sheet.open) gotLegs(r); }
  catch (e) { console.warn(e); if (sheet.open) scanSheet(`That file could not be read. Try a screenshot of the boarding pass, a JPG or PNG photo, or an unlocked PDF. <span class="dim sm">(${esc(e?.message || e)})</span>`); }
}
async function liveScan(b) {
  const box = $('.cam', sheet), st = $('#scanst', sheet), go = $('#camgo', sheet), t0 = Date.now();
  box.hidden = false; st.hidden = false; st.textContent = 'Starting the camera'; b.hidden = true;
  const tick = (n, other) => { if (!st.isConnected) return; const s = (Date.now() - t0) / 1000;
    st.textContent = other ? "That barcode isn't a boarding pass. Point at the large barcode on the pass." : s < 8 ? 'Looking for the barcode. Fit it inside the box, about a hand\'s width away.' : 'Still looking. Small barcodes are hard for the live view: tap Take a sharp photo, which uses the full iPhone camera and focuses better.'; };
  try { await Scan.live($('video', box), legs => { Native.buzz?.('light'); gotLegs(legs); }, tick); go.hidden = false; tick(0, false); }
  catch (e) { console.warn(e); Scan.stop(); if (!sheet.open || !box.isConnected) return; box.hidden = true; go.hidden = true;
    st.textContent = e?.name === 'NotAllowedError' ? 'The camera is blocked. On iPhone: Settings, then Apps, then Safari, then Camera, and choose Ask or Allow. Or take a photo with the button below.' : `The live camera didn't start (${esc(e?.name || e?.message || 'error')}). Use Take or choose a photo below instead.`; }
}
async function snapScan() {
  const st = $('#scanst', sheet); if (st) st.textContent = 'Reading the photo';
  try { const r = await within(30000, Scan.snap()); if (sheet.open) gotLegs(r); } catch (e) { if (sheet.open) scanSheet('That photo could not be read. Try again closer, or use a screenshot.'); }
}
function addLegs() {
  const add = []; let bad = '';
  legs.forEach((l, i) => {
    if (!$('#lk' + i).checked) return;
    const c = x => x.dataset.i || DB.byIATA.get(x.value.trim().toUpperCase())?.i, a = c($('#la' + i)), b = c($('#lb' + i)), date = $('#ld' + i).value;
    if (!a || !b || a === b) return bad = 'Pick two different airports'; if (!date) return bad = 'Add the date first';
    const same = a === l.a && b === l.b && date.slice(5) === l.date.slice(5);
    if (sameFlight({ a, b, date }) || add.some(x => x.a === a && x.b === b && x.date === date)) return bad = a + ' to ' + b + ' is already in your flights';
    add.push({ id: uid(), a, b, date, flight: l.flight, ...(l.pass && same ? { scan: true } : {}), visit: $('#lc' + i)?.checked });
  });
  if (bad) return tell(bad); if (!add.length) return tell('Tick at least one flight');
  commit(() => { for (const { visit, ...f } of add) { S.flights.push(f); if (visit) { const c = cityAt(DB.byIATA.get(f.b)); if (c) addPlace(c.cc, c, false, f.date); } } }, add.length === 1 ? add[0].a + ' to ' + add[0].b + ' added' : add.length + ' flights added');
  sheet.close(); fly = 'flights'; goTab('flights'); const e = DB.byIATA.get(add[0].b); globe.go(e.lng, e.lat);
}
function tell(m) { let w = $('#sfw'); if (!w) { w = document.createElement('p'); w.id = 'sfw'; w.className = 'warn'; w.setAttribute('role', 'alert'); w.style.color = '#ffcf7a'; $('#sf .go').before(w); } w.textContent = m; }

/* ---------- location ---------- */
let fine; const fineMap = () => fine ??= fetch('data/countries-50m.json').then(r => r.json()).then(t => topojson.feature(t, t.objects.countries).features);
async function locate(lat, lng) {
  const pt = { lat, lng }, fix = { Kosovo: 'XK', Somaliland: 'SO', 'N. Cyprus': 'CY' }; let cc;
  try { const f = (await fineMap()).find(f => d3.geoContains(f, [lng, lat])); cc = f && (fix[f.properties.name] || DB.countries.find(c => c.n3 === f.id)?.cc); } catch {}
  let best = null, score = 0, near = null, nd = 1e9;
  for (const c of DB.cities) {
    if (Math.abs(c.lat - lat) > 1.2) continue;
    const d = km(pt, c); if (d < nd) { nd = d; near = c; }
    if (d < 40 && (!cc || c.cc === cc)) { const s = c.p / (1 + d * d / 60); if (s > score) { score = s; best = c; } }
  }
  if (lat > 44.3 && lat < 46.1 && lng > 32.4 && lng < 36.7 && cc === 'RU') cc = 'UA';   // Crimea, following the UN General Assembly
  cc ??= nd < 80 ? near.cc : null;               // just off a simplified coastline
  if (!cc) return null;
  const city = best && best.cc === cc ? best : null; let reg = null;
  try { reg = (await shapes(cc)).find(f => d3.geoContains(f, [lng, lat]))?.properties.n; } catch {}
  return { cc, city, port: portAt(lat, lng), marks: marksNear(lat, lng), reg: reg || (city || (nd < 80 && near.cc === cc ? near : null))?.r || null, lat, lng };
}
const ask = () => Native.position();
const TESTS = [['Taj Mahal, India',27.1751,78.0421],['Colosseum, Rome',41.8902,12.4922],['Doha airport, Qatar',25.2731,51.6081],['Kochi, India',9.9312,76.2673],['Hanoi, Vietnam',21.0285,105.8542],['Reykjavík, Iceland',64.1466,-21.9426],['Cape Town, South Africa',-33.9249,18.4241],['Kathmandu, Nepal',27.7172,85.324],['Rio de Janeiro, Brazil',-22.9068,-43.1729]];
async function checkin() {
  open(head('Finding you', 'Your browser may ask to share your location.'));
  try {
    const p = await ask();
    if (p.coords.accuracy > 25000) return open(head('Too rough to verify', 'Your device only gave a location within ' + nf(p.coords.accuracy / 1000) + ' km. Turn on precise location and try again.') + '<button class="go" data-do="checkin">Try again</button>');
    const at = await locate(p.coords.latitude, p.coords.longitude); at?.port ? atAirport(at) : arrive(at);
  } catch (e) {
    if (framed) return open(head('Test a check-in', 'Location is blocked in this preview. It works once the app is on its own web address. Pick a place to try the flow.') + `<div class="tags">${TESTS.map((t, i) => `<button data-test="${i}">${t[0]}</button>`).join('')}</div>`);
    const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const steps = Native.on ? 'Open your phone settings, find Inkport, and set Location to While Using the App.'
      : iphone ? 'On your iPhone, open Settings, then Privacy & Security, then Location Services. Make sure it is on, then tap Safari Websites and choose While Using the App, with Precise Location on. Then come back and try again.'
      : 'Allow location for this site in your browser settings, then try again.';
    const why = e?.code === 1 ? ['Location is off', steps] : e?.code === 3 ? ['No fix yet', 'Your phone took too long to find you. Step outside or near a window and try again.'] : ["Couldn't find you", 'Your phone could not get a location. Check that Location Services is on, then try again.' + (iphone && !Native.on ? ' ' + steps : '')];
    open(head(why[0], why[1]) + '<button class="go" data-do="checkin">Try again</button>' + `<p class="dim sm">You can still add places by hand. (Location error ${e?.code ?? '?'}${e?.message ? ': ' + esc(e.message) : ''})</p>`);
  }
}
function arrive(at, test, port) {
  if (!at) return open(head('Nothing to stamp here', 'You seem to be at sea. Try again on land.'));
  const c = DB.byCC.get(at.cc), had = stampOf(at.cc), hadCity = at.city && T.cities.find(y => y.cc === at.cc && y.name === at.city.n), b4 = T.points, td = today(), n0 = T.visits.get(at.cc)?.n || 0;
  const near = at.marks || [], sights = near.filter(m => !T.marks.got.get(m.k)?.gps && !near.some(x => x.u === m.k)), logged = (S.visits || []).some(v => v.cc === at.cc && v.from <= td && (v.to || v.from) >= td);
  nearby = null; tab = 'home'; if (view) view = at.cc;
  globe.set({ sel: at.cc }); globe.go(at.lng, at.lat);
  if (had?.gps && logged && !sights.length && (!at.city || hadCity?.gps) && (!at.reg || T.regionMap.get(at.cc)?.get(at.reg)?.gps)) { render(); return open(head(esc(at.city?.n || c.name), 'You already have this one today, GPS verified.') + `<div class="ink">${stamp(had)}</div>`); }
  fresh = at.cc;
  commit(() => {
    addPlace(at.cc, at.city, true, td, at.reg); addVisit(at.cc, td, td, true); if (port) addPort(port.i, true, td);
    for (const m of sights) { const o = S.stamps.find(s => s.t === 'l' && s.k === m.k); if (o) { o.gps = true; o.date = td; } else S.stamps.push({ id: uid(), t: 'l', k: m.k, cc: m.cc, date: td, gps: true }); }
  }, 'Stamped ' + (at.city ? at.city.n : c.name) + (sights.length ? '. Landmark: ' + sights.map(m => short(m.n)).join(', ') : ''));
  const v = T.visits.get(at.cc);
  open(head(esc(at.city ? at.city.n + ', ' + c.name : c.name), `${test ? 'Test check-in. ' : ''}+${T.points - b4} points. ${esc(c.name)} is ${pc(T.progress(at.cc).pct)} explored`) + `<div class="ink fresh">${stamp(stampOf(at.cc))}</div>` +
    (sights.length ? `<p>${sights.length === 1 ? "You're at a landmark" : "You're at " + sights.length + ' landmarks'}: ${sights.map(m => `<button class="txt inl" data-mk="${m.k}">${esc(short(m.n))}</button>`).join(', ')}. Collected, GPS verified.</p>` : '') +
    (v && v.n > 1 && v.n > n0 && at.cc !== S.home ? `<p class="dim">Visit number ${v.n} to ${esc(c.name)}, ${dd(v.days)} here in all.</p>` : '') + `<button class="go" data-do="close">Done</button>`);
  fresh = null; FX.thud($('.ink', sheet));
}
async function quiet() {                         // offer a stamp on open, only when permission was already given
  try { if (!await Native.mayLocate()) return;
    const p = await ask(); if (p.coords.accuracy > 25000) return;
    const at = await locate(p.coords.latitude, p.coords.longitude); if (!at) return;
    const k = at.city ? T.cities.find(y => y.cc === at.cc && y.name === at.city.n) : stampOf(at.cc);
    if (!k?.gps && !(at.port && T.airports.some(a => a.i === at.port.i && a.gps))) { nearby = at; if (tab === 'home' && !$('#q')?.value) render(); globe.go(at.lng, at.lat); }
  } catch {}
}

/* ---------- search ---------- */
const starts = (hay, q) => hay.startsWith(q) ? 0 : hay.includes(' ' + q) ? 1 : 9;
function find(q, cc) {
  const cs = cc ? [] : DB.countries.map(c => [starts(c.f, q), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, c]) => `<button type="button" data-cc="${c.cc}"><span>${esc(c.name)}</span><small class="dim">${stampOf(c.cc) ? 'Stamped' : 'Country'}</small></button>`);
  const rs = DB.regs.filter(r => (!cc || r.cc === cc) && starts(r.f, q) < 9).slice(0, cc ? 5 : 3).map(r => `<button type="button" data-r="${esc(r.cc + '|' + r.n)}"><span>${esc(r.n)}</span><small class="dim">${cc ? 'Region' : 'Region in ' + esc(DB.byCC.get(r.cc).name)}</small></button>`);
  const ys = DB.cities.filter(c => (!cc || c.cc === cc) && starts(c.f, q) < 9).slice(0, cc ? 7 : 5).map(c => `<button type="button" data-city="${DB.cities.indexOf(c)}"><span>${esc(c.n)}</span><small class="dim">${esc(DB.byCC.get(c.cc)?.name)}</small></button>`);
  const ms = DB.marks.filter(m => (!cc || m.cc === cc) && (m.s === 'u' ? m.f.startsWith(q) : starts(m.f, q) < 9)).slice(0, 3).map(m => `<button type="button" data-mk="${m.k}"><span>${esc(short(m.n))}</span><small class="dim">${m.s === 'u' ? 'World Heritage' : 'Landmark'}</small></button>`);
  return [...cs, ...rs, ...ms, ...ys].join('') || '<p class="dim sm">No match. Try the nearest larger city.</p>';
}
const air = q => DB.airports.map(a => [a.i.toLowerCase() === q ? -1 : starts(a.f, q), a]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || b[1].L - a[1].L).slice(0, 6).map(([, a]) => `<button type="button" data-air="${a.i}"><span>${esc(a.c)}<br><small class="dim">${esc(a.n)}</small></span><b class="num" style="font-size:20px">${a.i}</b></button>`).join('') || '<p class="dim sm">No airport found.</p>';
document.addEventListener('input', e => {
  const t = e.target, q = fold(t.value.trim()), box = t.parentElement.querySelector('.hits');
  if (t.id === 'q' || t.id === 'cq') box.innerHTML = q ? find(q, t.dataset.cc) : '';
  if (t.id === 'hq') box.innerHTML = q ? homeHits(q) : '';
  if (t.id === 'vq') { delete t.closest('form').dataset.cc; box.innerHTML = q ? DB.countries.filter(c => starts(c.f, q) < 9).slice(0, 6).map(c => `<button type="button" data-vcc="${c.cc}"><span>${esc(c.name)}</span><small class="dim">${T.visits.get(c.cc) ? times(T.visits.get(c.cc).n).toLowerCase() + ' before' : stampOf(c.cc) ? 'Stamped' : 'Country'}</small></button>`).join('') || '<p class="dim sm">No country found.</p>' : ''; }
  if (t.id === 'lq') box.innerHTML = q ? DB.marks.map(m => [starts(m.f, q) + (m.s === 'u') * 3, m]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(([, m]) => `<button type="button" data-mk="${m.k}"><span>${esc(short(m.n))}<br><small class="dim">${esc(placeOf(m))}</small></span><small class="dim">${T.marks.got.has(m.k) ? 'Seen' : m.s === 'u' ? 'World Heritage' : m.s === 'w' ? 'Wonder' : 'Landmark'}</small></button>`).join('') || '<p class="dim sm">Nothing found.</p>' : '';
  if (t.id === 'cp') box.innerHTML = q ? DB.countries.filter(c => starts(c.f, q) < 9).slice(0, 8).map(c => `<button data-view="${c.cc}"><span>${esc(c.name)}</span><small class="dim">${pc(T.progress(c.cc).pct)}</small></button>`).join('') || '<p class="dim sm">No country found.</p>' : '';
  if (t.id === 'fa' || t.id === 'fb' || t.id === 'ap' || 'airIn' in t.dataset) { delete t.dataset.i; box.innerHTML = q ? air(q) : ''; }
});
// the full camera can't open while the live view holds it
document.addEventListener('click', e => { if (e.target.closest?.('#snapl')) Scan.stop(); }, true);
document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) return restore(e.target.files[0]); if (e.target.id === 'mp' && e.target.files[0]) return addPhoto(e.target.dataset.k, e.target.files[0]); if (e.target.id === 'pSound' || e.target.id === 'pBuzz') return FX.set(e.target.id === 'pSound' ? 'sound' : 'buzz', e.target.checked); if (e.target.id === 'pname') { const v = e.target.value.trim().slice(0, 40); if (v) S.name = v; else delete S.name; save(); refresh(); return profileSheet(); } if ((e.target.id === 'tf' || e.target.id === 'tf2') && e.target.files[0]) return readFile(e.target.files[0]); if (e.target.id === 'cd') { const cc = e.target.dataset.cc, v = e.target.value; commit(() => stampOf(cc).date = v, 'Date saved'); countrySheet(cc); } });

/* ---------- backup ---------- */
async function backup() {
  const blob = new Blob([JSON.stringify({ app: 'inkport', v: 1, saved: new Date().toISOString(), data: S, photos: await Photos.dump() })], { type: 'application/json' });
  const name = `inkport-backup-${today()}.json`, file = new File([blob], name, { type: 'application/json' });
  // phones offer the share sheet (Save to Files, AirDrop, mail); elsewhere the file downloads
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Inkport backup' }); return toast('Backup ready'); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('Backup saved');
}
async function restore(file) {
  try {
    const b = JSON.parse(await file.text()), next = b?.app === 'inkport' && migrate(b.data);
    if (!next) return toast('That file is not an Inkport backup');
    if (!S.sample && !confirm(`Replace what's on this phone with the backup from ${nice((b.saved || '').slice(0, 10))}?`)) return;
    await Photos.restore(b.photos); S = next; save(); sheet.close(); refresh(); toast(`Restored ${S.stamps.filter(x => x.t === 'c').length} countries and ${Object.keys(b.photos || {}).length} photos`);
  } catch (e) { console.error(e); toast('That backup could not be read'); }
}

/* ---------- clicks ---------- */
document.addEventListener('click', async e => {
  if (e.target === sheet) return sheet.close();
  if (!e.target.closest('.find')) document.querySelectorAll('.hits').forEach(h => h.innerHTML = '');
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'me') return profileSheet();
  if (b.id === 'set') return settingsSheet();
  if (d.pp) { pp = d.pp; render(); panel.scrollTop = 0; return; }
  if (d.mkset) { mk = d.mkset; return render(); }
  if (d.mk) return markSheet(d.mk);
  if (d.mkadd) { const y = panel.scrollTop, r = await addMark(d.mkadd, false, ''); panel.scrollTop = y; return r; }
  if (d.mklist) return countryMarks(d.mklist);
  if (d.rmp) { await Photos.remove(d.rmp); commit(() => { if (S.photos) delete S.photos[d.rmp]; }, 'Photo removed'); return markSheet(d.rmp); }
  if (d.rmk) { const st = S.stamps.find(x => x.id === d.rmk); commit(() => S.stamps = S.stamps.filter(x => x !== st), short(DB.byMark.get(st.k).n) + ' removed'); return markSheet(st.k); }
  if ('visit' in d) return visitSheet(d.visit || null);
  if (d.vcc) { const f = b.closest('form'), c = DB.byCC.get(d.vcc); f.dataset.cc = c.cc; $('#vq', f).value = c.name; $('.hits', f).innerHTML = ''; return; }
  if (d.rmv) { const v = S.visits.find(x => x.id === d.rmv), inSheet = !!b.closest('dialog'); commit(() => S.visits = S.visits.filter(x => x !== v), 'Visit removed'); return inSheet ? countrySheet(v.cc) : null; }
  if (d.sug) { const [cc, a, z] = d.sug.split('|'); return commit(() => { addPlace(cc, null, false, a); addVisit(cc, a, z, false); }, 'Visit to ' + DB.byCC.get(cc).name + ' added'); }
  if ('home' in d) {
    const cc = d.home || null, inSet = sheet.open && !!$('#hq', sheet), inCountry = sheet.open && !inSet;
    commit(() => { S.home = cc; if (cc) addPlace(cc, null, false, ''); }, cc ? DB.byCC.get(cc).name + ' is your home country' : 'Home country cleared');
    if (cc && !inSet && !inCountry) globe.go(DB.byCC.get(cc).lng, DB.byCC.get(cc).lat);
    return inSet ? settingsSheet() : inCountry ? countrySheet(cc) : null;
  }
  if (d.tab) return goTab(d.tab);
  if (d.region) { region = d.region; return render(); }
  if (d.mode) { const l = [...T.countries].sort(by)[0]?.cc; view = d.mode === 'world' ? null : view || l || DB.byCC.get((navigator.language.split('-')[1] || '').toUpperCase())?.cc || 'IN'; render(); panel.scrollTop = 0; return; }
  if (d.view) return showCountry(d.view);
  if (d.z) return cmap.zoom(+d.z);
  if (d.show) { show = d.show; return render(); }
  if (d.r) { const i = d.r.indexOf('|'); return regionSheet(d.r.slice(0, i), d.r.slice(i + 1)); }
  if (d.mark) { const i = d.mark.indexOf('|'), cc = d.mark.slice(0, i), n = d.mark.slice(i + 1), y = panel.scrollTop; commit(() => addPlace(cc, null, false, '', n), () => `${n} added. ${DB.byCC.get(cc).name} is ${pc(T.progress(cc).pct)} explored`); panel.scrollTop = y; if (sheet.open) regionSheet(cc, n); return; }
  if (d.rmr) { const i = d.rmr.indexOf('|'), cc = d.rmr.slice(0, i), n = d.rmr.slice(i + 1), ids = new Set(inRegion(cc, n).map(y => y.id)); commit(() => S.stamps = S.stamps.filter(s => !ids.has(s.id) && !(s.t === 'r' && s.cc === cc && s.name === n)), n + ' removed'); return sheet.close(); }
  if (d.by) { ranksBy = d.by; return render(); }
  if (d.badge) return badgeSheet(+d.badge);
  if (d.cc) return countrySheet(d.cc);
  if (d.add) { const nw = !stampOf(d.add); if (nw) fresh = d.add; commit(() => addPlace(d.add, null, false, ''), DB.byCC.get(d.add).name + ' added'); return countrySheet(d.add); }
  if (d.city) { const c = DB.cities[d.city]; if (T.cities.some(y => y.cc === c.cc && y.name === c.n)) toast(c.n + ' is already on your map'); else commit(() => addPlace(c.cc, c, false, ''), c.n + ' added'); return countrySheet(c.cc); }
  if (d.rm) { const y = S.stamps.find(s => s.id === d.rm); commit(() => S.stamps = S.stamps.filter(s => s !== y), y.name + ' removed'); return countrySheet(y.cc); }
  if (d.rmc) { commit(() => S.stamps = S.stamps.filter(s => s.cc !== d.rmc || s.t === 'a'), DB.byCC.get(d.rmc).name + ' removed'); return sheet.close(); }
  if (d.del) return commit(() => S.flights = S.flights.filter(f => f.id !== d.del), 'Flight removed');
  if (d.air && b.closest('.find').querySelector('#ap')) { if (T.airports.some(a => a.i === d.air)) return portSheet(d.air); return commit(() => addPort(d.air, false, ''), d.air + ' added as an airport'); }
  if (d.air) { const f = b.closest('.find'), i = $('input', f), a = DB.byIATA.get(d.air); e.preventDefault(); i.value = a.c + ' ' + a.i; i.dataset.i = a.i; $('.hits', f).innerHTML = ''; return; }
  if (d.test) { const [, la, ln] = TESTS[d.test]; const at = await locate(la, ln); return at.port ? atAirport(at, true) : arrive(at, true); }
  if (d.do === 'backup') return backup();
  if (d.do === 'checkin') return checkin();
  if (d.do === 'scan') return scanSheet();
  if (d.do === 'cam') return liveScan(b);
  if (d.do === 'snap') return snapScan();
  if (d.do === 'paste') return gotLegs({ legs: Scan.text($('#tt').value, c => DB.byIATA.has(c)), typed: true });
  if (d.do === 'nearby') return nearby.port ? atAirport(nearby) : arrive(nearby);
  if (d.do === 'visiting') { const h = here; return arrive(h.at, h.test, h.at.port); }
  if (d.do === 'passing') { const p = here.at.port; nearby = null; commit(() => addPort(p.i, true, today()), p.i + ' checked in. Airport only'); tab = 'flights'; fly = 'airports'; render(); panel.scrollTop = 0; globe.go(p.lng, p.lat); return sheet.close(); }
  if (d.fly) { fly = d.fly; render(); panel.scrollTop = 0; return; }
  if (d.do === 'settings') return settingsSheet();
  if (d.go) { sheet.close(); return goTab(d.go); }
  if (d.port) return portSheet(d.port);
  if (d.rma) { commit(() => S.stamps = S.stamps.filter(s => s.id !== d.rma), 'Airport removed'); return sheet.close(); }
  if (d.do === 'close') return sheet.close();
  if (d.do === 'clear') return commit(() => S = { v: 1, sample: false, stamps: [], flights: [], ...(S.name ? { name: S.name } : {}) }, 'Clean passport. Sample trips cleared');
});
sheet.addEventListener('close', () => { Scan.stop(); globe.set({ sel: null }); cmap.select(null); });
document.addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id === 'sf') return addLegs();
  if (e.target.id === 'vf') {
    const f = e.target, cc = f.dataset.cc, a = $('#va').value, z = $('#vb').value || a, say = m => { let w = $('.warn', f); if (!w) { w = document.createElement('p'); w.className = 'warn'; w.setAttribute('role', 'alert'); $('.go', f).before(w); } w.textContent = m; };
    if (!cc) return say('Pick a country first'); if (!a) return say('Add the day you arrived'); if (z < a) return say('The day you left is before the day you arrived'); if (a > today()) return say("That's in the future. Add it once you've been");
    if (!stampOf(cc)) fresh = cc;
    commit(() => { addPlace(cc, null, false, a); addVisit(cc, a, z, false); }, 'Visit to ' + DB.byCC.get(cc).name + ' added');
    return countrySheet(cc);
  }
  const code = i => i.dataset.i || DB.byIATA.get(i.value.trim().toUpperCase())?.i, a = code($('#fa')), b = code($('#fb')), date = $('#fd').value;
  if (!a || !b) return toast('Pick both airports from the list'); if (a === b) return toast('Those are the same airport');
  if (sameFlight({ a, b, date })) return toast('That flight is already logged');
  const no = $('#fn').value.trim().toUpperCase().replace(/^([A-Z0-9]{2})\s*(\d)/, '$1 $2');
  commit(() => S.flights.push({ id: uid(), a, b, date, ...(no ? { flight: no } : {}) }), a + ' to ' + b + ' logged');
  const m = d3.geoInterpolate([DB.byIATA.get(a).lng, DB.byIATA.get(a).lat], [DB.byIATA.get(b).lng, DB.byIATA.get(b).lat])(.5); globe.go(m[0], m[1]);
});

/* ---------- start ---------- */
async function start(prev = {}) {
  try {
    const get = f => fetch('data/' + f).then(r => { if (!r.ok) throw r.status; return r.json(); });
    const [topo, countries, cities, airports, regions, marks] = await Promise.all(['countries-110m.json', 'countries.json', 'cities.json', 'airports.json', 'regions.json', 'landmarks.json'].map(get));
    marks.forEach(m => m.f = fold(m.n)); Object.assign(DB, { marks, byMark: new Map(marks.map(m => [m.k, m])), heritage: marks.filter(m => m.s === 'u').length });
    countries.forEach(c => c.f = fold(c.name)); cities.forEach(c => c.f = fold(c.n)); airports.forEach(a => a.f = fold(a.c + ' ' + a.n));
    Object.assign(DB, { countries, cities, airports, byCC: new Map(countries.map(c => [c.cc, c])), byIATA: new Map(airports.map(a => [a.i, a])) });
    DB.regions = new Map(regions.map(r => [r.cc, r])); DB.cityRegion = new Map(cities.filter(c => c.r).map(c => [[c.cc, c.n, c.lat].join('|'), c.r]));
    DB.regs = regions.filter(x => x.r.length > 1).flatMap(x => x.r.map(n => ({ cc: x.cc, n, f: fold(n) }))); DB.total = countries.reduce((a, c) => a + (DB.regions.get(c.cc)?.r.length || 1), 0);
    if (TABS.some(t => t[0] === prev.tab)) tab = prev.tab; if (DB.byCC.has(prev.view)) view = prev.view; if (prev.fly) fly = prev.fly; if (prev.pp) pp = prev.pp; if (prev.mk) mk = prev.mk;
    cmap = makeCountryMap($('#cmap'), n => regionSheet(view, n));
    S = await load(); globe = makeGlobe($('#globe'), { topo, countries, onPick: countrySheet }); refresh(); quiet();
    // Points follow the photos actually on this device, so a lost or cleared photo stops counting.
    Photos.load().then(() => { photosReady = true; S.photos ??= {}; let ch = false;
      for (const k of Object.keys(S.photos)) if (!Photos.has(k)) { delete S.photos[k]; ch = true; }
      for (const k of DB.marks.map(m => m.k)) if (Photos.has(k) && !S.photos[k]) { const i = Photos.info(k) || {}, m = DB.byMark.get(k); S.photos[k] = { date: i.date || '', here: i.lat != null && km(i, m) <= m.r + 2 }; ch = true; }
      if (ch) save(); if (ch || Photos.size) { if (!sheet.open) refresh(); else T = tally(S, DB, today()); } });
    if (prev.f && $('#fa')) ['fa', 'fb', 'fd'].forEach((id, i) => $('#' + id).value = prev.f[i]);
  } catch (e) { console.error(e); panel.innerHTML = '<p>The map data did not load. Check your connection and reload the page.</p>'; }
}
window.claude?.hot?.snapshot?.(() => ({ tab, view, fly, pp, mk, f: $('#fa') ? ['fa', 'fb', 'fd'].map(i => $('#' + i).value) : null }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});

// Android back button: close what is open, step back a view, then leave the app.
Native.onBack(() => {
  if (sheet.open) { sheet.close(); return true; }
  if (tab === 'flights' && fly !== 'flights') { fly = 'flights'; render(); return true; }
  if (tab === 'passport' && pp !== 'stamps') { pp = 'stamps'; render(); return true; }
  if (tab === 'home' && view) { view = null; render(); return true; }
  if (tab !== 'home') { goTab('home'); return true; }
  return false;
});
Native.onResume(() => { if (S && !sheet.open) quiet(); });

if (!Native.on && !framed && 'serviceWorker' in navigator) {        // installable and offline on its own address
  document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">');
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear saved trips when space is low
}
}
