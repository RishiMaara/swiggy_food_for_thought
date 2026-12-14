# Problem Statement & Solution — Swiggy CampusSync (Food for Thought 2.0)

> **Competition Reminder:** Per Food for Thought 2.0 Consent & Usage guidelines, keep this repository **Private** unless prior written approval is obtained from Swiggy.

---

## 1. The Problem Statement: *The Campus "Checkout-Cliff & Silo" Paradox*

> **Macro Brief:** *"What should Swiggy build next for India's college students?"*

### Core Unmet Need
Indian college students have highly predictable group schedules and recurring hunger windows, yet Swiggy captures only occasional splurges instead of daily campus food & dining habits due to **two connected structural mismatches**:

1. **The Allowance & Checkout-Fee Cliff (Swiggy Food Delivery):**
   - A small solo craving (`₹135–₹155` base item) inflates by **~43–52%** at checkout after delivery, platform, packaging, and GST fees (`₹155` base → **`₹221` all-in** in our unit-economics model).
   - Because most students live on fixed monthly allowances, they burn through budgets early and hit an **"Allowance Cliff" around Day 15–18**—abandoning sub-`₹200` Swiggy carts and churning offline to street stalls/tapris for the rest of the month.
   - Meanwhile, subsidizing low-AOV solo orders with flat coupons hurts Swiggy's unit contribution margin.

2. **Siloed Discovery & Idle Campus Clocks (Swiggy Dineout vs. Food vs. Instamart):**
   - Campus life runs on synchronized clocks (lectures end together at 1:00 PM and 5:00 PM; hostel mess dinner closes around 9:00 PM).
   - Campus-belt Dineout restaurants sit **60%+ empty during afternoon lecture gaps (2:00–5:30 PM)**, paying fixed rent and kitchen staff.
   - Yet student squads spend **20–30 minutes on WhatsApp** arguing over budget caps, veg/non-veg filters, distance, and unclear final per-head costs (after GST/discounts/service charges)—and skip Dineout altogether.
   - Even Swiggy's own MCP infrastructure (`mcp.swiggy.com/food`, `/dineout`, `/im`) exposes isolated domain servers without shared session or intent context.

### Why Existing Swiggy Features Do Not Solve This
| Existing Feature | What It Does | Remaining Campus Gap |
| :--- | :--- | :--- |
| **Swiggy Student Rewards** | ₹1 One Lite, Dineout 20% off, select discounts | Static perks; doesn't eliminate solo packaging/platform markup on small tickets or prevent Day-18 budget burnout |
| **Campus Streaks** | Bi-weekly collective college order milestones | Gamifies volume, doesn't fix group coordination paralysis or afternoon Dineout empty-table mismatch |
| **Multi-Restaurant Ordering** | Combine up to 5 restaurants in 1 delivery checkout | Solves food variety for 1 cart, not Dineout vs. Food vs. Instamart routing or hostel-gate rider wait time |
| **Swiggy Bolt** | 10-min delivery within 2 km | Speeds up solo cravings, doesn't pool hostel-gate orders or shift groups into ₹0-rider Dineout seats |

---

## 2. The Proposed Solution: **Swiggy CampusSync**

**Swiggy CampusSync** is a constraint-first, cross-domain AI decision and demand-shaping engine embedded inside **Swiggy Student Rewards**, built natively on **Swiggy MCP**.

### How It Works (End-to-End Flow)
1. **One Natural Campus Intent:**
   - Instead of hunting across separate Food, Dineout, and Instamart tabs, a student enters one constraint prompt:
     *"5 friends, post-lab break at 4:15 PM, max ₹175/head all-in, 2 pure-veg, near Gate 2"*
     *(or "11:30 PM Hostel Block B, ₹140 budget, Month-End Mode")*.
