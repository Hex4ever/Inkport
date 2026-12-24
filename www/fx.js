// Fun moments: the stamp thud, confetti and the level-up screen. Sounds are made on the fly, so there are no audio files.
const FX = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, PKEY = 'inkport.prefs';
  let ctx = null, prefs = { sound: true, buzz: true };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PKEY)) || {}); } catch {}
  Native.read(PKEY).then(v => { try { Object.assign(prefs, JSON.parse(v) || {}); } catch {} });

  function audio() {
    try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; }
  }
  // A rubber stamp hitting paper: a low knock plus a short papery slap.
  function knock() {
    const a = prefs.sound && audio(); if (!a) return;
    const t = a.currentTime + .01, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .2);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.8, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + .3);
    const n = a.createBuffer(1, a.sampleRate * .09 | 0, a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = n; f.type = 'lowpass'; f.frequency.value = 1400; v.gain.value = .55; s.connect(f).connect(v).connect(a.destination); s.start(t);
  }
  // Rising notes for a level up, a short pair for a badge.
  function chime(notes) {
    const a = prefs.sound && audio(); if (!a) return;
    notes.forEach((hz, i) => {
      const t = a.currentTime + .02 + i * .11, o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.value = hz;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + .55);
    });
  }
  const buzz = kind => { if (prefs.buzz) Native.buzz(kind); };

  // Plays when a fresh stamp lands: the stamp drops, the page shakes and the ink spreads.
  function thud(box) {
    if (!box) return;
    box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
    setTimeout(() => { knock(); buzz('heavy'); box.closest('dialog')?.classList.add('shake'); setTimeout(() => box.closest('dialog')?.classList.remove('shake'), 400); }, still ? 0 : 270);
  }

  // Confetti on a canvas in the top layer, so it shows above open sheets.
  let cv = null, bits = [], run = false;
  const COLS = ['#3ddc84', '#5cbcff', '#ffd25e', '#ff8fa3', '#b9a5ff', '#ffffff'];
  function layer() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'confetti'; cv.setAttribute('aria-hidden', 'true');
      if ('popover' in cv) cv.popover = 'manual';
      document.body.append(cv);
    }
    if (cv.popover) { try { cv.hidePopover(); } catch {} try { cv.showPopover(); } catch {} }
    const q = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * q; cv.height = innerHeight * q;
    const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); return g;
  }
  function confetti(n = 150) {
    if (still) return;
    const g = layer(), W = innerWidth, H = innerHeight;
    for (let i = 0; i < n; i++) {
      const side = i % 2;
      bits.push({ x: side ? W + 10 : -10, y: H * (.55 + Math.random() * .25), vx: (side ? -1 : 1) * (4 + Math.random() * 9) * Math.min(1.6, W / 400), vy: -(9 + Math.random() * 11),
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COLS[i % COLS.length], life: 0 });
    }
    if (run) return; run = true;
    let t0 = performance.now();
    const step = now => {
      const dt = Math.min(2.5, (now - t0) / 16.7); t0 = now;
      g.clearRect(0, 0, W, H);
      bits = bits.filter(b => b.y < H + 30 && b.life < 400);
      for (const b of bits) {
        b.life += dt; b.vy += .32 * dt; b.vx *= .985 ** dt; b.vy *= .99 ** dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
        g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.life * .25)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
      }
      if (bits.length) requestAnimationFrame(step); else { run = false; g.clearRect(0, 0, W, H); try { cv.hidePopover?.(); } catch {} }
    };
    requestAnimationFrame(step);
  }

  // Full screen moment when you reach a new level.
  function levelUp(n, name, points, next, perk) {
    let d = document.getElementById('fx');
    if (!d) { d = document.createElement('dialog'); d.id = 'fx'; d.setAttribute('aria-label', 'Level up'); document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fx=close]')) d.close(); }); }
    d.innerHTML = `<div class="lu"><p class="eyebrow">Level up</p><div class="medal"><span>${n}</span></div><h2>${name}</h2><p class="dim">${points}</p>${next ? `<p class="next">${next}</p>` : ''}${perk ? `<p class="dim sm">${perk}</p>` : ''}<button class="go" data-fx="close">Keep exploring</button></div>`;
    if (!d.open) d.showModal();
    chime([523, 659, 784, 1047]); buzz('win'); confetti(200);
    d.querySelector('.go').focus();
  }
  // New badge: the medal flips in over light rays, then settles with a shine.
  function reveal(svg, name, how, tier) {
    let d = document.getElementById('fx');
    if (!d) { d = document.createElement('dialog'); d.id = 'fx'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fx=close]')) d.close(); }); }
    d.setAttribute('aria-label', 'Badge earned');
    d.innerHTML = `<div class="lu reveal ${tier}"><p class="eyebrow">Badge earned</p><div class="stage"><i class="rays"></i>${svg}</div><h2>${name}</h2><p class="dim">${how}</p><p class="tier ${tier}">${tier} badge</p><button class="go" data-fx="close">Nice</button></div>`;
    if (!d.open) d.showModal();
    chime(tier === 'platinum' || tier === 'gold' ? [659, 988, 1319, 1760] : [784, 1175, 1568]); buzz('win'); setTimeout(() => confetti(140), 380);
    d.querySelector('.go').focus();
  }
  function badge() { chime([784, 1175]); buzz('light'); confetti(90); }
  function done() { chime([659, 880, 1319]); buzz('win'); confetti(160); }

  return {
    thud, confetti, levelUp, badge, reveal, done,
    get prefs() { return { ...prefs }; },
    set(k, v) { prefs[k] = v; Native.write(PKEY, JSON.stringify(prefs)); if (k === 'sound' && v) chime([784]); if (k === 'buzz' && v) Native.buzz('light'); }
  };
})();
