# Implicit Assumptions

Accepted runtime risks (`[ACCEPTED]`), resolved findings (`[RESOLVED]`), and remaining hypotheses (`[PROPOSED]`).

- `[ACCEPTED]` **External CDN availability (v1.0)**: `play3d.html`, `calibrar-mapa.html`, and `preview-bebidas.html` rely on `unpkg.com` (`three@0.169.0`), and `play3d.html` loads `fonts.googleapis.com` (with `system-ui, sans-serif` fallback). No local vendor fallback is shipped in v1.0 (see `[D-01]`).
- `[ACCEPTED]` **Manual cache-buster consistency**: Cache invalidation relies on bumping `?v=NNN` query params across importers (`drinks3d.js`, `adv-tutorial-data.js`, and inner `constants.js` imports do not currently carry `?v=`).
- `[RESOLVED]` **Single source of truth for shared constants**: The 8 drink radii and `BAR_CONFIGS` now live in zero-dependency `js/constants.js` (re-exported by `js/drinks3d.js` and consumed by `js/adv-tutorial-data.js` and `js/play3d.js`), keeping `editor-tutorial.html` free of Three.js/importmap requirements.
- `[PROPOSED]` **DOM contract stability**: Top-level `document.getElementById(...)` calls in `js/play3d.js` assume `play3d.html` provides matching IDs at module evaluation time; only a subset (e.g. `hud-turn`) have fallback stubs.
- `[ACCEPTED]` **Single-source JSON asset for 3D map**: `js/sg-map-3d.js` fetches `assets/san-gabriel-osm.json?v=6` via relative URL, requiring HTTP(S) (not `file://`, blocked by CORS) and stable building/park indices with `calibrar-mapa.html` exports.
- `[RESOLVED]` **Destructive save-version check removed**: `loadStoryProgress()` now migrates v1 saves non-destructively to `STORY_SAVE_VERSION` (`2`), preserving unlocked/beaten bars, wallet, day, stats, and defaults for missing v2 fields. Only corrupt/non-object JSON resets to defaults.
- `[ACCEPTED]` **Limited automated verification net**: Syntax/module validity is checked with `node --input-type=module --check` (plus targeted Node checks when logic is extracted), while gameplay, physics, 1v1/2v2 rules, audio balance, and mobile touch controls inside the ~14.7k-line `js/play3d.js` still rely on manual browser playtesting.
- `[PROPOSED]` **WebGL & single-tab `localStorage` assumptions**: Runtime assumes WebGL context creation succeeds, no concurrent browser tabs overwrite the same `localStorage` progress keys, and `ENABLE_LIVING_MAP_AVATARS = false` leaves no active callers relying on walker state.
