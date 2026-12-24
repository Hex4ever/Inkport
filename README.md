# Inkport

One travel tracker for the web, Android and iPhone. All three run the code in `www/`. `android/` and `ios/` are the phone projects, made with Capacitor 9.

App ID: `com.codesofhex.inkport`. It can't be changed after the first store release.

## Run it

Needs Node 24 or newer. Start with `npm install`.

- **Web:** `npm run web`. To put it online, deploy the `www` folder as a static site.
- **Android:** `npm run android` opens Android Studio. Press Run with a phone or emulator connected.
- **iPhone:** `npm run ios` opens Xcode on a Mac. Pick your team under Signing, then press Run.

After changing anything in `www/`, run `npm run sync` to copy it into the phone apps.

## Build without Android Studio or a Mac

`.github/workflows/phone.yml` compiles both on GitHub with every push to `main`. The Android test app (APK) appears under the run's Artifacts. The iPhone job only checks that the app compiles.

## Files in `www/`

- `native.js`: the only file that knows if it is running on a phone or in a browser
- `app.js`: screens, check-in, search and saved data
- `rules.js`: points, levels, badges, visits and landmarks
- `photos.js`: your own landmark photos, shrunk and kept on the device
- `fx.js`: the stamp thud, confetti, level-up screen, sounds and vibration
- `globe.js`, `country.js`: the globe and the region map
- `scan.js`: reads boarding passes, PDFs and booking text on the device
- `sw.js`, `manifest.webmanifest`: web install and offline support
- `data/`: countries, regions, cities, airports, landmarks and map shapes
- `stampart.js`: the illustrated scene and frame for each country's passport stamp

## Not built yet

- Accounts and sync, so each device keeps its own trips
- A real leaderboard. The other travellers are made up, and scores must be calculated on a server
- Background place detection and importing trips from photos
- Flight number lookup
- Protection against faked GPS

## Before launch

- The World Heritage list is from 2024, so sites added in 2025 are missing. Landmark coordinates for the 60 icons were set by hand and should be checked.

- Natural Earth draws borders as controlled on the ground. India restricts maps that differ from its official boundary, so replace the shapes before launching there.
- Some regions are out of date, such as Kenya and Vietnam.

## Credits

Cities: GeoNames, CC BY 4.0. World Heritage sites: UNESCO World Heritage Centre, 2024 list. Airports: airport-data-js, CC BY 4.0. Countries: world-countries, ODbL. Map: Natural Earth, public domain. Barcode reader: zxing-wasm, MIT. PDF reader: PDF.js, Apache 2.0. Fonts: Saira, SIL Open Font License.

## Web version on Vercel

`vercel.json` serves `www/` as a static site with no build step. Connect the GitHub repo to a Vercel project and leave the framework as "Other"; every push to the main branch deploys.

On an iPhone, open the site in Safari, tap Share, then Add to Home Screen. It opens full screen with its own icon, works offline after the first visit, and can check in by GPS.

Trips and photos are saved only on the device. Settings has Save a backup and Restore from a backup; the backup file also moves everything from the web version to the iPhone app.
