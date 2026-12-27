// The only file that knows whether the app runs in a browser or inside the Android or iPhone app.
const Native = (() => {
  const C = window.capacitorExports?.Capacitor, on = !!C?.isNativePlatform?.();
  const plug = n => window.capacitorExports.registerPlugin(n);
  const Geo = on && plug('Geolocation'), Prefs = on && plug('Preferences'), App = on && plug('App'), Hap = on && plug('Haptics');
  return {
    on,
    platform: on ? C.getPlatform() : 'web',
    // Same shape as navigator.geolocation: resolves to a position, rejects with { code: 1 } when refused.
    async position() {
      if (!on) {
        if (!navigator.geolocation) throw { code: 2 };
        const get = o => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, o));
        // GPS first; indoors or on a weak fix, fall back to a quicker network-based position
        try { return await get({ enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); }
        catch (e) { if (e?.code === 1) throw e; return get({ enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }); }
      }
      let p; try { p = await Geo.checkPermissions(); if (p.location !== 'granted' && p.coarseLocation !== 'granted') p = await Geo.requestPermissions({ permissions: ['location'] }); } catch { throw { code: 2 }; }   // thrown when location services are off
      if (p.location !== 'granted' && p.coarseLocation !== 'granted') throw { code: 1 };
      return Geo.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    },
    async mayLocate() {
      try {
        if (!on) return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted';
        const p = await Geo.checkPermissions(); return p.location === 'granted' || p.coarseLocation === 'granted';
      } catch { return false; }
    },
    // Phones can clear a web view's storage, so trips are kept in the phone's own app storage too.
    async read(key) {
      if (on) try { const { value } = await Prefs.get({ key }); if (value) return value; } catch (e) { console.warn(e); }
      try { return localStorage.getItem(key); } catch { return null; }
    },
    write(key, value) {
      try { localStorage.setItem(key, value); } catch {}
      if (on) Prefs.set({ key, value }).catch(e => console.warn(e));
    },
    // A tap you can feel: heavy for a stamp, light for a badge, a success pattern for a level up.
    buzz(kind) {
      if (on) { const p = kind === 'win' ? Hap.notification({ type: 'SUCCESS' }) : Hap.impact({ style: kind === 'light' ? 'LIGHT' : 'HEAVY' }); p?.catch?.(() => {}); return; }
      try { navigator.vibrate?.(kind === 'win' ? [40, 70, 40, 70, 140] : kind === 'light' ? 25 : [55]); } catch {}
    },
    onBack(fn) { if (on) App.addListener('backButton', () => { if (!fn()) App.minimizeApp?.().catch(() => {}); }); },
    onResume(fn) { if (on) App.addListener('resume', fn); }
  };
})();
