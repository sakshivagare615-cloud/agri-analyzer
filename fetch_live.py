"""Fetch TODAY's real mandi prices from the data.gov.in (Agmarknet) API and store them in agri.db.
Setup:  1) free account on data.gov.in -> My Account -> API key
        2) create a file named .env next to this script:   DATA_GOV_IN_API_KEY=your_key_here
Run:    python fetch_live.py          (run it daily; history builds up in table live_prices)"""
import os, sys, time, sqlite3
import requests, pandas as pd
from import_real_data import PLACES, CROP_MATCH, EXCLUDE, pick

RESOURCE = "9ef84268-d588-465a-a308-a864a43d0070"   # Current daily price of various commodities (Mandi)
API = f"https://api.data.gov.in/resource/{RESOURCE}"
DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "agri.db")

def load_key():
    key = os.environ.get("DATA_GOV_IN_API_KEY")
    env = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not key and os.path.exists(env):
        for line in open(env, encoding="utf-8"):
            if line.strip().startswith("DATA_GOV_IN_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not key: sys.exit("API key नाही. .env फाईलमध्ये DATA_GOV_IN_API_KEY=... टाक.")
    return key

def fetch_state(key, state="Maharashtra", limit=500):
    """Pagination: pages of `limit` rows until the API runs out."""
    rows, offset = [], 0
    while True:
        params = {"api-key": key, "format": "json", "limit": limit, "offset": offset, "filters[state.keyword]": state}
        r = requests.get(API, params=params, timeout=60)
        if r.status_code != 200: sys.exit(f"API error {r.status_code}: {r.text[:200]}")
        data = r.json(); recs = data.get("records", [])
        rows += recs
        if len(recs) < limit: break
        offset += limit; time.sleep(0.5)
    return rows

def normalize(rows):
    df = pd.DataFrame(rows)
    df.columns = [c.lower().replace("_x0020_", "_") for c in df.columns]
    return df

def main():
    key = load_key()
    df = normalize(fetch_state(key))
    if df.empty: sys.exit("API ने काही data दिला नाही (key किंवा filter तपास).")
    need = {"state", "district", "market", "commodity", "arrival_date", "modal_price"}
    if not need <= set(df.columns): sys.exit(f"अपेक्षित columns नाहीत. मिळाले: {list(df.columns)}")
    df = df[df["state"].astype(str).str.lower().str.contains("maharashtra")].copy()
    df["crop"] = pick(df["commodity"], CROP_MATCH)
    df.loc[df["commodity"].astype(str).str.lower().str.contains("|".join(EXCLUDE)), "crop"] = None
    keys = {n: v[2] for n, v in PLACES.items()}
    df["place"] = pick(df["market"], keys).fillna(pick(df["district"], keys))
    df["price"] = pd.to_numeric(df["modal_price"], errors="coerce")
    df["date"] = pd.to_datetime(df["arrival_date"], format="%d/%m/%Y", errors="coerce")
    df = df.dropna(subset=["crop", "place", "price", "date"]); df = df[df["price"] > 0]
    out = df.groupby(["date", "crop", "place"])["price"].mean().round(2).reset_index()
    if out.empty: sys.exit("आपल्या पिकांचा/ठिकाणांचा data मिळाला नाही.")
    con = sqlite3.connect(DB)
    con.execute("CREATE TABLE IF NOT EXISTS live_prices(date TEXT, crop TEXT, place TEXT, modal_price REAL, PRIMARY KEY(date, crop, place))")
    con.execute("CREATE TABLE IF NOT EXISTS mandis(name TEXT PRIMARY KEY, lat REAL, lon REAL, fee_pct REAL)")
    con.executemany("INSERT OR REPLACE INTO live_prices VALUES(?,?,?,?)",
                    [(d.strftime("%Y-%m-%d"), c, p, v) for d, c, p, v in out.values])
    con.executemany("INSERT OR IGNORE INTO mandis VALUES(?,?,?,?)",
                    [(p, PLACES[p][0], PLACES[p][1], 1.0) for p in out["place"].unique()])
    con.commit(); con.close()
    print(f"Saved {len(out)} rows | dates: {sorted(out['date'].dt.strftime('%Y-%m-%d').unique())}")
    print(out.groupby("crop")["place"].nunique().to_string())

if __name__ == "__main__": main()
