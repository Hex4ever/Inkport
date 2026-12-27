// Reads flights from boarding passes and tickets. Everything runs on the device: no photo, name or booking code is kept or sent.
const Scan = (() => {
  const loaded = {};
  const script = src => loaded[src] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('load ' + src)); }; document.head.append(s); });
  const FORMATS = ['PDF417', 'Aztec', 'QRCode', 'DataMatrix'];
  let engine;
  const reader = () => engine ??= (async () => {
    await Promise.all([script('vendor/zxing-reader.js'), script('vendor/zxing-wasm-data.js')]);
    const bin = Uint8Array.from(atob(window.ZXING_WASM_B64), c => c.charCodeAt(0)); delete window.ZXING_WASM_B64;
    await ZXingWASM.prepareZXingModule({ overrides: { wasmBinary: bin.buffer }, fireImmediately: true });
    return async (img, hard) => (await ZXingWASM.readBarcodes(img, { formats: FORMATS, tryHarder: hard, tryRotate: hard, tryInvert: hard, tryDownscale: true, maxNumberOfSymbols: 4 })).map(r => r.text).filter(Boolean);
  })().catch(e => {                               // browsers that refuse WebAssembly but have a built-in reader
    if (!('BarcodeDetector' in window)) { engine = null; throw e; }
    const d = new BarcodeDetector({ formats: ['pdf417', 'aztec', 'qr_code', 'data_matrix'] });
    return async img => (await d.detect(img)).map(r => r.rawValue);
  });

  function grab(src, w, h, max, turn = 0) {
    const k = Math.min(1, max / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k), c = document.createElement('canvas'), a = turn * Math.PI / 180;
    const bw = Math.abs(cw * Math.cos(a)) + Math.abs(ch * Math.sin(a)), bh = Math.abs(cw * Math.sin(a)) + Math.abs(ch * Math.cos(a));
    c.width = Math.round(bw); c.height = Math.round(bh); const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height / 2); g.rotate(a); g.drawImage(src, -cw / 2, -ch / 2, cw, ch);
    return g.getImageData(0, 0, c.width, c.height);
  }
  async function fromPicture(src, w, h) {
    const read = await reader(); let other = false;
    for (const [max, turn] of [[2200, 0], [1300, 0], [3600, 0], [2000, 6], [2000, -6], [2000, 12], [2000, -12], [2000, 25], [2000, -25]]) {
      const found = await read(grab(src, w, h, max, turn), true);
      const legs = found.flatMap(t => bcbp(t)); if (legs.length) return { legs };
      other ||= found.length > 0;
    }
    return { legs: [], other };
  }

  // ---- IATA bar coded boarding pass (Resolution 792) ----
  const dayMs = 864e5, iso = d => new Date(d).toISOString().slice(0, 10);
  function dateFrom(julian, issued, now) {        // the pass has a day number but no year
    if (!(julian >= 1 && julian <= 366)) return { date: '', sure: false };
    const y = now.getFullYear(), at = yy => Date.UTC(yy, 0, julian), today = Date.UTC(y, now.getMonth(), now.getDate());
    if (issued && /^\d{4}$/.test(issued)) {
      const dg = +issued[0], ij = +issued.slice(1); let iy = y + 1; while (iy % 10 !== dg || Date.UTC(iy, 0, ij) > today + dayMs) iy--;
      return { date: iso(at(julian < ij ? iy + 1 : iy)), sure: true };
    }
    let yy = y + 1; while (at(yy) > today + 21 * dayMs) yy--;
    return { date: iso(at(yy)), sure: false };
  }
  function bcbp(raw, now = new Date()) {
    const s = raw.replace(/^[^MS]*(?=[MS][1-4])/, ''); if (!/^[MS][1-4]/.test(s) || s.length < 58) return [];
    const legs = []; let p = 23, issued = '';
    for (let i = 0; i < +s[1]; i++) {
      const f = s.slice(p, p + 37); if (f.length < 24) break;
      const a = f.slice(7, 10), b = f.slice(10, 13), size = parseInt(f.slice(35, 37), 16) || 0, extra = s.slice(p + 37, p + 37 + size);
      if (!/^[A-Z]{3}$/.test(a) || !/^[A-Z]{3}$/.test(b)) break;
      if (i === 0 && extra[0] === '>') { const n = parseInt(extra.slice(2, 4), 16) || 0; if (n >= 7) issued = extra.slice(4, 4 + n).slice(3, 7); }
      const no = f.slice(16, 21).trim().replace(/^0+(?=\d)/, '');
      legs.push({ a, b, flight: (f.slice(13, 16).trim() + ' ' + no).trim(), ...dateFrom(+f.slice(21, 24), issued, now), pass: true });
      p += 37 + size;
    }
    return legs;
  }

  // ---- text from an e-ticket or booking email ----
  const MONTH = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
  const WORDS = new Set((MONTH.join(' ') + ' MON TUE WED THU FRI SAT SUN THE AND FOR PNR INR USD EUR GBP AED SGD AIR DEP ARR TAX GST FEE BAG VIA NON NOT YOU ARE ALL ANY ADT CHD INF MRS MSR SEQ REF ECO BUS ECN CLS OUT FLY SMS PDF WEB APP ONE TWO NEW END DAY HRS MIN MAX KGS PCS LBS IST GMT UTC TKT ETA ETD OPS PAY CGST IGST CAN MAY WAS HAS OFF NOW').split(' '));
  function text(src, isAirport, now = new Date()) {
    const s = src.replace(/\u00a0/g, ' '), codes = [], dates = [], nums = []; let m;
    const pair = /\b([A-Z]{3})\b\s*(?:-|–|—|→|➔|✈|>|\/|\bto\b|\bTO\b)+\s*\b([A-Z]{3})\b/g;
    const pairs = []; while ((m = pair.exec(s))) { if (isAirport(m[1]) && isAirport(m[2]) && m[1] !== m[2] && !(WORDS.has(m[1]) || WORDS.has(m[2]))) pairs.push({ a: m[1], b: m[2], at: m.index }); pair.lastIndex = m.index + 3; }
    const paren = /[(\[]\s*([A-Z]{3})\s*(?:[)\],-]|\s)/g; while ((m = paren.exec(s))) if (isAirport(m[1])) codes.push({ c: m[1], at: m.index });
    if (codes.length < 2 && !pairs.length) { codes.length = 0; const lone = /\b[A-Z]{3}\b/g; while ((m = lone.exec(s))) if (isAirport(m[0]) && !WORDS.has(m[0])) codes.push({ c: m[0], at: m.index }); }
    const put = (y, mo, d, at) => { y = +y; if (y < 100) y += 2000; const t = new Date(Date.UTC(y, mo, +d)); if (t.getUTCMonth() === mo && t.getUTCDate() === +d && y > 1950 && y < now.getFullYear() + 2) dates.push({ d: iso(t), at }); };
    const mon = '(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*';
    let re = new RegExp('\\b(\\d{1,2})(?:ST|ND|RD|TH)?[\\s,\\-/]*' + mon + "[\\s,.\\-/']*(\\d{4}|\\d{2})\\b(?!:)", 'gi'); while ((m = re.exec(s))) put(m[3], MONTH.indexOf(m[2].toUpperCase()), m[1], m.index);
    re = new RegExp('\\b' + mon + '[\\s.]*(\\d{1,2})(?:ST|ND|RD|TH)?,?\\s+(\\d{4})\\b', 'gi'); while ((m = re.exec(s))) put(m[3], MONTH.indexOf(m[1].toUpperCase()), m[2], m.index);
    re = /\b(\d{4})-(\d{2})-(\d{2})\b/g; while ((m = re.exec(s))) put(m[1], m[2] - 1, m[3], m.index);
    re = /\b(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})\b/g; while ((m = re.exec(s))) +m[2] <= 12 ? put(m[3], m[2] - 1, m[1], m.index) : put(m[3], m[1] - 1, m[2], m.index);
    re = /\b((?:[A-Z]{2}|[A-Z]\d|\d[A-Z]))[\s-]?(\d{2,4})\b/g; while ((m = re.exec(s))) if (!/^(RS|NO|KG|ID|AM|PM|ON|AT|IN|OF|TO)$/.test(m[1])) nums.push({ n: m[1] + ' ' + +m[2], at: m.index });
    dates.sort((x, y) => x.at - y.at);
    let legs = pairs;
    if (codes.length >= 2) {                      // take codes in reading order, two at a time
      const l = []; let from = null;
      for (const c of codes) if (!from) from = c; else if (c.c !== from.c) { l.push({ a: from.c, b: c.c, at: from.at }); from = null; }
      if (from && l.length && from.c !== l[l.length - 1].b && codes.length === 3) l.push({ a: l[l.length - 1].b, b: from.c, at: from.at });
      if (l.length > new Set(pairs.map(p => p.a + p.b)).size) legs = l;
    }
    const near = (l, at) => l.length ? l.reduce((x, y) => { const c = v => v.at <= at ? at - v.at : (v.at - at) * 1.6; return c(y) < c(x) ? y : x; }) : null, seen = new Set();
    return legs.map((l, i) => { const n = nums.length === legs.length ? nums[i] : near(nums, l.at), d = dates.length === legs.length ? dates[i] : near(dates, l.at); return { a: l.a, b: l.b, date: d?.d || '', sure: !!d, flight: n && Math.abs(n.at - l.at) < 300 ? n.n : '' }; })
      .filter(l => { const k = l.a + l.b + l.date; return !seen.has(k) && seen.add(k); }).slice(0, 8);
  }

  async function file(f, isAirport) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      await script('vendor/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise, n = Math.min(doc.numPages, 6), legs = []; let words = '';
      for (let i = 1; i <= n; i++) {
        const page = await doc.getPage(i); words += (await page.getTextContent()).items.map(t => t.str + (t.hasEOL ? '\n' : ' ')).join('') + '\n';
        const v = page.getViewport({ scale: 2.5 }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
        const read = await reader().catch(() => null); if (read) legs.push(...(await read(grab(c, c.width, c.height, 2600), true)).flatMap(t => bcbp(t)));
      }
      const uniq = legs.filter((l, i) => legs.findIndex(x => x.a === l.a && x.b === l.b && x.date === l.date) === i);
      return { legs: uniq.length ? uniq : text(words, isAirport) };
    }
    const url = URL.createObjectURL(f);
    try { const im = new Image(); im.src = url; await im.decode(); return await fromPicture(im, im.naturalWidth, im.naturalHeight); }
    finally { URL.revokeObjectURL(url); }
  }

  let stream = null, turn = 0, cam = null;
  function stop() { turn++; stream?.getTracks().forEach(t => t.stop()); stream = null; cam = null; }
  // part of a video frame, scaled so its long side is at most max
  function crop(src, x, y, w, h, max) {
    const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, x, y, w, h, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height);
  }
  // Live camera. Alternates between the guide box at full detail and the whole frame, so both a close and a distant pass are caught.
  // onTick(n, other) reports progress: frames looked at, and whether a barcode that isn't a boarding pass was seen.
  async function live(video, onLegs, onTick) {
    stop(); const me = turn;
    const read = await reader();                    // fails here, not silently later, if the scanner can't run
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 }, advanced: [{ focusMode: 'continuous' }] }, audio: false });
    if (me !== turn) return s.getTracks().forEach(t => t.stop());
    stream = s; cam = video; video.setAttribute('playsinline', ''); video.muted = true; video.srcObject = s; await video.play();
    (async () => { let i = 0, other = false; while (me === turn) {
      const w = video.videoWidth, h = video.videoHeight;
      if (w && h) {
        const img = i % 3 === 2 ? grab(video, w, h, 1280, [0, 90, 6, -6][(i / 3 | 0) % 4]) : crop(video, w * .06, h * .18, w * .88, h * .64, i % 3 ? 1600 : 2600);
        const found = await read(img, i % 3 === 1).catch(() => []), legs = found.flatMap(t => bcbp(t));
        if (legs.length && me === turn) { stop(); return onLegs(legs); }
        other ||= found.length > 0; i++; if (me === turn) onTick?.(i, other);
      }
      await new Promise(r => setTimeout(r, 40));
    } })();
  }
  // A full-detail still from the live camera, read as carefully as a photo.
  async function snap() {
    const v = cam; if (!v?.videoWidth) return { legs: [] };
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    stop(); return fromPicture(c, c.width, c.height);
  }
  return { bcbp, text, file, live, snap, stop, warm: () => reader().catch(() => {}) };
})();