2. **Parallel Cross-Domain Swiggy MCP Orchestration:**
   - The backend orchestrator ([orchestrator.mjs](server/orchestrator.mjs)) queries Swiggy's independent MCP servers simultaneously over JSON-RPC 2.0:
     - **`https://mcp.swiggy.com/dineout`:** `search_restaurants_dineout`, `get_available_slots`, `book_table`
     - **`https://mcp.swiggy.com/food`:** `get_addresses`, `search_restaurants`, `get_restaurant_menu`, `update_food_cart`
     - **`https://mcp.swiggy.com/im`:** `search_products`, `update_cart`
   - Computes **True All-In Per-Head Cost** (Menu + GST + Fees + Packaging − Student Rewards − Off-Peak/Batch Savings) across 3 actionable routes:

   - **Route A — Off-Peak Dineout Shift (2:00–5:30 PM):**
     - Shifts afternoon student squads into idle campus-belt restaurant tables toggled live by partners via Off-Peak Flash Slots (`₹144/head` all-in vs. `₹221` solo delivery in our baseline model).
     - **Impact:** **₹0 rider fulfillment cost**, **₹0 packaging waste**, Dineout commission on high-AOV group tabs (`₹800–₹2,000`).
   - **Route B — Hostel-Gate Micro-Batch (Late-Night / Post-Mess):**
     - Pools orders into rolling 15-minute hostel gate drop waves (e.g., Hostel Block B / Gate 2).
     - Delivery + platform fee (`₹55`) splits dynamically across up to 5 joined orders (**`₹11/student`** at full wave), while 1 rider delivers 5 orders in a single gate stop instead of waiting 8–15 mins per solo order.
   - **Route C — Month-End Guardrail ("Stretch Mode"):**
     - Tracks a student's self-set monthly allowance and automatically activates **Stretch Mode** from Day 18 onward—prioritizing sub-`₹120` combos and 10-min **Instamart Dorm Packs** (`₹109/head`) so Swiggy retains Week 3–4 habit share instead of losing students to tapris.

3. **Interactive Dish Selection & Collaborative Squad Room:**
   - Students tap Veg/Non-Veg dishes to customize per-head cost live, lock the table or wave in 1 click, and share a real-time **Squad Room URL (`/?squad=SQ-...`)** synced over Server-Sent Events (SSE) for instant UPI split tracking—settling 1 unified order for the restaurant/rider.

---

## 3. Real-Time Architecture & Four-Sided Ecosystem Impact

| Stakeholder | Real-Time Mechanism | Measurable Benefit |
| :--- | :--- | :--- |
| **Students** | Cross-domain MCP ranking + live Squad UPI Room | 30–40% lower effective cost; <45s group consensus; zero Splitwise chasing |
| **Dineout Restaurants** | Live Off-Peak Flash Slot toggle (`0–40%`) synced via SSE | Fills 2–5:30 PM empty tables (+38 pt utilization model); ₹0 packaging cost |
| **Delivery Partners** | 15-min Hostel-Gate wave pooling (`5/5` auto-dispatch) | ~3x effective gate drop density (~4.2 orders/hr vs. ~1.4 solo) |
| **Swiggy Business** | Demand shaping + Month-End Retention Guardrail | Shifts low-margin solo delivery into profitable Dineout & batched drops without discount burn |

---

## 4. Illustrative Unit Economics & 8-Week Pilot Plan

- **Break-Even Sensitivity:** Hostel-Gate Micro-Batches break even at **3 orders/wave** (`₹18/student`); at **5 orders/wave**, fulfillment cost per order drops ~60%.
- **Illustrative Year-1 Scale Projection (25 Campuses × 2,500 Student Rewards Users = 62,500 Students):**
  - `+2.4` retained/shifted monthly transactions per student → **1.5 lakh monthly transactions**.
  - At `₹24` blended contribution lift (rider cost avoided + Dineout commission) → **~₹36L/month (~₹4.3 Cr annualized)** net contribution upside with **2.8x** projected Dineout student adoption.
- **8-Week Zero-Hardware Pilot:**
  - **Weeks 1–4:** 1 residential anchor campus + 15 nearby Dineout/Food partners (`<1.5 km`), enabling 2–5:30 PM off-peak slots & 2 nightly gate batch waves.
  - **Weeks 5–8:** Roll out Constraint Bar, Allowance Guardrail & UPI Squad Room across 5 college clusters (~₹4.5–₹6.0L pilot budget; ₹0 locker/hardware capex).
  - **Months 3–6:** Scale across top 50+ verified Swiggy Student Rewards campuses.
