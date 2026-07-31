#!/usr/bin/env node
/* =========================================================
   ONE-TIME EXPORT: Rome & Venice itinerary → markdown

   Reads the DAYS / hotels / optional-pool data straight out of
   index.html and writes rome-venice-trip.md in the general
   travel-planner import format. The serializer is imported from
   the Travel repo so the two can never drift apart — check out
   https://github.com/kafoosh/travel as a sibling directory (or
   set TRAVEL_REPO to its path) before running:

     node scripts/export-trip.mjs
   ========================================================= */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const travelRepo = process.env.TRAVEL_REPO || resolve(repoRoot, '..', 'travel');

let fmt;
try {
  fmt = await import(pathToFileURL(join(travelRepo, 'js', 'format.js')).href);
} catch (e) {
  console.error('Could not load the Travel repo serializer from ' + travelRepo);
  console.error('Clone https://github.com/kafoosh/travel next to this repo, or set TRAVEL_REPO.');
  process.exit(1);
}

/* ---- pull the data constants out of index.html ---- */
const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
const start = html.indexOf('const ICONS =');
const end = html.indexOf('const MOVABLE_CATS');
if (start === -1 || end === -1 || end <= start) {
  console.error('Could not locate the data section in index.html');
  process.exit(1);
}
// The slice defines ICONS, TAGLABEL, ROME_HOTEL, HOTELS, DAYS, POOL_STOPS and
// one function (getActiveHotel) that references runtime state but is never
// called here. Evaluate it in a function scope and hand the constants back.
const data = new Function(
  html.slice(start, end) +
  '; return { TAGLABEL, ROME_HOTEL, HOTELS, DAYS, POOL_STOPS };'
)();

const { TAGLABEL, ROME_HOTEL, HOTELS, DAYS, POOL_STOPS } = data;

/* ---- build a trip object in the Travel model ---- */
const trip = fmt.blankTrip();
trip.name = 'Rome & Venice';
trip.subtitle = 'Ancient ruins, Renaissance altars, and two very different games of hide-and-seek — Assassin’s Creed & Angels & Demons, folded into a real trip.';
trip.theme = 'parchment';
trip.days = [];
trip.stops = {};

const hotels = [
  { id: 'h1', name: ROME_HOTEL.name, lat: ROME_HOTEL.lat, lng: ROME_HOTEL.lng, mode: 'walk', img: ROME_HOTEL.img || '', desc: ROME_HOTEL.desc || '' },
  { id: 'h2', name: HOTELS.ac.name, lat: HOTELS.ac.lat, lng: HOTELS.ac.lng, mode: 'walk', img: HOTELS.ac.img || '', desc: HOTELS.ac.desc || '' },
  { id: 'h3', name: HOTELS.jw.name, lat: HOTELS.jw.lat, lng: HOTELS.jw.lng, mode: 'boat', img: HOTELS.jw.img || '', desc: HOTELS.jw.desc || '' },
];
trip.hotels = hotels;
const hotelIdByCity = { rome: 'h1', venice: 'h2' }; // AC is the default Venice pick

let seq = 0;
function addStop(raw) {
  const id = 's' + (++seq);
  trip.stops[id] = {
    id,
    name: raw.name,
    cat: raw.cat || 'other',
    dur: raw.dur ?? 45,
    lat: raw.lat ?? null,
    lng: raw.lng ?? null,
    img: raw.img || '',
    desc: raw.desc || '',
    detail: raw.detail || '',
    notes: '',
    tags: (raw.tags || []).map(t => TAGLABEL[t] || t),
  };
  return id;
}

DAYS.forEach((d, i) => {
  const day = fmt.newDay(i + 1);
  day.title = d.title;
  day.start = d.start;
  day.hotelId = d.hotelBookend ? hotelIdByCity[d.city] : null;
  d.stops.forEach(s => {
    // The Venice check-in placeholder resolves against the default (AC) hotel.
    if (s.name === '__HOTEL_CHECKIN__') {
      const h = HOTELS.ac;
      day.order.push(addStop({ ...s, name: 'Check in — ' + h.name, lat: h.lat, lng: h.lng, img: h.img, desc: h.desc }));
    } else {
      day.order.push(addStop(s));
    }
  });
  trip.days.push(day);
});

trip.optional = POOL_STOPS.map(p => ({
  id: addStop(p),
  day: p.recommendedDay || null,
  note: p.recommendedNote || '',
}));
trip.counter = seq;

