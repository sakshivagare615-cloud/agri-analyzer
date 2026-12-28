"""Real Agmarknet data import.
Usage:  python import_real_data.py file1.csv [file2.csv ...]   (one CSV per crop is fine)
Reads a CSV (CEDA Agri Market / Agmarknet export), keeps Maharashtra rows for our 6 crops,
makes ONE monthly modal price (Rs/quintal) per crop x place, and rebuilds agri.db.
Column names are auto-detected; if detection fails the script prints your columns so you can adjust ALIASES."""
import sys, glob, sqlite3
import numpy as np, pandas as pd
import seed

# canonical place: (lat, lon, [name fragments to match in market/district]) -- coordinates approximate
PLACES = {
 "Pune": (18.52, 73.86, ["pune"]), "Nashik": (19.99, 73.79, ["nashik", "nasik"]),
 "Lasalgaon": (20.14, 74.24, ["lasalgaon"]), "Kolhapur": (16.70, 74.24, ["kolhapur"]),
 "Nagpur": (21.15, 79.09, ["nagpur"]), "Solapur": (17.66, 75.91, ["solapur"]),
 "Aurangabad": (19.88, 75.34, ["aurangabad", "sambhajinagar"]),
 "Mumbai (Vashi)": (19.08, 73.00, ["mumbai", "vashi"]), "Latur": (18.40, 76.56, ["latur"]),
 "Satara": (17.68, 74.00, ["satara"]), "Ahmednagar": (19.09, 74.74, ["ahmednagar", "ahilyanagar"]),
 "Jalgaon": (21.01, 75.57, ["jalgaon"]), "Akola": (20.71, 77.00, ["akola"]),
 "Amravati": (20.93, 77.75, ["amravati"]), "Sangli": (16.85, 74.57, ["sangli"]),
 "Dhule": (20.90, 74.78, ["dhule"]), "Yavatmal": (20.39, 78.12, ["yavatmal"]),
 "Nanded": (19.16, 77.32, ["nanded"]), "Beed": (18.99, 75.76, ["beed", "bid"]),
 "Parbhani": (19.27, 76.77, ["parbhani"]), "Buldhana": (20.53, 76.18, ["buldhana"]),
 "Wardha": (20.75, 78.60, ["wardha"]), "Jalna": (19.84, 75.88, ["jalna"]),
 "Osmanabad": (18.19, 76.04, ["osmanabad", "dharashiv"]), "Hingoli": (19.72, 77.15, ["hingoli"]),
}
CROP_MATCH = {"Onion": ["onion"], "Tomato": ["tomato"], "Soybean": ["soyabean", "soybean"],
              "Cotton": ["cotton"], "Tur": ["arhar", "red gram"], "Wheat": ["wheat"]}
ALIASES = {  # logical name -> possible column names (lowercase)
 "state": ["state", "state_name", "state name"],
 "district": ["district", "district_name", "district name"],
 "market": ["market", "market_name", "market name", "mandi"],
 "commodity": ["cmdty", "commodity", "commodity_name", "commodity name"],
 "modal": ["p_modal", "modal_price", "modal price", "modal", "modal_price_rs_quintal", "price_modal"],
 "date": ["t", "date", "arrival_date", "price_date", "price date", "month_year"],
 "year": ["year"], "month": ["month"]}

EXCLUDE = ("green", "seed", "oil", "cake", "powder")  # e.g. "Onion Green", "Cotton Seed"

def find(cols, key):
    for c in ALIASES[key]:
        if c in cols: return c
    return None

def pick(series, fragments_by_name):
    s = series.astype(str).str.lower()
    out = pd.Series(index=series.index, dtype=object)
    for name, frags in fragments_by_name.items():
        m = s.apply(lambda x: any(f in x for f in frags))
        out[m & out.isna()] = name
    return out

