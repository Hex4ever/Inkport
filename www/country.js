// Flat map of one country, split into its regions. Shapes load on demand, grouped by the first letter of the country code.
const shapeCache = {};
async function shapes(cc) {
  const l = cc[0];
  shapeCache[l] ??= fetch('data/shapes/' + l + '.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(t => topojson.feature(t, Object.values(t.objects)[0]).features).catch(e => { delete shapeCache[l]; throw e; });
  return (await shapeCache[l]).filter(f => f.properties.cc === cc);
}
function makeCountryMap(svg, onPick) {
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); svg.append(g);
  let cc = null, feats = [], seen = new Map(), whole = false, sel = null, k = 1, x = 0, y = 0, W = 0, H = 0;
  const place = () => g.setAttribute('transform', `translate(${x} ${y}) scale(${k})`);
  const paint = () => { for (const p of g.children) { const v = seen.get(p.dataset.n) || (whole && feats.length === 1 ? whole : null); p.setAttribute('class', (v ? v.gps ? 'gps' : 'hand' : '') + (p.dataset.n === sel ? ' sel' : '')); } };
  function draw() {
    const r = svg.getBoundingClientRect(); if (!r.width || !feats.length) return;
    W = r.width; H = r.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // centre on the main landmass, so far-off islands do not shrink the country
    const c = feats.map(f => ({ f, a: d3.geoArea(f), p: d3.geoCentroid(f) })), v = [0, 0, 0]; let sum = 0;
    for (const o of c) { const [a, b] = o.p.map(toRad); v[0] += o.a * Math.cos(b) * Math.cos(a); v[1] += o.a * Math.cos(b) * Math.sin(a); v[2] += o.a * Math.sin(b); sum += o.a; }
    const mid = [Math.atan2(v[1], v[0]) * 180 / Math.PI, Math.atan2(v[2], Math.hypot(v[0], v[1])) * 180 / Math.PI];
    const spread = Math.sqrt(c.reduce((s, o) => s + o.a * d3.geoDistance(o.p, mid) ** 2, 0) / sum), core = c.filter(o => d3.geoDistance(o.p, mid) <= spread * 2.6 + 1e-6).map(o => o.f);
    const proj = d3.geoAzimuthalEqualArea().rotate([-mid[0], -mid[1]]).fitExtent([[18, 12], [W - 62, H - 14]], { type: 'FeatureCollection', features: core.length ? core : feats }), path = d3.geoPath(proj).digits(1);
    g.replaceChildren(...feats.map(f => { const p = document.createElementNS(NS, 'path'), t = document.createElementNS(NS, 'title'); p.setAttribute('d', path(f) || ''); p.dataset.n = f.properties.n; t.textContent = f.properties.n; p.append(t); return p; }));
    k = 1; x = y = 0; place(); paint();
  }
  function zoomAt(f, px, py) { const n = Math.max(.25, Math.min(24, k * f)); x = px - (px - x) * n / k; y = py - (py - y) * n / k; k = n; place(); }
  const ptr = new Map(); let moved = 0, gap = 0;
  const at = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); if (!ptr.size) moved = 0; ptr.set(e.pointerId, at(e)); gap = 0; });
  svg.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const q = at(e); ptr.set(e.pointerId, q); moved += Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (ptr.size === 1) { x += q[0] - p[0]; y += q[1] - p[1]; place(); }
    else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoomAt(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; moved = 99; }
  });
  const up = e => { ptr.delete(e.pointerId); gap = 0; };
  svg.addEventListener('pointerup', e => { const tap = ptr.size === 1 && moved < 7; up(e); if (tap && feats.length > 1) { const n = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#cmap path')?.dataset.n; if (n) onPick(n); } });
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .002), ...at(e)); }, { passive: false });
  const sized = new ResizeObserver(() => { const r = svg.getBoundingClientRect(); if (r.width && (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1)) draw(); }); sized.observe(svg);
  return {
    async show(code, visited, stamped) {
      seen = visited || new Map(); whole = stamped || null;
      if (code === cc) return paint();
      cc = code; feats = []; sel = null; g.replaceChildren();
      try { const f = await shapes(code); if (cc === code) { feats = f; draw(); } }
      catch { if (cc === code) { cc = null; g.innerHTML = `<text x="50%" y="50%" fill="#a6a6ad" font-size="15" text-anchor="middle">Map did not load. The list still works.</text>`; } }
    },
    select(n) { sel = n; if (feats.length) paint(); },
    zoom(f) { zoomAt(f, W / 2, H / 2); }
  };
}
