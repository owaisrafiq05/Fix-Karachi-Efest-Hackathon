# Fix Karachi — EFEST Hackathon 2026 Submission

## Problem Statement
Scalable technology platform enabling Karachi citizens to **report, monitor, verify, predict, manage, and resolve** urban civic problems — with a focus on **garbage overflow, illegal dumping, e-waste hazards**, and connected recycling logistics.

## Target Users
| Role | Who | What they do |
|------|-----|--------------|
| **Citizen** (`user`) | Karachi residents | Report issues, verify community reports, recycle waste |
| **Authority** (`authority`) | Civic admin / KMC-style ops | Prioritize, assign, escalate, resolve, reject spam |
| **Pickup Truck** (`pickup_truck`) | Collection drivers | Execute assigned pickups, scan QR, update status |
| **Collection Center** (`collection_center`) | Recyclers | Bid on waste, process materials |
| **Institution** (`institution`) | Schools / offices | Bulk pickup, ESG reporting |

## Challenge Components Implemented (12/12)

| # | Component | Implementation |
|---|-----------|----------------|
| 1 | Citizen issue reporting | `/report` — GPS, photo, category, severity, emergency flag |
| 2 | Geo-tagging / location intelligence | GPS capture, Leaflet maps, area tagging |
| 3 | Smart prioritization / prediction | `priorityScore` algorithm (severity + verifications + density + age) |
| 4 | Real-time notifications / alerts | Notification model + polling + emergency escalation alerts |
| 5 | Public transparency dashboard | `/public` — live stats, map, verification (no login required) |
| 6 | Crowdsourced verification | Confirm / resolve / false-report voting on public dashboard |
| 7 | Emergency escalation workflow | SOS flag → auto-escalate → authority notification |
| 8 | Offline-first functionality | localStorage queue + service worker + `/api/civic/sync` |
| 9 | Urdu / local language support | EN/UR toggle via `I18nContext` |
| 10 | Low-bandwidth optimization | Image compression, PWA caching, lightweight map tiles |
| 11 | Authority / admin management | `/authority/dashboard` — assign, resolve, reject, escalate |
| 12 | Data analytics / heatmap | `/analytics` charts + map heatmap circles on `/ms` |

## Mandatory Constraints

| Constraint | How addressed |
|------------|---------------|
| Low-end Android | Responsive PWA, `manifest.json`, touch-friendly UI |
| Poor connectivity | Offline report queue, service worker cache, sync endpoint |
| Scalability | MongoDB indexes, role-based API, stateless Express |
| Data authenticity | GPS required, duplicate detection hash, community verification |
| Privacy & security | JWT auth, role guards, rate limiting (10 reports/day) |
| Spam prevention | Duplicate hash, rate limit, authority reject, false-report votes |

## Technical Architecture

```
React 19 (Vite) + Tailwind
  ├── I18nContext (en/ur)
  ├── AuthContext (JWT)
  ├── Offline queue (localStorage)
  └── PWA service worker

Express.js + MongoDB
  ├── /api/civic      — reports, public dashboard, heatmap, verify, escalate
  ├── /api/authority  — admin workflow
  ├── /api/notifications — real-time alerts
  ├── /api/scraps     — recycling (linked to civic reports)
  └── /api/auth       — multi-role authentication
```

## Demo Accounts

| Email | Role | Password |
|-------|------|----------|
| john@example.com | Citizen | (seed password) |
| authority@karachi.gov.pk | Authority | (seed password) |
| truck@example.com | Pickup Truck | (seed password) |
| center@example.com | Collection Center | (seed password) |
| institution@example.com | Institution | (seed password) |

## Demo Flow

1. Open `/public` — see live Karachi issue map and stats (no login)
2. Go to `/report` — submit garbage overflow with GPS (works offline)
3. Community verifies on public dashboard
4. Login as `authority@karachi.gov.pk` → Authority Panel → assign pickup truck
5. Login as truck → complete pickup via QR scan
6. Toggle Urdu (اردو) in header — UI switches language
7. View `/analytics` for trends and priority queue

## Sustainability Model
- **Green coins** reward citizens for recycling reports
- **Institution ESG** tracks environmental impact for schools/businesses
- **Recycler bidding** creates economic incentive for waste processing
- **Public transparency** builds civic trust → sustained adoption

## Scalability Plan
- Horizontal API scaling behind load balancer
- MongoDB geospatial indexes for area queries
- WebSocket upgrade path for notifications (SSE/polling today)
- Mobile native app wrapping PWA
- Integration with KMC / Sindh government ticketing APIs

## Run Locally

```bash
# Backend
cd server && npm install && npm run dev

# Frontend
npm install && npm run dev
```

Open `http://localhost:5173/public`
