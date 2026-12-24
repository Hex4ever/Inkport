// Canvas globe: d3-geo orthographic projection, raised flight arcs, drag, pinch and wheel zoom, tap to pick.
function makeGlobe(cv, { topo, countries, onPick }) {
  const g = cv.getContext('2d'), proj = d3.geoOrthographic().clipAngle(90).precision(.5), path = d3.geoPath(proj, g);
  const land = topojson.feature(topo, topo.objects.countries).features, mesh = topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const grat = d3.geoGraticule10(), byN3 = new Map(countries.map(c => [c.n3, c]));
  const nameFix = { Kosovo: 'XK', Somaliland: 'SO', 'N. Cyprus': 'CY' };
  for (const f of land) f.cc = nameFix[f.properties.name] || byN3.get(f.id)?.cc;
  const drawn = new Set(land.map(f => f.cc)), tiny = countries.filter(c => !drawn.has(c.cc));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0, H = 0, R = 0, zoom = 1, rot = [-78, -18], seen = new Map(), dots = [], arcs = [], thru = new Set(), ports = [], marks = [], home = null, sel = null, dirty = true, idle = !still, fly = null, t0 = 0;

  function size() {
    const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); dirty = true;
  }
  const front = (lng, lat) => d3.geoDistance([lng, lat], [-rot[0], -rot[1]]) < 1.55;

  function lift(a, b) {                       // raised great-circle arc, hidden behind the globe
    const mid = d3.geoInterpolate([a.lng, a.lat], [b.lng, b.lat]), d = d3.geoDistance([a.lng, a.lat], [b.lng, b.lat]), pts = [];
    const n = Math.max(12, Math.ceil(d * 30)), turn = d3.geoRotation([rot[0], rot[1], 0]);
    for (let i = 0; i <= n; i++) {
      const [x, y] = turn(mid(i / n)).map(toRad), h = 1 + Math.sin(Math.PI * i / n) * Math.min(.3, d * .16);
      const px = Math.cos(y) * Math.sin(x) * h, py = Math.sin(y) * h, pz = Math.cos(y) * Math.cos(x);
      pts.push([W / 2 + px * R, H / 2 - py * R, pz > 0 || Math.hypot(px, py) > 1]);
    }
    return pts;
  }
  // Top view of an airliner, nose to the right, drawn at 60%, about 11px long.
  const jet = new Path2D('M9 0C9-1 7.500-1.300 6-1.300H2L-2.500-8H-4.500L-2-1.300H-5.500L-7.500-3.800H-9L-7.800 0-9 3.800H-7.500L-5.500 1.300H-2L-4.500 8H-2.500L2 1.300H6C7.500 1.300 9 1 9 0Z');
  function plane(x, y, angle) {
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(.6, .6); g.lineJoin = 'round';
    g.strokeStyle = '#000'; g.lineWidth = 3; g.stroke(jet); g.fillStyle = '#fff'; g.fill(jet); g.restore();
  }
  // Five-point star for landmarks you have collected.
  function star(x, y, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.closePath(); g.fill(); g.stroke();
  }
  function draw(now) {
    R = Math.min(W, H) * .44 * zoom;
    proj.translate([W / 2, H / 2]).scale(R).rotate([rot[0], rot[1], 0]);
    g.clearRect(0, 0, W, H);
    let k = g.createRadialGradient(W / 2, H / 2, R * .97, W / 2, H / 2, R * 1.17);
    k.addColorStop(0, '#2f9bffb3'); k.addColorStop(1, '#2f9bff00');
    g.fillStyle = k; g.fillRect(0, 0, W, H);
    k = g.createRadialGradient(W / 2 - R * .4, H / 2 - R * .45, R * .1, W / 2, H / 2, R);
    k.addColorStop(0, '#0f1b29'); k.addColorStop(1, '#030507');
    g.fillStyle = k; g.beginPath(); path({ type: 'Sphere' }); g.fill();
    g.strokeStyle = '#8fc8ff14'; g.lineWidth = 1; g.beginPath(); path(grat); g.stroke();
    const lay = (test, c) => { g.fillStyle = c; g.beginPath(); for (const f of land) if (test(f)) path(f); g.fill(); };
    lay(f => !seen.has(f.cc) && f.cc !== home, '#5e5e63');
    lay(f => !seen.has(f.cc) && thru.has(f.cc) && f.cc !== home, '#2c659b');
    lay(f => seen.get(f.cc) === false && f.cc !== home, '#1f9460');
    lay(f => seen.get(f.cc) === true && f.cc !== home, '#3ddc84');
    lay(f => f.cc === home, '#e9b949');
    g.strokeStyle = '#050505'; g.lineWidth = .7; g.beginPath(); path(mesh); g.stroke();
    if (sel) { g.strokeStyle = '#7fcbff'; g.lineWidth = 2; g.beginPath(); for (const f of land) if (f.cc === sel) path(f); g.stroke(); }
    for (const c of tiny) if (front(c.lng, c.lat)) {
      const [x, y] = proj([c.lng, c.lat]), s = seen.get(c.cc);
      g.fillStyle = c.cc === home ? '#e9b949' : s === undefined ? thru.has(c.cc) ? '#4a90d0' : '#85858b' : s ? '#3ddc84' : '#1f9460';
      g.beginPath(); g.arc(x, y, s === undefined && !thru.has(c.cc) && c.cc !== home ? 1.6 : 4, 0, 7); g.fill();
      if (sel === c.cc) { g.strokeStyle = '#7fcbff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8, 0, 7); g.stroke(); }
    }
    k = g.createRadialGradient(W / 2 - R * .45, H / 2 - R * .5, R * .5, W / 2 - R * .1, H / 2 - R * .1, R * 1.25);
    k.addColorStop(0, '#00000000'); k.addColorStop(1, '#000000a6');
    g.fillStyle = k; g.beginPath(); g.arc(W / 2, H / 2, R, 0, 7); g.fill();
    g.fillStyle = '#0b3d27'; g.strokeStyle = '#fff'; g.lineWidth = 1.2;
    for (const c of dots) if (front(c.lng, c.lat)) { const [x, y] = proj([c.lng, c.lat]); g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#5cbcff'; g.strokeStyle = '#000'; g.lineWidth = 1;
    for (const a of ports) if (front(a.lng, a.lat)) { const [x, y] = proj([a.lng, a.lat]); g.beginPath(); g.rect(x - 3, y - 3, 6, 6); g.fill(); g.stroke(); }
    g.fillStyle = '#ffd25e'; g.strokeStyle = '#000'; g.lineWidth = 1;
    for (const m of marks) if (front(m.lng, m.lat)) { const [x, y] = proj([m.lng, m.lat]); star(x, y, 5.5); }
    arcs.forEach((a, i) => {
      const p = lift(a.A, a.B); let pen = false;
      g.strokeStyle = '#7fcbff'; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([.1, 5.5]); g.beginPath();
      for (const q of p) { if (q[2]) pen ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); pen = q[2]; }
      g.stroke(); g.setLineDash([]);
      if (i > 11) return;                       // newest 12 flights get a plane
      const u = (still ? .5 : (now / 7000 + i * .37) % 1) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(u)), A = p[j], B = p[j + 1];
      if (A[2] && B[2]) plane(A[0] + (B[0] - A[0]) * (u - j), A[1] + (B[1] - A[1]) * (u - j), Math.atan2(B[1] - A[1], B[0] - A[0]));
    });
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(60, now - t0); t0 = now;
    if (!cv.clientWidth || document.hidden) return;
    if (fly) { const u = Math.min(1, (now - fly.t) / 900), e = 1 - (1 - u) ** 3, p = fly.f(e); rot = [-p[0], -p[1]]; dirty = true; if (u === 1) fly = null; }
    else if (idle) { rot[0] += dt * .005; dirty = true; }
    if (dirty || (arcs.length && !still)) { dirty = false; draw(now); }
  }

  const ptr = new Map(); let moved = 0, gap = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.offsetX, e.offsetY]); if (ptr.size === 1) moved = 0; idle = false; fly = null; gap = 0; });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const q = [e.offsetX, e.offsetY]; ptr.set(e.pointerId, q); moved += Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (ptr.size === 1) { const s = 57 / R; rot[0] += (q[0] - p[0]) * s; rot[1] = Math.max(-85, Math.min(85, rot[1] - (q[1] - p[1]) * s)); }
    else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom = Math.max(1, Math.min(7, zoom * d / gap)); gap = d; moved = 99; }
    dirty = true;
  });
  const up = e => { ptr.delete(e.pointerId); gap = 0; };
  cv.addEventListener('pointerup', e => { if (ptr.size === 1 && moved < 7) pick(e.offsetX, e.offsetY); up(e); });
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); idle = false; zoom = Math.max(1, Math.min(7, zoom * Math.exp(-e.deltaY * .0016))); dirty = true; }, { passive: false });
  function pick(x, y) {
    if (Math.hypot(x - W / 2, y - H / 2) > R) return;
    let best = null, near = 13;
    for (const c of tiny) if (front(c.lng, c.lat)) { const p = proj([c.lng, c.lat]), d = Math.hypot(p[0] - x, p[1] - y); if (d < near) { near = d; best = c.cc; } }
    const ll = proj.invert([x, y]);
    const cc = land.find(f => d3.geoContains(f, ll))?.cc || best;
    if (cc) onPick(near < 6 && best ? best : cc);
  }
  const watch = new ResizeObserver(size); watch.observe(cv); size(); requestAnimationFrame(frame);
  return {
    set(o) { if (o.seen) seen = o.seen; if (o.dots) dots = o.dots; if (o.arcs) arcs = o.arcs; if (o.thru) thru = o.thru; if (o.ports) ports = o.ports; if (o.marks) marks = o.marks; if ('home' in o) home = o.home; if ('sel' in o) sel = o.sel; dirty = true; },
    go(lng, lat) { idle = false; if (still) { rot = [-lng, -lat]; dirty = true; } else fly = { t: performance.now(), f: d3.geoInterpolate([-rot[0], -rot[1]], [lng, lat]) }; }
  };
}