/* ---- trip info, transcribed from the site's Trip Info tab ---- */
trip.info.weather = [
  'Late Sept / early Oct. Rome: daytime highs 21–24°C, overnight lows 13–17°C. Venice: highs 20–23°C, lows 12–16°C.',
  'Pack layers — warm midday, cool mornings/evenings, light rain jacket.',
].join('\n');

trip.info.closures = [
  '- Vatican Museums — closed Sundays',
  '- Galleria Borghese — closed Mondays',
  "- Castel Sant'Angelo — closed Mondays",
  '- Doria Pamphilj — closed Wednesdays',
  '- Peggy Guggenheim — closed Tuesdays',
  "- Gallerie dell'Accademia — closed Mondays",
  "- Ca' Rezzonico — closed Tuesdays",
].join('\n');

trip.info.reservations = [
  '**Book weeks ahead — these sell out**',
  '- Galleria Borghese (D5) — mandatory timed entry, no walk-ins ever. Book first, as early as you can; it dictates when Day 5 can start.',
  '- Vatican Museums + Sistine Chapel (D3) — skip-the-line, 2–4 weeks ahead. Closed Sundays.',
  '- Colosseum (D2) — timed entry, 2–3 weeks ahead. Covers the Forum/Palatine on one ticket.',
  "- Doge's Palace (D7) — pre-book to skip a long line.",
  '- Rome → Venice train (D6) — Frecciarossa/Italo, 1–2 weeks ahead. Not a sellout risk, but fares climb sharply close to the date.',
  '',
  '**Book 3–7 days ahead — restaurants on the plan**',
  '- Antiche Carampane (D8 dinner) — reservation required, deliberately hidden with no sign outside.',
  '- Armando al Pantheon (D4 dinner) — small, beloved, strongly recommended.',
  '- Da Enzo al 29 (D1 dinner) — tiny room, books out fast.',
  "- Trattoria al Gatto Nero (D10 lunch, Burano) — recommended, and you'll be on a fixed vaporetto schedule.",
  '- La Taverna dei Fori Imperiali (D2 lunch) — recommended at peak lunch.',
  '- Hostaria Al Gladiatore (D2 dinner) — recommended on weekends.',
  '',
  '**Worth checking before you go**',
  '- Giardini della Biennale (D8) — a ticketed Biennale venue while the exhibition runs (through Nov 22, 2026), not a free public park during that window.',
  '- Gondola ride (D8) — no booking needed; arrive before ~7pm for the standard daytime rate.',
  '- Venice access fee — applies to day-trippers on certain dates; overnight guests staying in Venice are exempt, but worth confirming your dates.',
  '- Capuchin Crypt (D5) and Doria Pamphilj (D4) — timed entry on some dates; check rather than assume walk-in.',
].join('\n');

trip.info.events = [
  '- Venice Art Biennale — May 9 to Nov 22, 2026 (Arsenale + Giardini active)',
  '- Romaeuropa Festival — Sept 8 to Nov 15, 2026',
  '- Rome Film Fest — typically mid-October',
].join('\n');

trip.info.notes = [
  'Venice hotel alternative: the trip was planned with a choice between the AC Hotel Venezia (walkable, on the main island — the default here) and the JW Marriott Venice Resort & Spa (private-island resort on Isola delle Rose; every outing is a ~15–20 min boat shuttle each way). Both are in the Hotels list — switch any Venice day’s hotel to compare schedules.',
].join('\n');

/* ---- serialize, verify it round-trips, write ---- */
const md = fmt.serializeTrip(trip);
const { trip: reparsed, warnings } = fmt.parseTrip(md);

const counts = t => ({
  days: t.days.length,
  stops: Object.keys(t.stops).length,
  hotels: t.hotels.length,
  optional: t.optional.length,
  placed: t.days.reduce((n, d) => n + d.order.length, 0),
});
const a = counts(trip), b = counts(reparsed);
if (JSON.stringify(a) !== JSON.stringify(b)) {
  console.error('Round-trip mismatch:', a, 'vs', b);
  process.exit(1);
}

const outPath = join(repoRoot, 'rome-venice-trip.md');
writeFileSync(outPath, md);
console.log('Wrote ' + outPath);
console.log('  ' + a.days + ' days, ' + a.placed + ' scheduled stops, ' + a.optional + ' optional, ' + a.hotels + ' hotels');
if (warnings.length) warnings.forEach(w => console.log('  note: ' + w));
