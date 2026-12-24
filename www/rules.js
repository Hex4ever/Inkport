// Scoring, levels and badges. Pure functions: move these to the server unchanged when the leaderboard goes live.
const POINTS = { country: { gps: 100, hand: 25 }, region: { gps: 40, hand: 10 }, city: { gps: 20, hand: 5 }, flight: { gps: 20, scan: 12, hand: 5 }, airport: { gps: 10, hand: 5 }, landmark: { gps: 30, hand: 10 }, photo: { here: 20, any: 10 }, per500km: 1 };
const LEVELS = [[0,'Day tripper'],[150,'Weekender'],[400,'Backpacker'],[800,'Wayfarer'],[1500,'Navigator'],[2800,'Pathfinder'],[5000,'Globetrotter'],[9000,'Cartographer']];
const REGIONS = ['Asia','Europe','Africa','North America','South America','Oceania'];
const EARTH = 40075, MOON = 384400;

const toRad = d => d * Math.PI / 180;
function km(a, b) {
  const s = Math.sin(toRad(b.lat - a.lat) / 2), t = Math.sin(toRad(b.lng - a.lng) / 2);
  return 12742 * Math.asin(Math.sqrt(s * s + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * t * t));
}
const dayNo = d => { const [y, m, n] = d.split('-').map(Number); return Date.UTC(y, m - 1, n) / 864e5; };

// Every visit to a country: { cc, from, to }. Overlapping visits are counted once, and a visit with no end date counts as one day.
function visitLog(visits) {
  const m = new Map();
  for (const v of visits) { if (!v.from) continue; (m.get(v.cc) || m.set(v.cc, []).get(v.cc)).push(v); }
  for (const [cc, l] of m) {
    l.sort((a, b) => a.from.localeCompare(b.from));
    let days = 0, end = -1e9;
    for (const v of l) { const a = dayNo(v.from), b = Math.max(a, dayNo(v.to || v.from)); if (b > end) { days += b - Math.max(a, end + 1) + 1; end = b; } }
    m.set(cc, { cc, n: l.length, days, first: l[0].from, last: l.reduce((x, v) => (v.to || v.from) > x ? v.to || v.from : x, '') });
  }
  return m;
}
const span = v => dayNo(v.to || v.from) - dayNo(v.from) + 1;

// Landmarks: a stamp { t: 'l', k } collects that landmark. An icon such as the Taj Mahal also collects the World Heritage site it belongs to.
function landmarkLog(stamps, DB) {
  const got = new Map(), heritage = new Set();
  for (const s of stamps) if (s.t === 'l' && DB.byMark?.has(s.k)) {
    const m = DB.byMark.get(s.k), r = got.get(s.k);
    if (!r || (s.gps && !r.gps)) got.set(s.k, { ...m, gps: !!s.gps, date: s.date, id: s.id });
    if (m.s === 'u') heritage.add(m.k); if (m.u) heritage.add(m.u);
  }
  return { got, heritage, wonders: [...got.values()].filter(m => m.s === 'w').length };
}

// A flight counts as verified when there is a GPS check-in in the destination country within 3 days.
const flightOk = (f, to, stamps) => !!f.date && stamps.some(s => s.gps && s.date && s.cc === to.cc && Math.abs(dayNo(s.date) - dayNo(f.date)) <= 3);

// A region counts as visited when it was marked directly or when one of its cities was.
function visitedRegions(stamps, DB) {
  const m = new Map();
  for (const s of stamps) {
    const name = s.t === 'r' ? s.name : s.t === 'y' ? DB.cityRegion.get([s.cc, s.name, s.lat].join('|')) : null;
    if (!name) continue;
    if (!m.has(s.cc)) m.set(s.cc, new Map());
    const r = m.get(s.cc).get(name) || { gps: false, cities: [] };
    r.gps ||= !!s.gps; if (s.t === 'y') r.cities.push(s.name);
    m.get(s.cc).set(name, r);
  }
  return m;
}
const TIERS = [[10,'Visitor'],[25,'Explorer'],[50,'Insider'],[75,'Local'],[100,'Completed']];
const tierOf = pct => TIERS.filter(t => pct >= t[0]).pop()?.[1] || '';

// Airports come from flown flights and airport check-ins. They never count as visiting the city or country.
// A layover: you land and take off again within a day, and the next flight does not go straight back.
function airportLog(flown, stamps, DB) {
  const m = new Map(), get = i => m.get(i) || m.set(i, { ...DB.byIATA.get(i), times: 0, layovers: 0, gps: false, last: '' }).get(i);
  const touch = (r, date) => { if ((date || '') > r.last) r.last = date; }, used = new Set();
  for (const f of flown) { const r = get(f.b); r.times++; touch(r, f.date); }
  for (const f of flown) {
    const r = get(f.a); touch(r, f.date);
    const inbound = f.date && flown.find(x => x.b === f.a && x.a !== f.b && x.date && x !== f && !used.has(x.id) && dayNo(f.date) - dayNo(x.date) >= 0 && dayNo(f.date) - dayNo(x.date) <= 1);
    if (inbound) { used.add(inbound.id); r.layovers++; } else r.times++;
  }
  for (const s of stamps) if (s.t === 'a' && DB.byIATA.has(s.code)) { const r = get(s.code); if (!r.times) r.times = 1; r.gps ||= !!s.gps; r.own = s.id; touch(r, s.date); }
  return [...m.values()].sort((a, b) => b.last.localeCompare(a.last) || a.c.localeCompare(b.c));
}

