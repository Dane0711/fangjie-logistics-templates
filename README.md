# Fangjie Logistics — three website directions (A · B · C)

Three complete, self-contained marketing sites for **Fangjie Logistics** — a China-based forwarder
moving cargo door-to-door from China to the world. Same company, same data, three totally different
designs and tool sets. Pick one letter, then we swap in the real licences, rates and contacts.

| | Folder | Direction | Feel |
|---|---|---|---|
| **A** | `A-editorial/` | The editorial house | Warm paper, Fraunces serif, quiet confidence; quote slip, Bridge dashboard, index desk, drawer tracking |
| **B** | `B-terminal/` | The terminal | Swiss grid, electric blue, hard shadows; 4-tab terminal (rate · landed cost · load plan · track), **Hold & ship** per-order calculator, **Remote & rural** US area pricing, control tower, customs pre-check, rate outlook, US delivery-area rate sheet (PDF) |
| **C** | `C-nightwatch/` | Nightwatch | Near-black, Anton headlines, amber heat; full-screen tracker, network radar, CO₂ per option, Night Desk, market tape |

Root `index.html` is a chooser page with live index prices.

## Run locally

```bash
cd logistics-templates
python -m http.server 8765
# http://localhost:8765/            -> chooser
# http://localhost:8765/A-editorial/
# http://localhost:8765/B-terminal/
# http://localhost:8765/C-nightwatch/
```

No build step, no framework. Each template folder is standalone (its own `index.html`, `engine.js`,
`fonts/`, `fonts.css`, `img/`) and only reads one shared file, `../market.json`.

## Live freight index (`market.json`)

Ocean rates on every template re-base automatically to public container benchmarks:

* **FBX** — Freightos Baltic Index, in cooperation with the Baltic Exchange, <https://fbx.freightos.com/> (daily, 14:00 UTC)
* **WCI** — Drewry World Container Index, <https://www.drewry.co.uk/wci> (weekly, Thursdays)

`scripts/update_market.py` scrapes the public pages (no API key), and
`.github/workflows/update-market.yml` runs it every 6 hours and commits `market.json` when an index
moves. The browser fetches `market.json` on load (`EB.loadMarket()` in `engine.js`); `EB.ticker(dest)`
turns the lane's FBX print into a factor versus the calibration snapshot in `base`, and
`EB.computeQuote()` applies it to every ocean option (clamped ×0.82 – ×1.30). Air stays firm.

To run the refresh by hand:

```bash
python scripts/update_market.py --file market.json --dry-run
```

GitHub Pages needs no server: enable **Settings → Pages → Deploy from branch → main / root** and the
chooser, all three templates and the live feed work as static files.

## What is placeholder data

* Contact: `eric@abccncb.com`, phone numbers, office list, testimonials (names, companies, figures),
  tracking numbers `EB-…`, sample quotes, 1,240 shippers / 4.9 rating, 98.4% on-time, 120k+ shipments.
* Licences: shown as credential types only (NVOCC, FMC OTI bond on file, IATA CASS, AEO Advanced,
  ISO 9001, licensed customs broker) — **no invented licence numbers**; add the real numbers before launch.
* Rate cards in `engine.js`: `EB.ZONES[dest] = { air:[$/kg, minDays, maxDays], saver, lcl:[$/CBM, …], clx, fcl:[low, high, …] }`, fees in `EB.FIXED`.
* B only — real published numbers: the remote / rural area tariff (`EB.REMOTE`, `EB.HOLD`) is UPS's published list effective
  21 Dec 2026 (before fuel, before contract discount): residential $7.10 ground / $7.60 air; DAS $4.90 com / $7.15 res;
  DAS Extended $6.20 / $9.65; Remote 48 states $18.00; Alaska $49.75; Hawaii $18.00. `EB.REMOTE[key].res` is the all-in home
  price (area fee + residential). Our sea caps ($95 / $120 / $165 / $295) and the Hold & ship card are Fangjie assumptions —
  replace them with contract numbers and the whole Terminal re-prices (see below).
* Brand name renders as `FANGJIE` (wordmark in each template's header/footer), legal line `Fangjie Logistics Co., Ltd.`.

## B · contract rate card (`B-terminal/rates.js`)

`rates.js` loads **before** `engine.js` and overrides the default rate tables at boot (`window.FJ_RATES` → merged into
`EB.FIXED`, `EB.REMOTE`, `EB.PARCEL_SPLIT`, `EB.HOLD`, `EB.RES_AIR_EXTRA`). Nothing is uncommented today, so B runs on the
published tariff above. To switch to Fangjie's own contract rates, uncomment a block and edit the numbers:

```js
REMOTE: { rural: { com: 5.40, res: 14.90, cap: 150 } },   // only the keys you change
HOLD:   { pick: 0.85, parcels: { US: { base: 6.40, inc: 2.05 } } },
```

One edit re-prices the instant quote, the Remote & rural section, the Hold & ship calculator and the rate sheet text that
quotes them (the sheet is static — regenerate it from `rates/fj-us-delivery-area-rate-sheet.html` after changing numbers).

`B-terminal/rates/fj-us-delivery-area-rate-sheet.html` / `.pdf` — one-page US delivery-area rate sheet for clients (ZIP tiers,
business vs home per-parcel fee, caps, worked examples, how to charge at checkout). Linked from section 04.

## Files

```
index.html                 chooser (A/B/C) with live FBX strip
market.json                live index snapshot (rewritten by the Action)
A-editorial/ B-terminal/ C-nightwatch/
  index.html               one-file page (CSS + HTML + JS inline)
  engine.js                shared quote / tracking / desk engine (+ market link)
B-terminal/rates.js        contract rate overrides (loaded before engine.js)
B-terminal/rates/          US delivery-area rate sheet (HTML source + PDF)
  fonts/ fonts.css         self-hosted Fraunces, Manrope, Archivo, JetBrains Mono, Anton, Inter
  img/                     photography (Pexels licence)
scripts/update_market.py   FBX + WCI fetcher
.github/workflows/update-market.yml
shared/engine.js           master copy of engine.js (copied into each template)
thumbs/                    chooser thumbnails
```

## Live links (each template is published on its own)

| Direction | Standalone link (includes access code - share the whole URL) | QR |
|---|---|---|
| A - Editorial | https://fangjie-editorial.app.workbuddy.host/?sharecode=TZQBHWMQSL | `thumbs/qr-A.png` |
| B - Terminal | https://fangjie-terminal.app.workbuddy.host/?sharecode=BDMOSKS4CY | `thumbs/qr-B.png` |
| C - Nightwatch | https://fangjie-nightwatch.app.workbuddy.host/?sharecode=ZFPRRSY622 | `thumbs/qr-C.png` |

- All three together on one card: `thumbs/qr-sheet.png` (each QR encodes the full link with its sharecode).
- Opening a `*.app.workbuddy.host` link without `?sharecode=...` returns 403 - always share the full URL.
- Each template folder carries its own `market.json`, so it works standalone. `scripts/update_market.py` refreshes the root copy and mirrors it into all three folders.
- GitHub mirror (source + Pages): https://github.com/Dane0711/fangjie-logistics-templates

