#!/usr/bin/env python3
"""Refresh market.json from public container-freight benchmarks.

Sources (both are free, public pages - no API key required):
  * Freightos Baltic Index  https://fbx.freightos.com/   (daily, 14:00 UTC)
  * Drewry World Container Index  https://www.drewry.co.uk/wci   (weekly, Thursdays)

The site's ocean rates are re-based in the browser to the FBX print for each lane
(see EB.ticker() in engine.js). `base` is the calibration snapshot the published
price list was built on and must not change between runs.

Usage:  python scripts/update_market.py [--file market.json] [--dry-run]
Exit code 0 = file written or unchanged; 1 = could not fetch any index (file untouched).
"""
import argparse
import datetime as dt
import io
import json
import os
import re
import sys
import urllib.request

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/126.0 Safari/537.36")
FBX_URL = "https://fbx.freightos.com/"
WCI_URL = "https://www.drewry.co.uk/wci"
FBX_KEYS = ["FBX", "FBX01", "FBX02", "FBX03", "FBX04", "FBX11", "FBX12", "FBX13",
            "FBX14", "FBX21", "FBX22", "FBX24", "FBX26"]
DOWN = ("fell", "dropped", "decreased", "declined", "slipped", "eased", "dipped", "lower")
UP = ("rose", "increased", "climbed", "gained", "jumped", "higher")


def fetch(url: str, timeout: int = 30) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "ignore")


def parse_fbx(html: str):
    out = {}
    for m in re.finditer(r'\{"label":"(FBX\d*)","value":"\$([\d,]+)","change":"([+-]?[\d.]+)%"', html):
        k, v, c = m.group(1), float(m.group(2).replace(",", "")), float(m.group(3))
        if k in FBX_KEYS:
            out[k] = {"v": int(round(v)), "c": round(c, 2)}
    return out if "FBX" in out else None


def parse_wci(html: str):
    res = {}
    m = re.search(r'(\d{1,2} [A-Z][a-z]{2} \d{4}):\s*Drewry.s World Container Index \(WCI\)\s+([a-z ]+?)\s+(\d+)%\s+to\s+\$([\d,]+)', html)
    if not m:
        return None
    verb = m.group(2).lower()
    sign = -1 if any(w in verb for w in DOWN) else 1
    res["asOf"] = m.group(1)
    res["value"] = int(m.group(4).replace(",", ""))
    res["change"] = sign * int(m.group(3))
    # Drewry occasionally pairs two lanes in one sentence ("Rotterdam and Genoa ... $4,869 and $6,670"),
    # so per-lane figures are not parsed automatically; existing lane rows are kept as published.
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", default="market.json")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    cur = {}
    try:
        cur = json.load(io.open(a.file, encoding="utf-8"))
    except Exception:
        pass

    fbx = None
    try:
        fbx = parse_fbx(fetch(FBX_URL))
    except Exception as e:  # network hiccup - keep whatever we had
        print("FBX fetch failed:", e, file=sys.stderr)

    wci = None
    try:
        wci = parse_wci(fetch(WCI_URL))
    except Exception as e:
        print("WCI fetch failed:", e, file=sys.stderr)

    if not fbx and not wci:
        print("No index parsed - leaving", a.file, "untouched", file=sys.stderr)
        return 1

    cw = cur.get("wci") or {}
    same_fbx = (not fbx) or fbx == cur.get("fbx")
    same_wci = (not wci) or (cw.get("value") == wci["value"] and cw.get("change") == wci["change"]
                             and cw.get("asOf") == wci["asOf"])
    if cur and same_fbx and same_wci:
        print("Indices unchanged (FBX %s, WCI %s) - market.json left as is." % (
            (cur.get("fbx", {}).get("FBX") or {}).get("v"), cw.get("value")))
        return 0

    now = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    out = dict(cur)
    out["fetched"] = now.isoformat().replace("+00:00", "Z")
    out.setdefault("currency", "USD")

    if fbx:
        out["fbx"] = {k: fbx[k] for k in FBX_KEYS if k in fbx}
    if wci:
        prev = cur.get("wci", {})
        merged = {"value": wci["value"], "change": wci["change"], "asOf": wci["asOf"],
                  "lanes": wci.get("lanes") or prev.get("lanes", [])}
        out["wci"] = merged

    src = cur.get("sources") or []
    if len(src) < 2:
        src = [{"id": "fbx", "name": "Freightos Baltic Index", "url": FBX_URL, "asOf": ""},
               {"id": "wci", "name": "Drewry World Container Index", "url": WCI_URL, "asOf": ""}]
    for s in src:
        if s["id"] == "fbx" and fbx:
            s["asOf"] = now.strftime("%d %b %Y").lstrip("0")
        if s["id"] == "wci" and wci:
            s["asOf"] = wci["asOf"]
    out["sources"] = src

    changed = json.dumps(out, sort_keys=True) != json.dumps(cur, sort_keys=True)
    print("FBX:", out.get("fbx", {}).get("FBX"), "| WCI:", out.get("wci", {}).get("value"),
          "| changed:", changed, "| fetched:", out["fetched"])
    if a.dry_run or not changed:
        return 0
    with io.open(a.file, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write("\n")
    # each template folder is also published on its own, so it carries its own copy
    root = os.path.dirname(os.path.abspath(a.file))
    for d in ("A-editorial", "B-terminal", "C-nightwatch"):
        p = os.path.join(root, d, "market.json")
        if os.path.isdir(os.path.dirname(p)):
            with io.open(p, "w", encoding="utf-8", newline="\n") as f:
                json.dump(out, f, ensure_ascii=False, indent=2)
                f.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
