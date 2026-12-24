// Your own photo of each landmark. Shrunk on the device and kept in this device's storage (IndexedDB), never uploaded.
const Photos = (() => {
  const urls = new Map(), meta = new Map(); let db = null;
  const open = () => db ??= new Promise((ok, no) => {
    const r = indexedDB.open('inkport-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const tx = async (mode, fn) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = () => ok(q?.result); t.onerror = () => no(t.error); }); };
  const keep = (k, rec) => { if (urls.has(k)) URL.revokeObjectURL(urls.get(k)); urls.set(k, URL.createObjectURL(rec.blob)); meta.set(k, { date: rec.date, lat: rec.lat, lng: rec.lng }); };

  // Reads the date taken and GPS position from a JPEG's EXIF block, if the photo has them.
  function exif(buf) {
    const v = new DataView(buf); if (v.getUint16(0) !== 0xFFD8) return {};
    let o = 2;
    while (o + 4 < v.byteLength) {
      const mark = v.getUint16(o), len = v.getUint16(o + 2);
      if (mark === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = v.getUint16(t) === 0x4949, u16 = p => v.getUint16(t + p, le), u32 = p => v.getUint32(t + p, le), out = {};
        const ifd = (p, want) => { const n = u16(p), m = {}; for (let i = 0; i < n; i++) { const e = p + 2 + i * 12, tag = u16(e); if (want.includes(tag)) m[tag] = { type: u16(e + 2), count: u32(e + 4), at: e + 8 }; } return m; };
        const ascii = f => { const p = f.count > 4 ? u32(f.at) : f.at; let s = ''; for (let i = 0; i < f.count - 1; i++) s += String.fromCharCode(v.getUint8(t + p + i)); return s; };
        const deg = f => { const p = u32(f.at), r = i => u32(p + i * 8) / (u32(p + i * 8 + 4) || 1); return r(0) + r(1) / 60 + r(2) / 3600; };
        const top = ifd(u32(4), [0x8769, 0x8825, 0x0132]);
        const ex = top[0x8769] ? ifd(u32(top[0x8769].at), [0x9003]) : {}, when = ex[0x9003] || top[0x0132];
        if (when) { const m = /^(\d{4}):(\d\d):(\d\d)/.exec(ascii(when)); if (m && m[1] > '1990') out.date = `${m[1]}-${m[2]}-${m[3]}`; }
        if (top[0x8825]) {
          const g = ifd(u32(top[0x8825].at), [1, 2, 3, 4]);
          if (g[2] && g[4]) { out.lat = deg(g[2]) * (g[1] && ascii(g[1]) === 'S' ? -1 : 1); out.lng = deg(g[4]) * (g[3] && ascii(g[3]) === 'W' ? -1 : 1); if (!out.lat && !out.lng) delete out.lat, delete out.lng; }
        }
        return out;
      }
      if (mark === 0xFFDA || len < 2) break;
      o += 2 + len;
    }
    return {};
  }
  // Longest side 1400 px, JPEG, so a photo takes about 150 to 300 KB.
  async function shrink(file) {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), s = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close?.();
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('encode')), 'image/jpeg', .84));
  }
  return {
    async load() {
      try { const all = await tx('readonly', s => s.getAll()), keys = await tx('readonly', s => s.getAllKeys()); keys.forEach((k, i) => keep(k, all[i])); } catch (e) { console.warn('photos', e); }
    },
    url: k => urls.get(k), info: k => meta.get(k), has: k => urls.has(k), get size() { return urls.size; },
    // Returns what the photo says about when and where it was taken.
    async add(k, file) {
      let found = {}; try { found = exif(await file.slice(0, 256 * 1024).arrayBuffer()); } catch {}
      const rec = { blob: await shrink(file), ...found, added: Date.now() };
      keep(k, rec);
      try { await tx('readwrite', s => s.put(rec, k)); } catch (e) { console.warn('photo not saved', e); found.unsaved = true; }
      return found;
    },
    // Every photo as data URLs, for a backup file.
    async dump() {
      const all = await tx('readonly', st => st.getAll()), keys = await tx('readonly', st => st.getAllKeys()), out = {};
      for (let i = 0; i < keys.length; i++) { const r = all[i]; out[keys[i]] = { date: r.date, lat: r.lat, lng: r.lng, added: r.added, data: await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(r.blob); }) }; }
      return out;
    },
    // Puts photos back from a backup file.
    async restore(map) {
      for (const [k, r] of Object.entries(map || {})) { const blob = await (await fetch(r.data)).blob(), rec = { blob, date: r.date, lat: r.lat, lng: r.lng, added: r.added || Date.now() }; keep(k, rec); try { await tx('readwrite', st => st.put(rec, k)); } catch {} }
    },
    async remove(k) { if (urls.has(k)) URL.revokeObjectURL(urls.get(k)); urls.delete(k); meta.delete(k); try { await tx('readwrite', s => s.delete(k)); } catch {} }
  };
})();
