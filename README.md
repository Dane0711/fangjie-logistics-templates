# Fangjie Logistics — three website directions (A · B · C)

Three complete, self-contained marketing sites for **Fangjie Logistics** — a China-based forwarder
moving cargo door-to-door from China to the world. Same company, same data, three totally different
designs and tool sets. Pick one letter, then we swap in the real licences, rates and contacts.

| | Folder | Direction | Feel |
|---|---|---|---|
| **A** | `A-editorial/` | The editorial house | Warm paper, Fraunces serif, quiet confidence; quote slip, Bridge dashboard, index desk, drawer tracking |
| **B** | `B-terminal/` | The terminal | Swiss grid, electric blue, hard shadows; 4-tab terminal (rate · landed cost · load plan · track), control tower, customs pre-check, rate outlook |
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
* Brand name renders as `FANGJIE` (wordmark in each template's header/footer), legal line `Fangjie Logistics Co., Ltd.`.

## Files

```
index.html                 chooser (A/B/C) with live FBX strip
market.json                live index snapshot (rewritten by the Action)
A-editorial/ B-terminal/ C-nightwatch/
  index.html               one-file page (CSS + HTML + JS inline)
  engine.js                shared quote / tracking / desk engine (+ market link)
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

