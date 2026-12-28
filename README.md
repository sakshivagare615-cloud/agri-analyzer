# Smart Agriculture Market Price & Profitability Analyzer
Python full-stack: Flask API + SQLite + scikit-learn forecasting + Chart.js dashboard.

## Run (Windows PowerShell)
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    python app.py
Open http://127.0.0.1:5000

## API
- GET /api/meta
- GET /api/prices?crop=Onion
- GET /api/profit?crop=Onion&origin=Pune&quantity=50&rate=3.5&labour=40&prod_cost=0
- GET /api/forecast?crop=Onion&mandi=Pune&months=6

Data is synthetic; replace seed.py with real Agmarknet CSV import. Move to MySQL by swapping sqlite3 for mysql-connector.

## React frontend (frontend/)
Terminal 1 (backend):  `python app.py`
Terminal 2 (frontend):
    cd frontend
    npm install
    npm run dev
Open http://localhost:5173 (Vite /api calls ला Flask कडे proxy करतो).

Deploy: backend -> Render (start command: `gunicorn app:app`), frontend -> Vercel
with env var `VITE_API_URL=https://<your-render-app>.onrender.com`.

## Live data (data.gov.in / Agmarknet)
1. data.gov.in वर free account -> My Account -> API key
2. `.env.example` चं नाव `.env` कर आणि key paste कर (.env GitHub वर जात नाही)
3. `python fetch_live.py`  (रोज एकदा चालव; इतिहास `live_prices` table मध्ये जमा होतो)
Dashboard "Prices: Live Agmarknet ... as of <date>" दाखवतो.