function tally(state, DB, today) {
  const countries = state.stamps.filter(s => s.t === 'c'), cities = state.stamps.filter(s => s.t === 'y'), home = state.home || null;
  const info = countries.map(s => DB.byCC.get(s.cc)).filter(Boolean), abroad = info.filter(c => c.cc !== home);   // home is explored, never counted as travel
  let gps = 0, hand = 0, dist = 0, longest = 0;
  for (const s of countries) if (s.cc !== home) s.gps ? gps += POINTS.country.gps : hand += POINTS.country.hand;
  const visits = visitLog(state.visits || []), marks = landmarkLog(state.stamps, DB);
  for (const m of marks.got.values()) m.gps ? gps += POINTS.landmark.gps : hand += POINTS.landmark.hand;
  // A photo earns points once per collected landmark, more when the photo itself says it was taken there.
  const photos = Object.entries(state.photos || {}).filter(([k]) => marks.got.has(k)).map(([k, p]) => ({ k, ...p, m: marks.got.get(k) }));
  for (const p of photos) p.here ? gps += POINTS.photo.here : hand += POINTS.photo.any;
  let daysAway = 0, mostVisits = null, mostDays = null;
  for (const v of visits.values()) if (v.cc !== home) { daysAway += v.days; if (!mostVisits || v.n > mostVisits.n) mostVisits = v; if (!mostDays || v.days > mostDays.days) mostDays = v; }
  for (const s of cities) s.gps ? gps += POINTS.city.gps : hand += POINTS.city.hand;
  const regions = visitedRegions(state.stamps, DB);
  for (const m of regions.values()) for (const r of m.values()) r.gps ? gps += POINTS.region.gps : hand += POINTS.region.hand;
  // Completion of one country. Places with a single region are complete once stamped.
  const progress = cc => {
    const total = DB.regions.get(cc)?.r.length || 1, n = total === 1 ? +countries.some(s => s.cc === cc) : regions.get(cc)?.size || 0;
    return { n, total, pct: n / total * 100 };
  };
  const regionCount = info.reduce((a, c) => a + progress(c.cc).n, 0);
  const best = Math.floor(Math.max(0, ...info.map(c => progress(c.cc)).filter(p => p.total >= 5).map(p => p.pct)));
  const upcoming = [], flights = state.flights.map(f => {
    const a = DB.byIATA.get(f.a), b = DB.byIATA.get(f.b);
    if (!a || !b) return null;
    if (f.date && f.date > today) { upcoming.push({ ...f, A: a, B: b, d: km(a, b), p: 0, soon: true }); return null; }   // counts once flown
    const d = km(a, b), ok = flightOk(f, b, state.stamps);
    dist += d; longest = Math.max(longest, d);
    const p = POINTS.flight[ok ? 'gps' : f.scan ? 'scan' : 'hand'] + Math.floor(d / 500) * POINTS.per500km;
    ok ? gps += p : hand += p;
    return { ...f, A: a, B: b, d, ok, p };
  }).filter(Boolean).sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  const airports = airportLog(flights, state.stamps, DB), stamped = new Set(countries.map(s => s.cc)), passed = new Map();
  for (const a of airports) { a.gps ? gps += POINTS.airport.gps : hand += POINTS.airport.hand; if (!stamped.has(a.cc)) passed.set(a.cc, [...(passed.get(a.cc) || []), a]); }
  const points = gps + hand;
  let level = 0; while (LEVELS[level + 1] && points >= LEVELS[level + 1][0]) level++;
  return { countries, cities, info, abroad, home, visits, daysAway, mostVisits, mostDays, marks, photos, photosHere: photos.filter(p => p.here).length, photoWonders: photos.filter(p => p.m.s === 'w').length, photoHeritage: photos.filter(p => p.m.s === 'u').length, flights, upcoming, airports, passed, layovers: airports.reduce((n, a) => n + a.layovers, 0), gps, hand, points, regionMap: regions, progress, regionCount, best, dist, longest, level,
    un: abroad.filter(c => c.un).length,
    regions: new Set(info.map(c => c.reg).filter(r => REGIONS.includes(r))).size,
    checkins: state.stamps.filter(s => s.gps && (s.t === 'c' || s.t === 'y')).length,
    islands: abroad.filter(c => c.isl && c.un).length, landlocked: abroad.filter(c => c.ll).length,
    halves: (info.some(c => c.lat > 0) ? 1 : 0) + (info.some(c => c.lat < 0) ? 1 : 0),
    nordic: info.filter(c => ['DK','FI','IS','NO','SE'].includes(c.cc)).length,
    asean: info.filter(c => ['BN','KH','ID','LA','MY','MM','PH','SG','TH','VN','TL'].includes(c.cc)).length,
    repeat: Math.max(0, ...[...visits.values()].filter(v => v.cc !== home).map(v => v.n)),
    longStay: Math.max(0, ...[...visits.values()].filter(v => v.cc !== home).map(v => v.days)) };
}

