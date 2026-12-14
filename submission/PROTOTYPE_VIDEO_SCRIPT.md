# Prototype Video Walkthrough Script (2.5 Minutes — 30% Weightage)

> **Target Runtime:** 2:20 – 2:45 (tight, crisp, zero filler).  
> **Grading Criteria Covered:**
> 1. **Problem–Solution Fit** (0:00 – 0:30)
> 2. **Core User Journey + Swiggy MCP Usage** (0:30 – 1:45)
> 3. **Ecosystem Feasibility & Business Impact** (1:45 – 2:30)

---

## Pre-Recording Setup
1. Run the webapp locally (`cd webapp && npm run dev`) at `1920x1080` or crisp `1440x900` browser viewport (90–100% zoom).
2. Open the **MCP Inspector Drawer** toggle ready on the right side so judges see real JSON-RPC 2.0 payloads calling `mcp.swiggy.com/dineout`, `mcp.swiggy.com/food`, and `mcp.swiggy.com/im`.
3. Record clean screen + clear voiceover (OBS / Loom / Clipchamp). **Remember:** Do NOT set the YouTube/Loom link to public discovery without Swiggy's permission; use an accessible unlisted/private-link setting strictly for the Tally submission form.

---

## Shot-by-Shot Script

### [0:00 – 0:28] Hook & Problem–Solution Fit
- **Screen:** Start on the **Swiggy CampusSync** hero & Student Allowance Guardrail bar.
- **Voiceover:**
  > *"Every month, college students hit two walls on Swiggy: solo ₹150 cravings get inflated 50% by checkout fees—causing students to churn offline after Day 18 of their allowance—while campus-belt Dineout restaurants sit 60% empty between lectures because Food, Dineout, and Instamart live in separate tabs. Today, even Swiggy's own MCP servers (`food`, `dineout`, and `im`) don't share context across domains. **Swiggy CampusSync** unifies them into one constraint-first AI decision engine."*

### [0:28 – 1:15] Journey 1 — Off-Peak Dineout Shift + Live Swiggy MCP Orchestration
- **Screen:**
  1. Click the preset chip: **"5 Friends • 4:15 PM Post-Lab • ₹175/head max • 2 Pure-Veg • Near Gate 2"**.
  2. Click **"Run CampusSync MCP Agent"**.
  3. Immediately point to the **Live Swiggy MCP Inspector** on the right showing parallel JSON-RPC 2.0 calls:
     - `mcp.swiggy.com/dineout` → `search_restaurants_dineout` + `get_available_slots`
     - `mcp.swiggy.com/food` → `get_addresses` + `search_restaurants` + `get_restaurant_menu`
     - `mcp.swiggy.com/im` → `search_products`
  4. Highlight the **Cross-Domain Decision Matrix**:
     - Solo/Group Delivery = **₹228/head all-in** (high fees + 38 min wait).
     - **Recommended Route A — Off-Peak Dineout Shift** = **₹164/head all-in** (inclusive of GST, Student Rewards 20% off, and off-peak 4:15 PM table slot—4-min walk from Gate 2, **₹0 delivery cost for Swiggy**).
  5. Click **"Lock Off-Peak Table & Generate Squad Split"** → show `book_table` RPC firing, Squad Poll Link copied, and instant UPI split breakdown.
- **Voiceover:**
  > *"Instead of 30 minutes arguing on WhatsApp, CampusSync parses natural campus constraints and orchestrates Swiggy's Dineout, Food, and Instamart MCP servers in parallel. Notice how it computes true all-in per-head cost—exposing that shifting this 4:15 PM group to an idle Dineout table saves ₹64 per student while eliminating rider cost for Swiggy. One click fires `book_table` and creates an instant UPI split link."*

### [1:15 – 1:50] Journey 2 — Late-Night Hostel Gate Batch & Month-End Guardrail
- **Screen:**
  1. Toggle **Allowance Guardrail** to **"Day 22 • Month-End Stretch Mode (₹140/day cap)"**.
  2. Click preset: **"11:30 PM Hostel Block B • Late-Night Craving • ₹145 max"**.
  3. Show how CampusSync automatically skips closed/distant dine-in and compares:
     - **Route B — Hostel Gate Micro-Batch (2/5 seats filled, closes in 09:42)** → joins an existing Hostel Block B wave, cutting delivery + platform markup from ₹54 down to ₹12 (`update_food_cart` RPC).
     - **Route C — Instamart 10-Min Dorm Pack** → ₹118 high-satiety dorm option (`update_cart` RPC on `mcp.swiggy.com/im`) so the student never leaves Swiggy for street stalls.
- **Voiceover:**
  > *"At 11:30 PM on Day 22 of the month, Dineout isn't the answer. CampusSync activates Month-End Stretch Mode and routes the student into an active 15-minute Hostel Gate Micro-Batch—splitting rider cost across 5 hostel orders via `update_food_cart`—or offers a ₹118 Instamart Dorm Pack so Swiggy retains the student even when allowances run low."*

### [1:50 – 2:30] Ecosystem Feasibility & Swiggy Business Impact
- **Screen:** Click the top switcher across **Restaurant Yield View** → **Rider Gate-Batch View** → **Swiggy Unit Economics View**.
- **Voiceover:**
  > *"CampusSync isn't a discount giveaway—it's a three-sided marketplace flywheel. Campus restaurants fill idle 2–5:30 PM tables without packaging waste. Delivery partners drop 5 batched hostel orders in one Main Gate stop instead of waiting 12 minutes per solo order. And Swiggy lifts contribution margin, boosts Dineout student adoption, and eliminates Week-3 allowance churn—built directly on Swiggy's existing MCP infrastructure and Student Rewards."*
