# Swiggy CampusSync — Food for Thought 2.0 Full-Stack Real-Time Prototype

> **Competition Notice:** Per Food for Thought 2.0 rules, keep this repository **Private** and **do NOT publish or showcase** this prototype or submission material publicly without prior approval from Swiggy.

- **Problem Statement & Full Solution:** [PROBLEM_STATEMENT_AND_SOLUTION.md](PROBLEM_STATEMENT_AND_SOLUTION.md)

## Architecture (Full-Stack Real-Time)
- **Backend (`server/`):** Pure Node.js HTTP + Server-Sent Events (`/api/events`) + persistent JSON DB (`server/data/db.json`) powering:
  - Cross-domain Swiggy MCP orchestrator (`POST /api/mcp/orchestrate`, `POST /api/mcp/commit`) across `mcp.swiggy.com/food`, `/dineout`, and `/im` (with optional live OAuth 2.1 Bearer token forwarding)
  - Real-time Hostel Gate Micro-Batch waves with dynamic fee splitting & live countdowns
  - Live Partner Off-Peak Flash Table controls (`POST /api/partner/flash-slot`)
  - Persistent Allowance Ledger & transaction history (`POST /api/wallet`)
  - Collaborative multi-tab Squad Room & UPI split ledger (`GET/POST /api/squads/:id/*`)
  - Live Campus Concept-Test Poll (`POST /api/research/vote`)
- **Frontend (`webapp/`):** React + TypeScript + Tailwind CSS app synced in real time via SSE (`EventSource('/api/events')`).
- **Submission Kit (`submission/`):**
  - [5_SLIDE_DECK_CONTENT.md](submission/5_SLIDE_DECK_CONTENT.md) & [deck.html](submission/deck.html)
  - [CAMPUS_PRIMARY_RESEARCH_KIT.md](submission/CAMPUS_PRIMARY_RESEARCH_KIT.md)
  - [PROTOTYPE_VIDEO_SCRIPT.md](submission/PROTOTYPE_VIDEO_SCRIPT.md)

## Run Locally
### Option A — Single Full-Stack Server (Recommended)
```powershell
npm run build
npm start
```
Open `http://localhost:3001/` (serves both the real-time backend APIs/SSE and the production React app).

### Option B — Dev Mode (Hot Reload + Backend)
Terminal 1:
```powershell
npm run server
```
Terminal 2:
```powershell
cd webapp
npm run dev -- --port 5173
```
Open `http://localhost:5173/`.