// [name, how to earn it, icon, colour, goal, progress]
const BADGES = [
  ['First ink','Stamp your first country','stamp','#a8485a',1,t=>t.un],
  ['High five','Visit 5 countries','globe','#2f7396',5,t=>t.un],
  ['Double digits','Visit 10 countries','globe','#5b4a94',10,t=>t.un],
  ['Quarter century','Visit 25 countries','globe','#b0622e',25,t=>t.un],
  ['Half the way','Visit 50 countries','globe','#2d7a6b',50,t=>t.un],
  ['Century','Visit 100 countries','star','#8c2f44',100,t=>t.un],
  ['Truly there','Check in with GPS','pin','#2f7396',1,t=>t.checkins],
  ['No doubt','Make 25 GPS check-ins','pin','#5b4a94',25,t=>t.checkins],
  ['City lights','Visit 10 cities','city','#b0622e',10,t=>t.cities.length],
  ['Metropolitan','Visit 50 cities','city','#8c2f44',50,t=>t.cities.length],
  ['Off the trail','Visit 25 states or regions','peak','#2f7396',25,t=>t.regionCount],
  ['Hundred corners','Visit 100 states or regions','peak','#5b4a94',100,t=>t.regionCount],
  ['Explorer','See 25% of one country','compass','#b0622e',25,t=>t.best,'%'],
  ['Insider','See 50% of one country','compass','#2f7396',50,t=>t.best,'%'],
  ['Whole country','See every region of one country with at least 5','star','#2d7a6b',100,t=>t.best,'%'],
  ['Three corners','Reach 3 continents','compass','#2d7a6b',3,t=>t.regions],
  ['All six','Reach all 6 inhabited continents','compass','#a8485a',6,t=>t.regions],
  ['Wheels up','Log your first flight','plane','#2f7396',1,t=>t.flights.length],
  ['Frequent flyer','Log 25 flights','plane','#5b4a94',25,t=>t.flights.length],
  ['Gate crasher','Pass through 10 airports','plane','#a8485a',10,t=>t.airports.length],
  ['Terminal regular','Pass through 50 airports','plane','#2d7a6b',50,t=>t.airports.length],
  ['Layover pro','Make 10 layovers','moon','#2f7396',10,t=>t.layovers],
  ['Long haul','Take a single flight over 10,000 km','plane','#b0622e',10000,t=>Math.round(t.longest),'km'],
  ['Round the world','Fly the length of the equator','globe','#2d7a6b',EARTH,t=>Math.round(t.dist),'km'],
  ['Moonshot','Fly as far as the Moon','moon','#5b4a94',MOON,t=>Math.round(t.dist),'km'],
  ['Both halves','Visit both hemispheres','compass','#8c2f44',2,t=>t.halves],
  ['Castaway','Visit 3 island nations','island','#2f7396',3,t=>t.islands],
  ['No coast','Visit 5 landlocked countries','peak','#b0622e',5,t=>t.landlocked],
  ['Northern lights','Visit all 5 Nordic countries','star','#2d7a6b',5,t=>t.nordic],
  ['Monsoon run','Visit 5 countries in Southeast Asia','island','#a8485a',5,t=>t.asean],
  ['Old friend','Visit the same country abroad 3 times','stamp','#2d7a6b',3,t=>t.repeat],
  ['Second home','Spend 30 days in one country abroad','moon','#b0622e',30,t=>t.longStay,'days'],
  ['Long way from home','Spend 100 days abroad','globe','#5b4a94',100,t=>t.daysAway,'days'],
  ['Wonder seeker','See one of the New 7 Wonders','arch','#b0622e',1,t=>t.marks.wonders],
  ['Seven wonders','See all of the New 7 Wonders','arch','#a8485a',7,t=>t.marks.wonders],
  ['Sightseer','Collect 10 landmarks','arch','#2f7396',10,t=>t.marks.got.size],
  ['Heritage hunter','See 10 World Heritage sites','arch','#2d7a6b',10,t=>t.marks.heritage.size],
  ['Heritage keeper','See 50 World Heritage sites','arch','#8c2f44',50,t=>t.marks.heritage.size],
  ['Snapshot','Add your first landmark photo','camera','#2f7396',1,t=>t.photos.length],
  ['Shutterbug','Add photos to 10 landmarks','camera','#5b4a94',10,t=>t.photos.length],
  ['Photo album','Add photos to 25 landmarks','camera','#b0622e',25,t=>t.photos.length],
  ['Proof of presence','Add 5 photos taken right at the landmark','pin','#2d7a6b',5,t=>t.photosHere],
  ['Wonder wall','Add photos of 3 of the New 7 Wonders','camera','#a8485a',3,t=>t.photoWonders],
  ['Heritage lens','Add photos of 10 World Heritage sites','camera','#8c2f44',10,t=>t.photoHeritage]
].map(([name, how, icon, color, goal, get, unit]) => ({ name, how, icon, color, goal, get, unit: unit || '' }));
