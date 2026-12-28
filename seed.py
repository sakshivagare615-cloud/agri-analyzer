"""Creates SQLite DB with SAMPLE (synthetic) Maharashtra mandi prices.
Replace with real Agmarknet data later: same table schema (date, crop, mandi, modal_price)."""
import sqlite3, numpy as np, pandas as pd
CROPS = {  # base Rs/quintal, seasonal peak month, amplitude, yield q/acre, cost Rs/acre
 "Onion": (1800, 10, 0.35, 90, 60000), "Tomato": (1600, 7, 0.45, 110, 70000),
 "Soybean": (4600, 4, 0.10, 8, 22000), "Cotton": (6800, 5, 0.08, 7, 35000),
 "Tur": (7200, 3, 0.09, 5, 18000), "Wheat": (2300, 5, 0.06, 16, 20000)}
MANDIS = {  # lat, lon, mandi price premium, fee %
 "Pune": (18.52, 73.86, 1.04, 1.0), "Nashik": (19.99, 73.79, 1.00, 1.0),
 "Lasalgaon": (20.14, 74.24, 1.06, 1.0), "Kolhapur": (16.70, 74.24, 0.97, 1.5),
 "Nagpur": (21.15, 79.09, 0.99, 1.0), "Solapur": (17.66, 75.91, 0.96, 1.2),
 "Aurangabad": (19.88, 75.34, 0.98, 1.0), "Mumbai (Vashi)": (19.08, 73.00, 1.12, 1.5),
 "Latur": (18.40, 76.56, 0.95, 1.0), "Satara": (17.68, 74.00, 0.97, 1.2)}
def build(path="agri.db"):
    rng = np.random.default_rng(42); rows = []
    dates = pd.date_range("2024-01-01", "2026-11-01", freq="MS")
    for crop, (base, peak, amp, *_ ) in CROPS.items():
        for m, (_, _, prem, _) in MANDIS.items():
            drift = np.linspace(0, 0.06, len(dates))
            for i, d in enumerate(dates):
                seas = amp * np.cos(2*np.pi*(d.month-peak)/12)
                p = base*(1+seas+drift[i])*prem*(1+rng.normal(0, 0.04))
                rows.append((d.strftime("%Y-%m-%d"), crop, m, round(p, 2)))
    con = sqlite3.connect(path)
    con.executescript("DROP TABLE IF EXISTS prices; DROP TABLE IF EXISTS mandis; DROP TABLE IF EXISTS crops;"
      "CREATE TABLE prices(date TEXT, crop TEXT, mandi TEXT, modal_price REAL);"
      "CREATE TABLE mandis(name TEXT PRIMARY KEY, lat REAL, lon REAL, fee_pct REAL);"
      "CREATE TABLE crops(name TEXT PRIMARY KEY, yield_per_acre REAL, cost_per_acre REAL);")
    con.executemany("INSERT INTO prices VALUES(?,?,?,?)", rows)
    con.executemany("INSERT INTO mandis VALUES(?,?,?,?)", [(k, v[0], v[1], v[3]) for k, v in MANDIS.items()])
    con.executemany("INSERT INTO crops VALUES(?,?,?)", [(k, v[3], v[4]) for k, v in CROPS.items()])
    con.commit(); con.close(); print("Seeded", len(rows), "price rows")
if __name__ == "__main__": build()
