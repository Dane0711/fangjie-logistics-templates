/* FANGJIE — contract rate card. Loaded BEFORE engine.js.
 *
 * Every number below is money in USD. Uncomment a line and change it to your own contracted rate:
 * the whole Terminal re-prices from this one file — instant quotes, the Remote & rural section,
 * the Hold & ship calculator and every ZIP-tier figure they show.
 *
 * Out of the box everything is left commented, so the Terminal runs on the carrier's published
 * tariff effective 21 Dec 2026 (UPS list rates, before fuel, before any contract discount).
 *
 * ── Where each number comes from ─────────────────────────────────────────────────────────────
 * REMOTE.com       area surcharge per parcel to a business address (DAS / DAS Extended / Remote / AK / HI)
 * REMOTE.res       area surcharge + residential delivery per parcel to a home address
 * REMOTE.cap       your own LTL / truck-stop rate per shipment: the most sea freight pays for the
 *                  accessorial however many parcels it would be (0 = uncapped, charged per parcel)
 * RES_AIR_EXTRA    residential delivery is $7.10 ground and $7.60 air — the air difference per parcel
 * PARCEL_SPLIT     parcels = ceil( max( kg ÷ 30 , CBM ÷ 0.09 ) )
 * FIXED            origin handling per air shipment / per LCL shipment, FBA prep, free cargo cover
 * HOLD.parcels     DDP parcel rate per order from Shenzhen: base + every `step` kg over `free`
 * HOLD.local       3PL rates in the destination country, per unit: receiving, pick & pack, postage
 * HOLD.pick        our per-order pick, pack, insert & label fee
 */
window.FJ_RATES = {
  source: "Carrier published tariff \u00b7 effective 21 Dec 2026",

  /* FIXED: { air: 45, lcl: 55, fbaAir: 0.25, fbaLcl: 18, freeCover: 20000, coverRate: 0.0045 }, */

  /* REMOTE: {
       metro:  { com: 0,     res: 7.10,  cap: 95 },
       das:    { com: 4.90,  res: 14.25, cap: 120 },
       rural:  { com: 6.20,  res: 16.75, cap: 165 },
       remote: { com: 18.00, res: 25.10, cap: 295 },
       ak:     { com: 49.75, res: 56.85, cap: 0 },
       hi:     { com: 18.00, res: 25.10, cap: 0 }
     }, */

  /* PARCEL_SPLIT: { kg: 30, cbm: 0.09 }, */
  /* RES_AIR_EXTRA: 0.50, */

  /* HOLD: {
       pick: 0.99, storCbmDay: 0.39, freeDays: 30, holdDays: 60, capital: 0.10,
       topShare: 0.20, topOrders: 0.70, docFee: 55,
       parcels: { US: { base: 6.80, inc: 2.20, step: 0.5, free: 0.5 } },
       local: { US: { recv: 0.30, pick: 1.75, post: 5.40, postAdd: 0.55, postFree: 0.45, stor: 0.45 } }
     }, */
};
