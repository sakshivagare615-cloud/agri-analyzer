# 🌾 Mandi Mitra: Smart Agriculture Market Price & Profitability Analyzer

A full-stack web app that helps farmers in Maharashtra decide **where and when to sell their crop for the highest net profit**. It compares mandi prices, subtracts transport, market fees and labour costs, forecasts prices for the next six months, and explains every result in plain language in **English, Marathi and Hindi**.

🔗 **Live demo:** https://agri-analyzer.vercel.app

> The backend runs on Render's free tier, so the first load after a period of inactivity can take up to a minute while the server wakes up.

**Stack:** React · Vite · Tailwind CSS · Recharts · Flask · SQLite · scikit-learn · pandas

<!-- Add screenshots: save them in docs/ (home.png, finder.png, planner.png), delete this comment line and the closing line, and uncomment the images below.
![Home](docs/home.png)
![Profit Finder](docs/finder.png)
![Farm Planner](docs/planner.png)
-->

## Features

- **8 interactive pages:** Home, Profit Finder, Prices & Forecast, Compare Markets, Farm Planner, Transport Cost, Learn, About.
- **Best-market finder:** ranks mandis by net profit for a chosen crop, quantity and location, with a cost-split pie chart.
- **Price forecast:** 6-month forecast per crop and mandi (linear trend + monthly seasonality) and typical price by month.
- **Compare markets:** two mandis side by side (average, range, volatility).
- **Farm planner:** per-acre cost and yield → profit, ROI, break-even price, and a "what if the price changes?" slider.
- **Transport calculator:** vehicle, distance, load and trips → total and per-quintal cost.
- **Plain-language explanations:** every result comes with an "In simple words" card.
- **Multi-language:** English, Marathi (मराठी) and Hindi (हिन्दी), including crop and market names.
- **Animated UI:** animated counters, scroll reveals, page transitions and animated charts.
- **Live price ingestion (optional):** pulls current daily mandi prices from the Government of India Open Data API (data.gov.in / Agmarknet) into the local database.

## Architecture

```
React (Vite)  ──/api──►  Flask REST API  ──►  SQLite (prices, live_prices, mandis, crops)
 Recharts, Tailwind        scikit-learn            ▲
                                                   └── fetch_live.py (data.gov.in API)
```

## Getting started

**Prerequisites:** Python 3.10+, Node.js 18+

**1. Backend**
```bash
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py                  # http://127.0.0.1:5000
```
The database is created automatically on first run.

**2. Frontend** (second terminal)
```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173
```
Open **http://localhost:5173**. The Vite dev server proxies `/api` to Flask. Routing uses `HashRouter`, so no server rewrites are needed on Vercel.

**3. Live prices (optional)**
1. Create a free account on [data.gov.in](https://data.gov.in) and generate an API key (My Account).
2. Copy `.env.example` to `.env` and set `DATA_GOV_IN_API_KEY`.
3. Run `python fetch_live.py` (once a day). Prices accumulate in the `live_prices` table, and the Profit Finder then shows *"Live Agmarknet · as of <date>"*.

## Deployment

| Part | Platform | Settings |
|---|---|---|
| Backend | Render (Web Service) | Build: `pip install -r requirements.txt` · Start: `gunicorn app:app` · Env: `PYTHON_VERSION=3.11.9` |
| Frontend | Vercel | Root directory: `frontend` · Preset: Vite · Env: `VITE_API_URL=https://<your-render-app>.onrender.com` (no trailing slash) |

After changing an environment variable on Vercel, redeploy for it to take effect.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/meta` | Available crops and mandis |
| GET | `/api/prices?crop=Onion` | Monthly price history for a crop |
| GET | `/api/profit?crop=Onion&origin=Pune&quantity=50&rate=3.5&labour=40&prod_cost=0` | Mandis ranked by net profit |
| GET | `/api/forecast?crop=Onion&mandi=Pune&months=6` | History + forecast, with model R² |

**Profit model:** `net profit = price × quantity − (distance × rate × quantity) − (market fee % × revenue) − (labour × quantity) − (production cost × quantity)`

## Project structure

```
agri-analyzer/
├── app.py                # Flask API and forecasting
├── seed.py               # builds the sample database
├── fetch_live.py         # live price ingestion (data.gov.in API)
├── import_real_data.py   # import historical prices from CSV exports
├── requirements.txt
├── .env.example
├── static/index.html     # minimal Chart.js dashboard (no build step)
└── frontend/             # React + Vite + Tailwind app
    └── src/
        ├── pages/        # Home, ProfitFinder, Trends, Compare, FarmPlanner, Transport, Learn, About
        ├── components/   # Navbar, Footer, Charts, ui, AnimatedNumber, Reveal
        ├── i18n/         # en.js, mr.js, hi.js, names.js, LangProvider
        ├── context/      # market metadata provider
        └── api.js
```

## Data and limitations

Being upfront about what is real and what is not:

- **Historical prices in the default database are synthetic sample data** generated by `seed.py` so the app runs out of the box. Forecasts built on them are for demonstration only.
- **Live prices** come from the Government of India Open Data Platform (Agmarknet) when an API key is configured.
- `import_real_data.py` loads real historical CSV exports (Agmarknet / CEDA format) to replace the sample data.
- Distances are approximate (straight line × 1.3 road factor). Mandi fees, production costs and vehicle rates are assumptions.
- The forecast model is a simple linear regression with seasonality. The reported R² is **in-sample**; there is no out-of-sample validation yet.
- Marathi and Hindi translations were written for this project and may need local refinement.

## Roadmap

- [x] 8-page interactive UI with plain-language explanations
- [x] Multi-language UI (English, Marathi, Hindi)
- [x] Deploy: Render (API) + Vercel (frontend)
- [ ] Replace sample history with real multi-year Agmarknet data
- [ ] Evaluate forecasts (MAE / RMSE, train–test split) and compare with Random Forest / Prophet
- [ ] Migrate SQLite → MySQL / PostgreSQL (persistent storage in production)
- [ ] Unit tests for the profit and forecast endpoints
- [ ] Real road distances via a routing API

## Data sources

[Open Government Data (OGD) Platform India](https://data.gov.in): Current daily price of various commodities from various markets (Mandi), originally published by Agmarknet, Ministry of Agriculture & Farmers Welfare.

## License

MIT, see [LICENSE](LICENSE).

## Author

**Sakshi Vagare**, B.Tech, AI & Data Science · [GitHub](https://github.com/sakshivagare615-cloud)