# Top.Nbo — Nairobi Civic Terrain & Structural Safety Platform

Top.Nbo translates complex GIS/relief terrain data and structural risk into plain, actionable guidance for every Kenyan *mwananchi*, and connects citizen reports of cracks, dampness, and unsafe structures to multi-agency oversight desks.

## Running in Visual Studio Code

1. Open this folder in Visual Studio Code.
2. You can start both servers at once using **Terminal → Run Task → Start Top.Nbo (Backend + Frontend)**, or open two terminals:

### Terminal 1 — Django Backend (`http://127.0.0.1:8000`)
```powershell
.\venv\Scripts\python.exe manage.py migrate
.\venv\Scripts\python.exe manage.py seed_topnbo
.\venv\Scripts\python.exe manage.py runserver 8000
```

### Terminal 2 — React + Vite Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm.cmd run dev
```

## Demo Credentials & M-Pesa Daraja Sandbox
- **Seeded Demo User:** `mwananchi` / `TopNbo2026!` (or register any new account on `/login`).
- **M-Pesa Daraja Sandbox (KES 100 / 30 days):**
  - Works out of the box in offline Sandbox Simulator mode (`254708374149`, shortcode `174379`).
  - To use live Safaricom Daraja Sandbox API keys, copy `.env.example` to `.env` and fill in `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, and `MPESA_CALLBACK_URL`.
