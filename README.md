# FNB Clone — Demo Banking App (Educational)

> **⚠️ DEMO ONLY — Not affiliated with FNB or FirstRand.**
> This is an educational UI clone built for learning front-end development.
> It is **not** a real banking app, has **no backend**, moves **no real money**,
> and must **never** be used to collect real credentials. Do not enter real
> PINs, passwords, or personal banking details anywhere in this demo.

## What it is

A premium, mobile-first, FNB-*style* banking interface built with vanilla
HTML/CSS/JS — no dependencies, no build step. All accounts, balances (ZAR),
cards, beneficiaries, and transactions are **fictional demo data**.

## Safety / integrity design

- Prominent **DEMO** banner on every screen and a footer disclaimer.
- Login accepts **any 4 digits**, checked locally in memory only. The PIN is
  immediately discarded — never transmitted, never stored (not in
  `localStorage`, cookies, or anywhere else).
- No backend, no API calls, no form posts anywhere (`fetch` is not used).
- Demo state (fictional balances, transactions, settings) persists only in
  the visitor's own browser `localStorage`, and can be reset in **More →
  Reset demo data**.
- No official FNB logo or trademark assets — text wordmark "FNB Clone" with a
  DEMO badge only.

## Features

- Demo PIN-pad login (any 4 digits) with keyboard support
- Dashboard: greeting, total balance with hide/show, fictional
  cheque / savings / credit accounts, rewards points (demo)
- Quick actions: Pay, Transfer, Airtime, Data, eWallet-style send, QR pay
  (decorative placeholder), Statements, Alerts
- Pay / Transfer / Airtime / eWallet-style flow with validation,
  confirmation screen, and success state — updates the demo balance and
  prepends a transaction (persisted locally)
- Beneficiaries list + add demo beneficiary (local only)
- Cards view: fictional card, freeze toggle, show/hide number, online
  payments toggle, ATM/online limit sliders
- Transactions with live search and Money in / Money out filter
- Notifications with unread badge and mark-all-read
- Profile / settings: dark–light theme, hide balances, notifications toggle,
  reset demo data, log out
- Responsive: bottom navigation on mobile, sidebar on desktop

## Run locally

```bash
# any static server works, e.g.
python3 -m http.server 8000
# then open http://localhost:8000
```

Or simply open `index.html` in a browser.

## Deploy (GitHub Pages)

Push these files to the repository root, then enable
**Settings → Pages → Deploy from branch → `main` / root**.
The site is fully static (`index.html`, `styles.css`, `app.js`,
`manifest.webmanifest`).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Markup for login + all app views |
| `styles.css` | Mobile-first design system, dark/light themes, desktop sidebar |
| `app.js` | Demo state, navigation, pay flow, rendering (no network calls) |
| `manifest.webmanifest` | PWA-style metadata (demo-labelled) |

## Disclaimer

FNB is a trademark of its respective owner. This project is an unofficial,
educational recreation of a banking *interface style* for learning purposes
only and is not endorsed by, affiliated with, or connected to FNB/FirstRand.
