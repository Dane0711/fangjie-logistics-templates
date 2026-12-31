/* FANGJIE — shared demo data & rate logic (indicative pricing for template use) */
(function () {
  const EB = {};

  EB.ORIGINS = ["Shenzhen", "Dongguan", "Guangzhou", "Foshan", "Yiwu", "Ningbo", "Shanghai", "Hangzhou", "Xiamen", "Qingdao"];

  EB.CARGO = [
    { id: "apparel", name: "Apparel & textiles", airAdd: 0, note: "Duty-free or low-duty lanes available under GSP where applicable" },
    { id: "ecommerce", name: "E-commerce goods", airAdd: 0, note: "FBA / 3PL ready, carton-level labels" },
    { id: "electronics", name: "Electronics", airAdd: 0.25, note: "Battery screening and MSDS check included" },
    { id: "home", name: "Home & furniture", airAdd: 0.05, note: "Oversize handling and liftgate delivery available" },
    { id: "beauty", name: "Beauty & cosmetics", airAdd: 0.1, note: "FDA / CPNP documentation support" },
    { id: "auto", name: "Auto parts", airAdd: 0.1, note: "DOT / ECE compliance notes on request" },
    { id: "machinery", name: "Machinery & industrial", airAdd: 0.15, note: "Fumigation and crating coordination" },
    { id: "general", name: "General cargo", airAdd: 0, note: "Standard commercial clearance" }
  ];

  /* rate = USD/kg (air) or USD per CBM (ocean). days = door-to-door business days. */
  EB.ZONES = {
    US: { name: "United States", region: "Americas", port: "Los Angeles / Long Beach", air: [6.40, 6, 9], saver: [4.95, 10, 13], lcl: [330, 28, 36], clx: [520, 18, 25], fcl: [1850, 2650, 14, 18], note: "U.S. import bond, ISF and CBP entry handled in-house." },
    CA: { name: "Canada", region: "Americas", port: "Vancouver / Prince Rupert", air: [6.75, 7, 10], saver: [5.20, 11, 14], lcl: [345, 30, 38], clx: [540, 20, 27], fcl: [2100, 2950, 16, 20], note: "CARM-bound filings and CBSA release included." },
    MX: { name: "Mexico", region: "Americas", port: "Manzanillo / Lázaro Cárdenas", air: [6.95, 7, 10], saver: [5.40, 11, 14], lcl: [355, 30, 38], clx: null, fcl: [1950, 2800, 22, 28], note: "NOM compliance checks coordinated with local broker." },
    BR: { name: "Brazil", region: "Americas", port: "Santos", air: [8.60, 9, 12], saver: [6.70, 13, 16], lcl: [430, 36, 46], clx: null, fcl: [2450, 3400, 32, 40], note: "Radar / Siscomex clearance via licensed partner." },
    GB: { name: "United Kingdom", region: "Europe", port: "Felixstowe / Southampton", air: [6.90, 6, 9], saver: [5.35, 10, 13], lcl: [360, 30, 38], clx: null, fcl: [1750, 2500, 26, 32], note: "CDS declarations and UKCA guidance included." },
    DE: { name: "Germany", region: "Europe", port: "Hamburg / Duisburg", air: [7.15, 7, 10], saver: [5.55, 11, 14], lcl: [375, 32, 40], clx: null, fcl: [1900, 2700, 28, 34], note: "ATLAS release, EORI and import VAT handled." },
    FR: { name: "France", region: "Europe", port: "Le Havre / Marseille", air: [7.30, 7, 10], saver: [5.65, 11, 14], lcl: [385, 33, 41], clx: null, fcl: [1950, 2750, 29, 35], note: "Delta-G / ICS2 filings included." },
    NL: { name: "Netherlands", region: "Europe", port: "Rotterdam", air: [7.20, 7, 10], saver: [5.60, 11, 14], lcl: [380, 32, 40], clx: null, fcl: [1900, 2650, 28, 34], note: "Rotterdam bonded transit and EU release." },
    IT: { name: "Italy", region: "Europe", port: "Genoa / La Spezia", air: [7.45, 8, 11], saver: [5.75, 12, 15], lcl: [395, 34, 42], clx: null, fcl: [2050, 2850, 30, 36], note: "AIDA customs filing and delivery to warehouse." },
    ES: { name: "Spain", region: "Europe", port: "Valencia / Barcelona", air: [7.40, 8, 11], saver: [5.70, 12, 15], lcl: [390, 34, 42], clx: null, fcl: [2000, 2800, 30, 36], note: "Import VAT deferment available for registered importers." },
    AU: { name: "Australia", region: "Asia-Pacific", port: "Sydney / Melbourne", air: [5.85, 5, 8], saver: [4.55, 9, 12], lcl: [295, 22, 30], clx: null, fcl: [1450, 2100, 18, 24], note: "AFS lodging, ABF entry and GST handled." },
    NZ: { name: "New Zealand", region: "Asia-Pacific", port: "Auckland / Tauranga", air: [6.20, 6, 9], saver: [4.85, 10, 13], lcl: [315, 26, 34], clx: null, fcl: [1650, 2350, 22, 28], note: "MPI biosecurity screening and customs entry." },
    JP: { name: "Japan", region: "Asia-Pacific", port: "Tokyo / Osaka", air: [4.20, 3, 5], saver: [3.30, 6, 8], lcl: [210, 12, 18], clx: null, fcl: [780, 1150, 9, 13], note: "JIS guidance and NACCS clearance included." },
    KR: { name: "South Korea", region: "Asia-Pacific", port: "Busan / Incheon", air: [4.10, 3, 5], saver: [3.20, 6, 8], lcl: [205, 11, 17], clx: null, fcl: [760, 1100, 8, 12], note: "KC certification routing and UNIPASS entry." },
    SG: { name: "Singapore", region: "Asia-Pacific", port: "Singapore", air: [3.90, 3, 5], saver: [3.05, 5, 7], lcl: [185, 9, 14], clx: null, fcl: [620, 900, 7, 10], note: "GST and TradeNet permits handled." },
    AE: { name: "United Arab Emirates", region: "Middle East", port: "Jebel Ali", air: [4.95, 4, 7], saver: [3.85, 7, 10], lcl: [250, 18, 25], clx: null, fcl: [1050, 1550, 14, 19], note: "Dubai Customs / MOIAT pre-approval support." },
    SA: { name: "Saudi Arabia", region: "Middle East", port: "Jeddah / Dammam", air: [5.60, 5, 8], saver: [4.35, 8, 11], lcl: [280, 22, 30], clx: null, fcl: [1250, 1800, 17, 23], note: "SABER / SFDA documentation coordinated." }
  };

  EB.REGIONS = ["All", "Americas", "Europe", "Asia-Pacific", "Middle East"];
  EB.FX_NOTE = "Indicative all-in pricing in USD for general cargo. Final rate confirmed on booking.";
  EB.FIXED = { air: 45, lcl: 55, fbaAir: 0.25, fbaLcl: 18, freeCover: 20000, coverRate: 0.0045 };
  /* Remote / rural delivery - UPS published area accessorials effective 21 Dec 2026, before fuel.
     com = business address, per parcel.  res = home address, per parcel (area tier + residential delivery charge).
     cap = our LTL / truck-stop rate per shipment on sea freight (USD); 0 = uncapped, charged per parcel.
     Contract numbers belong in rates.js, which overrides this block at load. */
  EB.REMOTE = {
    metro:  { name: "Metro", short: "Metro", com: 0, res: 7.10, cap: 95, days: 0, tag: "", line: "" },
    das:    { name: "Suburban \u00b7 DAS", short: "Suburban \u00b7 DAS", com: 4.90, res: 14.25, cap: 120, days: 0, tag: "DAS", line: "Delivery area surcharge" },
    rural:  { name: "Rural \u00b7 DAS Extended", short: "Rural \u00b7 DAS Ext.", com: 6.20, res: 16.75, cap: 165, days: 1, tag: "DAS Extended", line: "DAS Extended" },
    remote: { name: "Very remote \u00b7 48 states", short: "Very remote", com: 18.00, res: 25.10, cap: 295, days: 2, tag: "Remote area", line: "Remote area surcharge" },
    ak:     { name: "Alaska", short: "Alaska", com: 49.75, res: 56.85, cap: 0, days: 4, tag: "Alaska remote", line: "Alaska remote area" },
    hi:     { name: "Hawaii", short: "Hawaii", com: 18.00, res: 25.10, cap: 0, days: 3, tag: "Hawaii remote", line: "Hawaii remote area" }
  };
  EB.PARCEL_SPLIT = { kg: 30, cbm: 0.09 };
  EB.RES_AIR_EXTRA = 0.50; /* residential delivery is $7.10 ground, $7.60 air: the air difference per parcel */

  /* Hold & ship rate card — DDP parcel, local 3PL, pick/pack and capital assumptions (overridable in rates.js). */
  EB.HOLD = {
    parcels: {
      US: { base: 6.80, inc: 2.20, step: 0.5, free: 0.5, days: "6\u20139 days" },
      CA: { base: 7.60, inc: 2.40, step: 0.5, free: 0.5, days: "7\u201311 days" },
      GB: { base: 5.90, inc: 1.90, step: 0.5, free: 0.5, days: "5\u20138 days" },
      DE: { base: 6.20, inc: 2.00, step: 0.5, free: 0.5, days: "6\u201310 days" },
      FR: { base: 6.35, inc: 2.05, step: 0.5, free: 0.5, days: "6\u201310 days" },
      AU: { base: 6.50, inc: 2.10, step: 0.5, free: 0.5, days: "6\u20139 days" }
    },
    local: {
      US: { recv: 0.30, pick: 1.75, post: 5.40, postAdd: 0.55, postFree: 0.45, stor: 0.45, days: "1\u20133 days" },
      CA: { recv: 0.32, pick: 1.90, post: 6.10, postAdd: 0.60, postFree: 0.45, stor: 0.45, days: "1\u20134 days" },
      GB: { recv: 0.28, pick: 1.65, post: 3.60, postAdd: 0.40, postFree: 0.45, stor: 0.40, days: "1\u20132 days" },
      DE: { recv: 0.28, pick: 1.80, post: 4.10, postAdd: 0.45, postFree: 0.45, stor: 0.42, days: "1\u20133 days" },
      FR: { recv: 0.28, pick: 1.80, post: 4.30, postAdd: 0.48, postFree: 0.45, stor: 0.42, days: "1\u20133 days" },
      AU: { recv: 0.30, pick: 1.85, post: 5.20, postAdd: 0.55, postFree: 0.45, stor: 0.45, days: "1\u20134 days" }
    },
    pick: 0.99, storCbmDay: 0.39, freeDays: 30, holdDays: 60, capital: 0.10, topShare: 0.20, topOrders: 0.70, docFee: 55
  };


  /* ---------- Live market benchmarks (public data, refreshed by /scripts/update_market.py) ---------- */
  EB.IDX = { US: "FBX01", CA: "FBX01", MX: "FBX01", GB: "FBX11", DE: "FBX11", FR: "FBX11", NL: "FBX11", IT: "FBX13", ES: "FBX13", AE: "FBX13", SA: "FBX13" };
  EB.MARKET = {
    fetched: "2026-12-31T06:00:00Z",
    live: false,
    base: { FBX: 3775, FBX01: 7393, FBX03: 9111, FBX11: 4763, FBX13: 7446 },
    fbx: {
      FBX: { v: 3775, c: 5.34 }, FBX01: { v: 7393, c: 8.55 }, FBX02: { v: 354, c: 3.69 }, FBX03: { v: 9111, c: 5.74 },
      FBX04: { v: 496, c: 0.24 }, FBX11: { v: 4763, c: 5.92 }, FBX12: { v: 345, c: -26.47 }, FBX13: { v: 7446, c: 1.84 },
      FBX14: { v: 354, c: -18.4 }, FBX21: { v: 996, c: 9.53 }, FBX22: { v: 3188, c: 17.76 }, FBX24: { v: 1127, c: -4.3 }, FBX26: { v: 2244, c: 1.3 }
    },
    wci: { value: 4609, change: 6, asOf: "17 Dec 2026", lanes: [["Shanghai–Rotterdam", 4869, 15], ["Shanghai–Genoa", 6670, 15], ["Shanghai–Los Angeles", 6316, -3], ["Shanghai–New York", 7660, 4]] },
    sources: [
      { id: "fbx", name: "Freightos Baltic Index", url: "https://fbx.freightos.com/", asOf: "31 Dec 2026" },
      { id: "wci", name: "Drewry World Container Index", url: "https://www.drewry.co.uk/wci", asOf: "17 Dec 2026" }
    ]
  };
  EB.FBX_LABEL = { FBX: "Global composite", FBX01: "China → US West Coast", FBX02: "US West Coast → China", FBX03: "China → US East Coast", FBX04: "US East Coast → China", FBX11: "China → North Europe", FBX12: "North Europe → China", FBX13: "China → Mediterranean", FBX14: "Mediterranean → China", FBX21: "US East Coast → North Europe", FBX22: "North Europe → US East Coast", FBX24: "Europe → South America East", FBX26: "Europe → South America West" };
  EB.ticker = function (dest) {
    const code = EB.IDX[dest] || "FBX";
    const cur = EB.MARKET.fbx[code] || EB.MARKET.fbx.FBX;
    const base = EB.MARKET.base[code] || EB.MARKET.base.FBX;
    const f = Math.max(0.82, Math.min(1.3, cur.v / base));
    return { code: code, value: cur.v, change: cur.c, base: base, factor: f };
  };
  EB.pct = function (n) { return (n > 0 ? "+" : "") + (Math.round(n * 10) / 10).toFixed(1) + "%"; };
  EB.marketTime = function () {
    const d = new Date(EB.MARKET.fetched);
    if (isNaN(d.getTime())) return EB.MARKET.fetched || "";
    return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
  };
  EB.loadMarket = function (url) {
    if (!window.fetch) return Promise.resolve(EB.MARKET);
    var candidates = url ? [url] : ["./market.json", "../market.json"];
    function tryNext(i) {
      if (i >= candidates.length) { window.dispatchEvent(new CustomEvent("eb:market")); return EB.MARKET; }
      return fetch(candidates[i] + "?t=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { return d && d.fbx ? d : tryNext(i + 1); })
        .catch(function () { return tryNext(i + 1); });
    }
    return tryNext(0).then(function (d) {
        if (d && d.fbx) {
          EB.MARKET.fbx = d.fbx;
          if (d.wci) EB.MARKET.wci = d.wci;
          if (d.base) EB.MARKET.base = d.base;
          if (d.fetched) EB.MARKET.fetched = d.fetched;
          if (d.sources) EB.MARKET.sources = d.sources;
          EB.MARKET.live = true;
        }
        window.dispatchEvent(new CustomEvent("eb:market"));
        return EB.MARKET;
      })
      .catch(function () { window.dispatchEvent(new CustomEvent("eb:market")); return EB.MARKET; });
  };

  EB.money = function (n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  };
  EB.perKg = function (n) {
    return "$" + n.toFixed(2) + "/kg";
  };

  EB.computeQuote = function (input) {
    const z = EB.ZONES[input.dest] || EB.ZONES.US;
    const cargo = EB.CARGO.find(function (c) { return c.id === input.cargo; }) || EB.CARGO[0];
    const weight = Math.max(1, Number(input.weight) || 100);
    const cbm = Math.max(0.02, Number(input.cbm) || 0.6);
    const fba = !!input.fba;
    const value = Math.max(0, Number(input.insurance) || 0);
    const cover = value > EB.FIXED.freeCover ? (value - EB.FIXED.freeCover) * EB.FIXED.coverRate : 0;
    const airW = Math.max(weight, cbm * 167);
    const idx = EB.ticker(input.dest);
    const options = [];
    const rem = EB.REMOTE[input.remote] || null;
    const addr = input.addr === "com" ? "com" : "res";

    function add(o) {
      if (o.mode === "ocean") {
        o.price = o.price * idx.factor;
        o.breakdown.splice(o.breakdown.length - 1, 0, ["Ocean index " + idx.code + " · $" + idx.value.toLocaleString("en-US") + " (" + EB.pct(idx.change) + " w/w)", "×" + idx.factor.toFixed(3)]);
        o.tags.push("Index-linked · " + idx.code);
      }
      if (fba) { o.price += o.mode === "air" ? airW * EB.FIXED.fbaAir : cbm * EB.FIXED.fbaLcl; o.days[1] += 2; o.tags.push("FBA prep"); }
      if (rem) {
        const base = addr === "com" ? rem.com : rem.res;
        const airExtra = o.mode === "air" && addr === "res" ? EB.RES_AIR_EXTRA : 0;
        const perParcel = base + airExtra;
        if (perParcel > 0) {
          const parcels = Math.max(1, Math.ceil(Math.max(airW / EB.PARCEL_SPLIT.kg, cbm / EB.PARCEL_SPLIT.cbm)));
          let fee = parcels * perParcel;
          let line = parcels + (parcels > 1 ? " parcels" : " parcel") + " \u00d7 $" + perParcel.toFixed(2);
          const lbl = rem.com > 0 ? (addr === "res" ? rem.line + " + residential" : rem.line) : "Residential delivery";
          if (o.mode === "ocean" && rem.cap && fee > rem.cap) { fee = rem.cap; line = "LTL " + (rem.com > 0 ? "remote " : "residential ") + "stop \u00b7 capped (" + parcels + " parcels)"; }
          o.price += fee;
          o.days[0] += rem.days; o.days[1] += rem.days;
          o.tags.push(rem.com > 0 ? (addr === "res" ? rem.tag + " + residential" : rem.tag) : "Residential delivery");
          o.remoteFee = fee; o.parcels = parcels; o.remoteRate = perParcel;
          o.breakdown.splice(o.mode === "ocean" ? 1 : 2, 0, [lbl + " \u00b7 " + line, EB.money(fee)]);
        }
      }
      o.price += cover;
      o.price = Math.max(45, Math.round(o.price));
      o.eta = EB.addDays(new Date(), o.days[1]);
      options.push(o);
    }

    add({
      id: "air-express", mode: "air", name: "Air Express", sub: "Priority uplift · next available flight", icon: "air",
      price: airW * (z.air[0] + cargo.airAdd) + EB.FIXED.air, days: [z.air[1], z.air[2]], badge: "Fastest",
      tags: ["Door to door", "Tax & duty excluded"], basis: "Chargeable " + Math.round(airW) + " kg",
      breakdown: [
        ["Air freight · " + Math.round(airW) + " kg × $" + (z.air[0] + cargo.airAdd).toFixed(2), EB.money(airW * (z.air[0] + cargo.airAdd))],
        ["Pickup, export clearance & origin handling", EB.money(EB.FIXED.air)],
        ["Cargo cover (included up to $20,000)", cover > 0 ? EB.money(cover) : "Included"]
      ]
    });

    add({
      id: "air-saver", mode: "air", name: "Air Saver", sub: "Consolidated uplift · 2–3 days slower", icon: "air",
      price: airW * (z.saver[0] + cargo.airAdd * 0.8) + EB.FIXED.air, days: [z.saver[1], z.saver[2]], badge: "Best value",
      tags: ["Door to door", "Tax & duty excluded"], basis: "Chargeable " + Math.round(airW) + " kg",
      breakdown: [
        ["Consolidated air · " + Math.round(airW) + " kg × $" + (z.saver[0] + cargo.airAdd * 0.8).toFixed(2), EB.money(airW * (z.saver[0] + cargo.airAdd * 0.8))],
        ["Pickup, export clearance & origin handling", EB.money(EB.FIXED.air)],
        ["Cargo cover (included up to $20,000)", cover > 0 ? EB.money(cover) : "Included"]
      ]
    });

    const lclW = Math.max(cbm, weight / 1000, 0.3);
    add({
      id: "ocean-lcl", mode: "ocean", name: "Ocean LCL", sub: "Weekly consolidation · duties included", icon: "ocean",
      price: lclW * z.lcl[0] + EB.FIXED.lcl, days: [z.lcl[1], z.lcl[2]], badge: "Lowest cost",
      tags: ["Door to door", "DDP · tax & duty included"], basis: lclW.toFixed(2) + " CBM billable",
      breakdown: [
        ["Ocean LCL · " + lclW.toFixed(2) + " CBM × $" + z.lcl[0], EB.money(lclW * z.lcl[0])],
        ["Documentation, export clearance & destination fees", EB.money(EB.FIXED.lcl)],
        ["Import duties & taxes (DDP estimate)", "Included"],
        ["Cargo cover (included up to $20,000)", cover > 0 ? EB.money(cover) : "Included"]
      ]
    });

    if (z.clx && cbm >= 1.2) {
      const clxW = Math.max(cbm, weight / 1000, 2);
      add({
        id: "ocean-express", mode: "ocean", name: "Ocean Express", sub: "Priority vessel · expedited terminal", icon: "ocean",
        price: clxW * z.clx[0] + EB.FIXED.lcl, days: [z.clx[1], z.clx[2]], badge: "Faster sea",
        tags: ["Door to door", "DDP · tax & duty included"], basis: clxW.toFixed(2) + " CBM billable (min 2)",
        breakdown: [
          ["Expedited LCL · " + clxW.toFixed(2) + " CBM × $" + z.clx[0], EB.money(clxW * z.clx[0])],
          ["Documentation, export clearance & priority handling", EB.money(EB.FIXED.lcl)],
          ["Import duties & taxes (DDP estimate)", "Included"],
          ["Cargo cover (included up to $20,000)", cover > 0 ? EB.money(cover) : "Included"]
        ]
      });
    }

    const rec = weight < 250 && cbm < 1.4 ? "air-saver" : (z.clx && cbm >= 1.6 ? "ocean-express" : "ocean-lcl");
    options.forEach(function (o) { if (o.id === rec) o.badge = "Recommended"; });
    return { zone: z, remote: rem, addr: addr, cargo: cargo, options: options, cbm: cbm, weight: weight, airW: airW, cover: cover, idx: idx, ref: "EB-" + Math.random().toString(36).slice(2, 6).toUpperCase() };
  };

  EB.addDays = function (d, n) {
    const x = new Date(d.getTime());
    let left = n;
    while (left > 0) { x.setDate(x.getDate() + 1); const w = x.getDay(); if (w !== 0 && w !== 6) left--; }
    return x;
  };
  EB.fmtDate = function (d, long) {
    const opt = long ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" };
    return d.toLocaleDateString("en-US", opt);
  };

  /* ---------- Tracking demo records ---------- */
  EB.TRACKS = {
    "EB-8841-2057-CN": {
      id: "EB-8841-2057-CN", mode: "Ocean Express · CLX", route: "Shenzhen → Los Angeles → Ontario, CA",
      status: "At sea — on schedule", tone: "transit", pct: 62, eta: "Jan 08, 2027", etaNote: "Committed door delivery",
      meta: [["Vessel", "MAERSK SENTOSA 445E"], ["Container", "EBSU 482917-6"], ["B/L", "EBL-SZXLAX-2057"], ["Pieces", "148 cartons · 4.2 CBM"]],
      steps: [
        { label: "Booking confirmed", place: "Shenzhen", date: "Dec 17 · 18:40", state: "done" },
        { label: "Picked up from supplier", place: "Dongguan", date: "Dec 18 · 14:10", state: "done" },
        { label: "Export cleared", place: "Yantian Terminal", date: "Dec 19 · 09:25", state: "done" },
        { label: "Loaded & departed", place: "Yantian, Shenzhen", date: "Dec 20 · 23:55", state: "done" },
        { label: "In transit", place: "Pacific Ocean", date: "Day 11 of 17", state: "current", note: "On schedule. Next update at arrival pilot station." },
        { label: "Import clearance & delivery", place: "Los Angeles → Ontario, CA", date: "Est. Jan 06 – 08", state: "todo" }
      ]
    },
    "EB-5502-9918-AIR": {
      id: "EB-5502-9918-AIR", mode: "Air Express", route: "Shenzhen → London Heathrow → Manchester",
      status: "In import customs clearance", tone: "progress", pct: 72, eta: "Jan 02, 2027", etaNote: "Committed door delivery",
      meta: [["AWB", "784-5520 9918"], ["Flight", "CX2554 · SZX–LHR"], ["Pieces", "14 cartons · 312 kg chargeable"], ["Entry", "CDS pre-lodged"]],
      steps: [
        { label: "Booking confirmed", place: "Shenzhen", date: "Dec 28 · 10:15", state: "done" },
        { label: "Picked up from supplier", place: "Bao'an, Shenzhen", date: "Dec 28 · 16:05", state: "done" },
        { label: "Export cleared & departed", place: "Shenzhen Bao'an (SZX)", date: "Dec 29 · 01:40", state: "done" },
        { label: "Arrived destination hub", place: "London Heathrow (LHR)", date: "Dec 30 · 06:20", state: "done" },
        { label: "Import customs clearance", place: "LHR · CDS", date: "In progress", state: "current", note: "Declaration accepted. Release expected within 24 hours." },
        { label: "Out for delivery", place: "Manchester", date: "Est. Jan 01", state: "todo" },
        { label: "Delivered", place: "Manchester M17", date: "Est. Jan 02", state: "todo" }
      ]
    },
    "EB-1207-6640-EUR": {
      id: "EB-1207-6640-EUR", mode: "Ocean LCL · DDP", route: "Yiwu → Ningbo → Rotterdam → Berlin",
      status: "Out for delivery", tone: "delivery", pct: 93, eta: "Today, 17:30", etaNote: "Last mile within window",
      meta: [["B/L", "EBL-NGBRTM-1207"], ["Container", "EBSU 771204-3"], ["Pieces", "4 pallets · 6.8 CBM"], ["Delivery window", "Dec 31 · 14:00–18:00"]],
      steps: [
        { label: "Booking confirmed", place: "Yiwu", date: "Dec 02 · 09:10", state: "done" },
        { label: "Picked up from 3 suppliers", place: "Yiwu consolidation hub", date: "Dec 03 · 17:40", state: "done" },
        { label: "Loaded & departed", place: "Ningbo Beilun", date: "Dec 06 · 22:10", state: "done" },
        { label: "Arrived Rotterdam", place: "Rotterdam — Maasvlakte", date: "Dec 29 · 05:30", state: "done" },
        { label: "Import cleared & released", place: "Rotterdam", date: "Dec 30 · 11:45", state: "done" },
        { label: "Out for delivery", place: "Berlin & Brandenburg route", date: "Today · 08:00", state: "current", note: "On vehicle EB-14. Driver will call 30 minutes before arrival." },
        { label: "Delivered", place: "Berlin 12099", date: "Est. today · 17:30", state: "todo" }
      ]
    }
  };
  EB.TRACK_SAMPLES = Object.keys(EB.TRACKS);
  EB.getTrack = function (code) {
    if (!code) return null;
    const key = String(code).trim().toUpperCase().replace(/\s+/g, "");
    return EB.TRACKS[key] || null;
  };

  /* ---------- Desk (concierge chat) scripted answers ---------- */
  EB.DESK = [
    { k: ["rate", "price", "quote", "cost", "how much", "cheap", "rate"], a: "Rates are live on this page. Tell me the destination country, weight and cartons in the quote form and you will see firm door-to-door pricing in about 20 seconds — air, sea and FBA options side by side.", chip: "Open quote" },
    { k: ["track", "where", "status", "container", "awb", "b/l"], a: "I can pull up any shipment. Open the tracking view and enter your Fangjie number (it looks like EB-8841-2057-CN). Want to see a live example? Tap below.", chip: "Track a sample" },
    { k: ["custom", "duty", "duties", "tax", "hs", "tariff", "clearance", "bond"], a: "Yes — we clear both ends. Our brokers handle export filings in China, U.S. bond and ISF, UK CDS, EU ICS2 and more. HS classification and landed-cost checks are prepared before your cargo moves, and sea DDP quotes include duties and taxes.", chip: "See clearance" },
    { k: ["fba", "amazon", "warehouse", "3pl", "shopify"], a: "We deliver straight to Amazon FBA, Walmart, Shopify 3PLs and private warehouses — appointment booking, pallet labelling and floor-loaded or palletised delivery included.", chip: "FBA lane" },
    { k: ["consolidat", "supplier", "factory", "pickup", "pick up", "multiple"], a: "One shipment, many factories: no problem. We collect from each supplier, inspect and consolidate at our Shenzhen or Yiwu hub (30 days free storage) and ship as one." },
    { k: ["insurance", "cover", "damage", "lost"], a: "Every door-to-door booking includes cargo cover up to US$20,000 at no cost. Higher value? Add the declared value in the quote form and we price the top-up at 0.45% of the insured amount." },
    { k: ["late", "delay", "guarantee", "refund", "on time"], a: "Our On-Time Pledge: if door delivery lands more than 5 business days past the committed date, we refund 25% of the freight; more than 10 days, 100%. It is written into your booking confirmation." },
    { k: ["human", "call", "phone", "email", "talk", "person", "sales", "wechat", "whatsapp"], a: "Of course. Our team in Shenzhen answers in under 2 minutes on WhatsApp and live line, 24/6 — or leave your address and a lane specialist will reply by email within 2 business hours.", chip: "Contact options" },
    { k: ["hold", "hold stock", "stock in china", "store my stock", "stock", "inventory", "dropship", "drop ship", "dropshipping", "per order", "one by one", "storage", "warehouse in china", "一件代发"], a: "That is our Hold & ship service: your stock stays on our Shenzhen floor and we pick, pack in your branding and ship DDP to each customer the day the order arrives — 6–9 days to the US, 5–8 to the UK, 6–10 to the EU. Storage is $0.39 per CBM per day after 30 free days, pick and pack is $0.99, and DDP parcels start at $6.80 to the US. Run the Hold vs. ship calculator for your own numbers." },
    { k: ["remote", "rural", "ranch", "farm", "alaska", "hawaii", "out of the way", "countryside", " po box", "das "], a: "Remote addresses carry carrier accessorials on top of linehaul: a residential fee, DAS or Extended DAS for rural ZIPs, or the Remote Area fee. They are charged per parcel, so the quote counts the parcels and shows the fee as its own line; sea freight is capped at our LTL remote-stop rate so a pallet never pays 56 parcel fees. Pick the delivery area in the rate form and you will see it move.", chip: "Open the remote tariff" },
    { k: ["hello", "hi", "hey", "good morning", "good afternoon"], a: "Hello — welcome to Fangjie. Ask me about rates, tracking, customs, FBA or consolidation. Or start with a quote and I will walk you through the options." },
    { k: ["china", "origin", "yiwu", "guangzhou", "shenzhen", "ningbo"], a: "We pick up across China: Shenzhen, Dongguan, Guangzhou, Foshan, Yiwu, Ningbo, Shanghai, Hangzhou, Xiamen and Qingdao — plus inland pickups arranged on request." }
  ];
  EB.deskReply = function (text) {
    const t = String(text || "").toLowerCase();
    let best = null, score = 0;
    EB.DESK.forEach(function (r) {
      let s = 0;
      r.k.forEach(function (k) { if (t.indexOf(k) !== -1) s += k.length; });
      if (s > score) { score = s; best = r; }
    });
    if (best) return { text: best.a, chip: best.chip || null };
    return { text: "Good question. A lane specialist can answer that precisely — share your route and cargo, or pick one of the quick topics below.", chip: null };
  };

  /* ---------- Contract rate overrides: edit rates.js, never this file ---------- */
  EB.RATES_SOURCE = "Carrier published tariff \u00b7 effective 21 Dec 2026";
  (function () {
    var R = window.FJ_RATES;
    if (!R) return;
    function merge(t, s) {
      if (!t || !s) return;
      Object.keys(s).forEach(function (k) {
        var v = s[k];
        if (v === null || v === undefined) return;
        if (typeof v === "object" && !Array.isArray(v)) { if (t[k] && typeof t[k] === "object") merge(t[k], v); }
        else t[k] = v;
      });
    }
    ["FIXED", "REMOTE", "PARCEL_SPLIT", "HOLD"].forEach(function (key) { if (R[key]) merge(EB[key], R[key]); });
    if (typeof R.RES_AIR_EXTRA === "number") EB.RES_AIR_EXTRA = R.RES_AIR_EXTRA;
    if (R.source) EB.RATES_SOURCE = R.source;
  })();

  window.EB = EB;
})();