def main(paths):
    df = pd.concat([pd.read_csv(p, low_memory=False) for p in paths], ignore_index=True)
    df.columns = [c.strip().lower() for c in df.columns]
    cols = set(df.columns); c = {k: find(cols, k) for k in ALIASES}
    need = ["state", "commodity", "modal"]
    if any(c[k] is None for k in need) or c["market"] is None and c["district"] is None:
        sys.exit(f"Could not detect columns. Your columns are:\n{list(df.columns)}\nEdit ALIASES in this file.")
    if c["date"]:
        df["_d"] = pd.to_datetime(df[c["date"]], errors="coerce")
        if df["_d"].isna().mean() > 0.5: df["_d"] = pd.to_datetime(df[c["date"]], errors="coerce", dayfirst=True)
    elif c["year"] and c["month"]:
        mm = pd.to_numeric(df[c["month"]], errors="coerce")
        if mm.isna().all(): mm = pd.to_datetime(df[c["month"]].astype(str).str[:3], format="%b", errors="coerce").dt.month
        df["_d"] = pd.to_datetime(dict(year=pd.to_numeric(df[c["year"]], errors="coerce"), month=mm, day=1), errors="coerce")
    else: sys.exit(f"No date/year+month column found. Columns: {list(df.columns)}")
    df = df[df[c["state"]].astype(str).str.lower().str.contains("maharashtra")].copy()
    df["crop"] = pick(df[c["commodity"]], CROP_MATCH)
    df.loc[df[c["commodity"]].astype(str).str.lower().str.contains("|".join(EXCLUDE)), "crop"] = np.nan
    keys = {n: v[2] for n, v in PLACES.items()}
    place = pick(df[c["market"]], keys) if c["market"] else pd.Series(index=df.index, dtype=object)
    if c["district"]: place = place.fillna(pick(df[c["district"]], keys))
    df["place"] = place
    df["price"] = pd.to_numeric(df[c["modal"]], errors="coerce")
    df = df.dropna(subset=["_d", "crop", "place", "price"]); df = df[df["price"] > 0]
    df["month"] = df["_d"].dt.to_period("M").dt.to_timestamp()
    m = df.groupby(["crop", "place", "month"])["price"].mean().reset_index()
    if m.empty: sys.exit("No usable rows after filtering (state/crop/place). Check your CSV.")
    rows = []
    for crop, g in m.groupby("crop"):
        end = g["month"].max(); start = max(g["month"].min(), end - pd.DateOffset(months=35))
        full = pd.date_range(start, end, freq="MS")
        for pl, gp in g.groupby("place"):
            s = gp.set_index("month")["price"].reindex(full)
            if s.notna().mean() < 0.7: continue            # too many gaps -> skip this crop/place
            s = s.interpolate(limit_direction="both")
            rows += [(d.strftime("%Y-%m-%d"), crop, pl, round(float(v), 2)) for d, v in s.items()]
    out = pd.DataFrame(rows, columns=["date", "crop", "mandi", "modal_price"])
    used = sorted(out["mandi"].unique()); print("Crops:", sorted(out["crop"].unique())); print("Places:", used)
    con = sqlite3.connect("agri.db")
    con.executescript("DROP TABLE IF EXISTS prices; DROP TABLE IF EXISTS mandis; DROP TABLE IF EXISTS crops;"
      "CREATE TABLE prices(date TEXT, crop TEXT, mandi TEXT, modal_price REAL);"
      "CREATE TABLE mandis(name TEXT PRIMARY KEY, lat REAL, lon REAL, fee_pct REAL);"
      "CREATE TABLE crops(name TEXT PRIMARY KEY, yield_per_acre REAL, cost_per_acre REAL);")
    con.executemany("INSERT INTO prices VALUES(?,?,?,?)", out.values.tolist())
    con.executemany("INSERT INTO mandis VALUES(?,?,?,?)", [(p, PLACES[p][0], PLACES[p][1], 1.0) for p in used])
    con.executemany("INSERT INTO crops VALUES(?,?,?)",
        [(k, seed.CROPS[k][3], seed.CROPS[k][4]) for k in sorted(out["crop"].unique())])
    con.commit(); con.close(); print(f"Done: {len(out)} monthly rows saved to agri.db")

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit("Usage: python import_real_data.py <file1.csv> [file2.csv ...]")
    files = [f for a in sys.argv[1:] for f in (glob.glob(a) or [a])]  # *.csv वापरता येतो
    main(files)
