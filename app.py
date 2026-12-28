import os, sqlite3, math
import numpy as np, pandas as pd
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from sklearn.linear_model import LinearRegression
import seed

DB = os.path.join(os.path.dirname(__file__), "agri.db")
if not os.path.exists(DB): seed.build(DB)
_c = sqlite3.connect(DB)
_c.execute("CREATE TABLE IF NOT EXISTS live_prices(date TEXT, crop TEXT, place TEXT, modal_price REAL, PRIMARY KEY(date, crop, place))")
_c.commit(); _c.close()
app = Flask(__name__, static_folder="static")
CORS(app)  # React frontend (वेगळ्या domain वर deploy केल्यावर) ला परवानगी

def q(sql, args=()):
    con = sqlite3.connect(DB); con.row_factory = sqlite3.Row
    rows = [dict(r) for r in con.execute(sql, args).fetchall()]; con.close(); return rows

def km(a, b):  # haversine * 1.3 road factor (approximation)
    R = 6371; p1, p2 = math.radians(a[0]), math.radians(b[0])
    dphi, dl = p2-p1, math.radians(b[1]-a[1])
    h = math.sin(dphi/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return round(2*R*math.asin(math.sqrt(h))*1.3)

@app.get("/")
def home(): return send_from_directory("static", "index.html")

@app.get("/api/meta")
def meta():
    return jsonify(crops=q("SELECT * FROM crops"), mandis=q("SELECT * FROM mandis"))

@app.get("/api/prices")
def prices():
    crop = request.args.get("crop", "Onion")
    return jsonify(q("SELECT date, mandi, modal_price FROM prices WHERE crop=? ORDER BY date", (crop,)))

@app.get("/api/profit")
def profit():
    crop = request.args.get("crop", "Onion"); origin = request.args.get("origin", "Pune")
    qty = float(request.args.get("quantity", 50))            # quintals
    rate = float(request.args.get("rate", 3.5))              # Rs per quintal per km
    labour = float(request.args.get("labour", 40))           # Rs per quintal
    prod_cost = float(request.args.get("prod_cost", 0))      # Rs per quintal (optional)
    mandis = {m["name"]: m for m in q("SELECT * FROM mandis")}
    if origin not in mandis: return jsonify(error="unknown origin"), 400
    live = q("SELECT place AS mandi, modal_price, date FROM live_prices WHERE crop=? AND date=(SELECT MAX(date) FROM live_prices WHERE crop=?)", (crop, crop))
    live = [r for r in live if r["mandi"] in mandis]
    if live:
        latest, source, as_of = live, "live", live[0]["date"]
    else:
        latest = q("SELECT mandi, modal_price, date FROM prices WHERE crop=? AND date=(SELECT MAX(date) FROM prices WHERE crop=?)", (crop, crop))
        source, as_of = "historical", (latest[0]["date"] if latest else None)
    out = []
    for r in latest:
        m = mandis[r["mandi"]]
        d = 0 if r["mandi"] == origin else km((mandis[origin]["lat"], mandis[origin]["lon"]), (m["lat"], m["lon"]))
        rev = r["modal_price"]*qty; tr = d*rate*qty; fee = rev*m["fee_pct"]/100; lab = labour*qty; pc = prod_cost*qty
        out.append(dict(mandi=r["mandi"], price=r["modal_price"], distance_km=d, revenue=round(rev), transport=round(tr),
                        fee=round(fee), labour=round(lab), net_profit=round(rev-tr-fee-lab-pc)))
    out.sort(key=lambda x: -x["net_profit"])
    return jsonify(best=out[0], results=out, source=source, as_of=as_of)

@app.get("/api/forecast")
def forecast():
    crop = request.args.get("crop", "Onion"); mandi = request.args.get("mandi", "Pune"); n = int(request.args.get("months", 6))
    df = pd.DataFrame(q("SELECT date, modal_price FROM prices WHERE crop=? AND mandi=? ORDER BY date", (crop, mandi)))
    if df.empty: return jsonify(error="no data"), 404
    df["date"] = pd.to_datetime(df["date"]); t = np.arange(len(df))
    def feats(t, months): return np.c_[t, np.sin(2*np.pi*months/12), np.cos(2*np.pi*months/12)]
    model = LinearRegression().fit(feats(t, df["date"].dt.month.values), df["modal_price"])
    fut_dates = pd.date_range(df["date"].iloc[-1] + pd.offsets.MonthBegin(1), periods=n, freq="MS")
    pred = model.predict(feats(np.arange(len(df), len(df)+n), fut_dates.month.values))
    return jsonify(history=[dict(date=d.strftime("%Y-%m-%d"), price=round(p, 2)) for d, p in zip(df["date"], df["modal_price"])],
                   forecast=[dict(date=d.strftime("%Y-%m-%d"), price=round(float(p), 2)) for d, p in zip(fut_dates, pred)],
                   r2=round(model.score(feats(t, df["date"].dt.month.values), df["modal_price"]), 3))

if __name__ == "__main__": app.run(debug=True, port=5000)
