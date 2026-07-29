[README.md](https://github.com/user-attachments/files/30501081/README.md)
# Rome & Venice Trip Site

A single-file interactive itinerary for a 10-day Rome + Venice trip. No build step, no dependencies to install — it's one `index.html` with everything inline, plus a few reference documents for planning offline.

## Files in this folder

| File | Purpose |
|---|---|
| `index.html` | The site itself. This is the only file GitHub Pages actually needs. |
| `.nojekyll` | Tells GitHub Pages to skip Jekyll processing. Not strictly required for a plain HTML file, but prevents edge-case build quirks — safe to always include. |
| `README.md` | This file. |
| `Rome_Venice_Itinerary.md` | The original narrative itinerary — a readable reference, now slightly out of date vs. the site's optimized stop order (see below), but still useful for restaurant/hotel context. |
| `Photo_Checklist.md` | Every original stop ID, for tracking which ones have photos. |

## Hosting on GitHub Pages

1. Create a new repo (e.g. `rome-venice-trip`).
2. Upload `index.html` and `.nojekyll` to the repo root.
3. Go to **Settings → Pages**.
4. Under **Source**, choose the branch (usually `main`) and folder `/ (root)`, then save.
5. GitHub gives you a URL like `https://yourusername.github.io/rome-venice-trip/` within a minute or two.

## What's in the site

- **Day by Day tab**: 10 days (5 Rome, 5 Venice). Each stop is a card with a photo (or icon placeholder), a numbered badge matching its map pin, a short description, and — for landmarks, museums, churches, and parks — a deeper history/trivia paragraph. Click any card for the larger detail view.
- **Every day starts and ends at your hotel**, with real "Depart hotel" / "Return to hotel" lines showing travel time and mode.
- **Default stop order is walking-optimized**, not just thematically grouped. Meal stops (and, on the Murano/Burano day, the vaporetto legs) stay anchored in their original sequence — you won't get sent to dinner in the middle of the afternoon — but the sightseeing stops between meals were re-sequenced using an exact shortest-path search (brute-force over each meal-to-meal segment, which is small enough to solve exactly rather than approximately). Most days shortened by roughly 5–13%; a few were already optimal and are unchanged.
- **✨ Optimize route**: re-runs a nearest-neighbor version of that same logic on demand — handy after you've used Add Location, Bin, or Move to… on a day, since those can leave a day's order geographically messy again.
- **🗑 Bin + Move to…**: remove a stop to the **Bin** tab (restorable to any day), or move it directly to another day. Hotel check-ins and travel/ferry legs are excluded — those stay structural.
- **Optional tab**: a catalog of niche spots not included on any day by default (Centrale Montemartini, San Clemente Basilica, Quartiere Coppedè, Scuola Grande di San Rocco, Palazzo Grimani, the Murano glass museum and Burano lace museum, Squero di San Trovaso, Isola di San Michele, Torcello). Each lists a recommended day and a one-line reason; pick a day from the dropdown (defaults to the recommendation) and hit "+ Add" to fold it into that day's schedule.
- **+ Add location**: add a custom stop to any day — name, category, duration, coordinates (typed in manually; there's no geocoding built in — right-click a spot on Google Maps and copy the coordinates it shows), description, optional longer history/trivia text, optional photo URL, and optional AC/A&D tags.
- **↺ Undo**: steps back through your last ~30 changes.
- **Travel mode labeling**: 🚶 walk for short hops, 🚕 taxi/metro for longer Rome hops, 🚤 vaporetto for longer Venice hops, 🚤 boat shuttle specifically for JW Marriott (forced regardless of distance).
- **Venice hotel toggle**: AC Hotel Venezia vs. JW Marriott Venice Resort & Spa. Switching updates travel time throughout every Venice day.
- **Live map per day**: Leaflet + OpenStreetMap, numbered pins in current order, hotel marked distinctly, connecting route line.
- **Trip Info tab**: hotels, weather, weekly museum closures, reservation musts, 2026 overlapping events, and the site-wide sync panel described below.

## Persistence: local + site-wide GitHub sync

Every change (reorder, bin, move, add, hotel choice) is saved instantly to this browser's local storage, so it survives a refresh even with no further setup.

Since this is built for single-user use, there's also a **site-wide sync** option in the Trip Info tab: point it at a GitHub repo and a personal access token, and every change gets written to a `trip-state.json` file in that repo via GitHub's API, directly from the browser. Any device that loads the site with the same sync configured reads and writes that same file, so changes genuinely follow you across devices — something plain local storage can't do.

**Setup:**
1. On GitHub, create a **fine-grained personal access token** scoped to only the one repo hosting this site, with **Contents: Read and write** permission and nothing else.
2. In the site's Trip Info tab, under "Site-wide sync (GitHub)", enter your GitHub username, the repo name, branch (defaults to `main`), file path (defaults to `trip-state.json`, created automatically on first save), and the token.
3. Click **Save & connect**.

**Worth knowing:**
- The token lives only in that browser's local storage and is used only for direct calls to `api.github.com` — nothing passes through any third-party server. Even so, don't set this up on a shared or public device, since anyone with access to the browser's storage could use the token to write to your repo.
- This is intentionally simple, single-writer sync — there's no conflict resolution. If you somehow edit from two devices at nearly the same moment, the later write wins and silently overwrites the earlier one. Fine for one person; not something to extend to multiple simultaneous editors without adding real conflict handling.
- Local storage remains the fallback if sync isn't configured or a request fails — you'll see the error surfaced in the sync status line rather than silently losing changes (they're still saved locally either way).

## Customizing

Everything lives in the `DAYS` array and the `HOTELS` / `ROME_HOTEL` objects near the top of the `<script>` block in `index.html`.

**Each stop looks like this:**
```js
{id:'r2-1', name:'Colosseum', cat:'landmark', dur:105, lat:41.8902, lng:12.4922,
  desc:'Short description shown on the card.',
  detail:'Optional longer history/trivia paragraph shown in the popup modal.',
  img:'https://...jpg',   // optional — omit or set to null to keep the icon placeholder
  tags:['ac']}            // optional — 'ac' or 'ad' for Assassin's Creed / Angels & Demons badges
```

- Categories that get bin/move/geometric-optimization treatment: `landmark`, `museum`, `church`, `park`, `view`, `food`, `shop`. Categories `hotel`, `travel`, and `boat` are treated as structural anchors and excluded from those features (see `MOVABLE_CATS` and `ANCHOR`-style logic in `computeSchedule`/`optimizeDay`).
- **Add a photo / history text**: edit `img` / `detail` directly, or use them as a template for a location you add through the in-page "+ Add location" form (which does the same thing, just at runtime rather than in the source).
- **Edit the actual default plan** (not just what a visitor can nudge around): edit the `stops:[...]` arrays directly. Re-running the optimizer is manual — there's no build step that re-optimizes automatically when you hand-edit the array.
- **Hotels**: edit `ROME_HOTEL` (fixed, no toggle) or the `HOTELS` object (`ac` / `jw`) for names, coordinates, descriptions, or photos. `mode:'walk'` vs `mode:'boat'` controls which travel-time formula applies to that hotel's commute.
- **Coordinates are approximate** — fine for a visual trip map, not survey-accurate. Same for time estimates, computed from straight-line distance, not routed streets.
