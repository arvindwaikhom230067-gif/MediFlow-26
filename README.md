# MediFlow: medicine supply intelligence

A prototype for **The Last-Mile Healthcare Crisis: Preventing Essential Medicine Stockouts Before They Happen**.

MediFlow predicts stockouts before they happen and flags stock that will expire unused. It proposes transfers of surplus stock between facilities and plans purchases for whatever transfers can't cover. Each recommendation comes with a plain-language explanation. It also keeps a full stock register: receipts, issues, adjustments and physical counts.

> All facilities, people, lot numbers and figures are fictional. The "Nandipur health district" and its eight facilities do not exist.

## Run it

You need Python 3.10 or newer. Nothing else needs installing (standard library only).

```
python backend/server.py
```

Open http://localhost:8000.

- On first run the server creates `backend/mediflow.db` with 90 days of dispensing history ending today.
- To rebuild the data from scratch: `python backend/server.py --reseed`
- To use a different port, set the `PORT` environment variable.

## What's inside

| Sidebar group | Pages |
| --- | --- |
| Monitor | Overview, Notifications, Stock levels, Stockout risk, Expiry |
| Act | Transfers, Transfer routes, Procurement |
| Inventory | Stock entry (receipt, issue, adjustment, stock count), Stock register |
| Intelligence | AI insights, Ask MediFlow |
| Network | Facilities, Activity log |

The account button in the top-right corner opens **My profile** and **Settings**. Settings cover the theme, menu size, start page and default facility.

The UI is neumorphic and comes in light and dark themes. It works on desktop and on phones.

## How it works

- **Forecast:** a weighted average of recent daily use, with a weekly pattern. Days of cover = stock ÷ forecast use.
- **Status:**
  - Critical: cover is less than the delivery lead time.
  - Low: cover is inside the reorder window (lead time plus a 7-day buffer).
  - Surplus: more than 90 days of cover.
- **Expiry:** each lot is used first-expiry-first-out against the forecast. Whatever can't be used before its expiry date is at risk.
- **Transfers:** surplus at one facility is matched to a shortfall at another. Every transfer obeys these rules:
  - The donor keeps 30 days of cover.
  - The receiver is topped up to at most 30 days.
  - Earliest-expiring lots move first.
  - Distance limit: 120 km, or 75 km for cold-chain items.
  - Cold-chain items move only between facilities with a working cold store.
- **Procurement:** whatever transfers can't cover becomes a purchase order. Its priority depends on how soon the stock runs out.
- **Stock register:** every entry gets a reference (`GRN`, `ISS`, `ADJ` or `CNT`) and records the stock balance after it. Issues take stock from the earliest-expiring lot first.

## Files

| Path | What it is |
| --- | --- |
| `backend/server.py` | JSON API and static file server |
| `backend/engine.py` | Forecasting, expiry, transfer matching, procurement, explanations, Q&A |
| `backend/seed.py` | Builds the SQLite database: facilities, medicines, lots, history, register, staff |
| `frontend/index.html` | App shell |
| `frontend/css/styles.css` | Neumorphic styles, light and dark themes |
| `frontend/js/api.js` | Data loading and helpers |
| `frontend/js/app.js` | All pages and interactions |

## API

| Method | Path | Body or query |
| --- | --- | --- |
| GET | `/api/state` | Full computed state |
| GET | `/api/ledger` | `?fac=&med=&type=&q=&limit=` |
| GET | `/api/audit` | `?actor=&limit=` |
| GET | `/api/procurement.csv` | `?fac=` |
| POST | `/api/stock/entry` | `{type, facility, medicine, qty, lot, expiry, party, document, reason, counts, note, by}` |
| POST | `/api/transfers/decision` | `{key, decision, by}` |
| POST | `/api/transfers/approve-all` | `{fac, by}` |
| POST | `/api/transfers/reset` | `{by}` |
| POST | `/api/notifications/read` | `{keys, by}` |
| POST | `/api/notifications/unread` | `{keys, by}` |
| POST | `/api/ask` | `{q}` |
| POST | `/api/admin/reseed` | `{by}` |
