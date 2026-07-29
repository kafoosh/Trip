# Rome & Venice Trip Site

A single-file interactive itinerary for a 10-day Rome + Venice trip. No build step, no dependencies to install — it's one `index.html` with everything inline, plus a few reference documents for planning offline.

## Files in this folder

| File | Purpose |
|---|---|
| `index.html` | The site itself. This is the only file GitHub Pages actually needs. |
| `.nojekyll` | Tells GitHub Pages to skip Jekyll processing. Not strictly required for a plain HTML file, but prevents edge-case build quirks — safe to always include. |
| `README.md` | This file. |
| `Rome_Venice_Itinerary.md` | The full narrative itinerary (schedule, restaurant options by budget, hotel comparisons, closures, festivals) — useful as a readable reference or to hand to someone who won't open the site. |
| `Photo_Checklist.md` | Every stop ID in the site, so you can track which ones have photos and which still show icon placeholders. |

## Hosting on GitHub Pages

1. Create a new repo (e.g. `rome-venice-trip`).
2. Upload `index.html` and `.nojekyll` to the repo root (the other two `.md` files are optional to upload — they don't affect the site, they're just for your reference, but there's no harm including them).
3. Go to **Settings → Pages**.
4. Under **Source**, choose the branch (usually `main`) and folder `/ (root)`, then save.
5. GitHub gives you a URL like `https://yourusername.github.io/rome-venice-trip/` within a minute or two.

Any time you want to change something, edit `index.html` directly (locally or via GitHub's own web editor) and push — no build step, the site updates as soon as GitHub Pages redeploys (usually under a minute).

## What's in the site

- **Day by Day tab**: 10 days (5 Rome, 5 Venice). Each stop is a card with a photo (or icon placeholder), a numbered badge matching its map pin, a short description, and — for landmarks, museums, churches, and parks — a deeper history/trivia paragraph.
- **Click any card** to open a larger detail view: bigger photo, full history/trivia text, time and duration.
- **Reorder a day**: drag a card (desktop) or tap the ▲▼ buttons (works on any device). Times, walking estimates, and the map route all recalculate automatically. "Reset order" restores the original plan for that day.
- **Live map per day**: Leaflet + OpenStreetMap, numbered pins in current order with a connecting route line.
- **Venice hotel toggle**: on any Venice day, switch between AC Hotel Venezia and JW Marriott Venice Resort & Spa. Travel time to/from the hotel (walking vs. boat shuttle) updates the schedule and map accordingly.
- **Trip Info tab**: hotels, weather, weekly museum closures, reservation musts, and 2026 events overlapping the trip dates.

## Customizing

Everything lives in the `DAYS` array and the `HOTELS` object near the top of the `<script>` block in `index.html`.

**Each stop looks like this:**
```js
{id:'r2-1', name:'Colosseum', cat:'landmark', dur:105, lat:41.8902, lng:12.4922,
  desc:'Short description shown on the card.',
  detail:'Optional longer history/trivia paragraph shown in the popup modal.',
  img:'https://...jpg',   // optional — omit or set to null to keep the icon placeholder
  tags:['ac']}            // optional — 'ac' or 'ad' for Assassin's Creed / Angels & Demons badges
```

- **Add a photo**: add or edit the `img` field with a URL you have rights to use. If the link ever breaks, the card automatically falls back to its icon.
- **Add/edit history & trivia**: add or edit the `detail` field — shown only in the popup, not on the card itself.
- **Edit times, descriptions, order**: edit fields directly, or reorder stops within a day's `stops:[...]` array (the on-page drag/buttons only change the *display* order per visitor — editing the array changes the *default* order everyone sees on load).
- **Add a whole stop**: copy an existing stop object into the relevant day's `stops` array. It appears automatically in the schedule, the map, and the modal.
- **Add a day**: copy a whole day object (the `{ id:_, city:_, title:_, start:_, stops:[...] }` block) into the `DAYS` array, and add a matching line to `state.orders` initialization (this happens automatically for any day present in `DAYS`, so no extra step needed there).
- **Hotels**: edit the `HOTELS` object (`ac` / `jw`) for names, coordinates, descriptions, or photos. `mode:'walk'` vs `mode:'boat'` controls which travel-time formula is used for that hotel's commute.
- **Coordinates are approximate** — fine for a visual trip map, not survey-accurate. Same for walking/boat time estimates, which are computed from straight-line distance, not routed streets.

## If you want my help making further changes

Paste me the current `index.html` (or just describe the change) in a new or existing conversation, and I can edit it directly — same as everything built so far.
