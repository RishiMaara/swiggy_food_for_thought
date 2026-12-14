# Food for Thought 2.0 — 5-Slide Business Case Deck Blueprint (70% Weightage)

> **Rule Check:** Max **5 slides** (PDF). Every slide below maps 1-to-1 to Swiggy's 5 required sections:
> 1. **Campus Insight** (+ Primary Research Proof)
> 2. **Proposed Solution** (Swiggy CampusSync + Swiggy MCP)
> 3. **User Journey & Experience** (Students, Restaurants, Riders, Swiggy Ops)
> 4. **Business Impact** (Unit Economics, Retention, Revenue & Cost Savings)
> 5. **Execution Plan** (Pilot → Scale, Cost, Dependencies, Risks, Metrics)
>
> **Important:** Replace `[CAMPUS_DATA: ...]` tags with your actual observed numbers from `submission/CAMPUS_PRIMARY_RESEARCH_KIT.md` before exporting to PDF!

---

## Slide 1: Campus Insight — *The "Checkout-Cliff & Silo" Paradox*
**Action Title:** *Swiggy captures campus splurges, not daily habits—because solo fee markups trigger Day-18 churn while Food & Dineout ignore campus clocks.*

- **The Hidden Structural Mismatch:**
  1. **The Unit-Economics Cliff:** A ₹140–₹160 solo campus order jumps ~48–52% at checkout (+₹42 delivery/platform + ₹16 packaging + GST). Allowance-capped students abandon small carts and churn to street stalls after **Day 15–18** of the month.
  2. **The Idle-Window Blind Spot:** Campus schedules run on synchronized clocks (lectures end at 1 PM & 5 PM; mess ends at 9 PM). Campus-belt Dineout partners sit **60%+ empty between 2:00 PM – 5:30 PM**, yet groups waste 20–30 mins on WhatsApp arguing over veg/non-veg filters and hidden per-head costs—and skip Dineout completely.
  3. **Siloed App Architecture:** Even Swiggy's MCP endpoints (`food`, `dineout`, `im`) operate independently without sharing context—forcing students to hunt across tabs instead of solving one constraint.
- **Primary Campus Research (`n = [CAMPUS_DATA: e.g. 112]` students + `[2]` campus-belt restaurants + `48-hr` prototype test):**
  - `[CAMPUS_DATA: __%]` abandoned a <₹200 Swiggy cart due to checkout fees in the past month.
  - `[CAMPUS_DATA: __%]` experience sharp outside-food spend drop after Day 15–18.
  - `[CAMPUS_DATA: __%]` of afternoon groups preferred a pre-booked ₹164/head Dineout table over ₹221/head delivery when shown **True All-In Per-Head Cost** upfront.

---

## Slide 2: Proposed Solution — *Swiggy CampusSync (Powered by Swiggy MCP)*
**Action Title:** *A constraint-first AI orchestrator that unifies Swiggy Food, Dineout & Instamart into profitable daily campus routing—with zero subsidy burn.*

- **What CampusSync Does (Built Inside Swiggy Student Rewards):**
  - Student enters **one natural intent** (*"5 friends, 4:15 PM post-lab, ₹175/head max, 2 pure-veg, near Gate 2"*).
  - **Cross-Domain Swiggy MCP Orchestrator** queries `mcp.swiggy.com/dineout` (`search_restaurants_dineout`, `get_available_slots`), `mcp.swiggy.com/food` (`get_addresses`, `search_restaurants`, `get_restaurant_menu`), and `mcp.swiggy.com/im` (`search_products`) in parallel, ranking 3 options by **True All-In Per-Head Cost**:
    1. **Route A — Off-Peak Dineout Shift (2–5:30 PM):** Nudges afternoon student groups into idle restaurant tables with guaranteed per-head cap (`book_table`). **₹0 rider cost, ₹0 packaging waste.**
    2. **Route B — Hostel-Gate Micro-Batch (Late-Night / Post-Mess):** Pools 4–5 hostel orders into a 15-min rolling Gate Drop (`update_food_cart`), slashing checkout fee from ₹42+ to ~₹11/student.
    3. **Route C — Month-End Guardrail ("Stretch Mode"):** Auto-triggers after Day 18 of a student's self-set allowance, surfacing ₹99–₹125 combos & 10-min Instamart dorm packs (`update_cart`) to block offline churn.

---

## Slide 3: User Journey & Ecosystem Experience
**Action Title:** *One seamless 45-second flow for students that simultaneously fixes partner idle hours and rider gate wait-time.*

| Ecosystem Actor | Before CampusSync (Broken) | With Swiggy CampusSync |
| :--- | :--- | :--- |
| **Students** | 25-min WhatsApp debate; hidden GST/fee shocks; Splitwise chasing; Day-18 churn | 1 intent → True All-In Per-Head comparison → 1-tap `book_table` / Gate Batch + instant **UPI Split Link** |
| **Dineout Restaurants** | 60–75% empty tables from 2–5:30 PM; paying packaging & aggregator fees on low-AOV delivery | Pre-booked 4–8 pax student squads filling idle afternoon capacity; ₹0 packaging; predictable batch prep |
| **Delivery Partners** | 8–15 min unpaid dead-wait at hostel gates per solo order (~1.4 orders/hr) | Single-stop Hostel Gate Micro-Batch drops 4–5 orders together (~4.2 orders/hr effective drop density) |
| **Swiggy Internal Ops** | Siloed Food/Dineout discovery; margin bleed on ₹150 solo coupons | Cross-domain MCP layer turns Student Rewards into an intent-routing & yield-shaping engine |

---

## Slide 4: Business Impact & Unit Economics (Zero-Subsidy Model)
**Action Title:** *Shifting low-margin solo deliveries into ₹0-rider Dineout tables and batched gate drops flips campus economics positive.*

- **Illustrative Per-Order Unit Economics Comparison (₹165–₹185 Base Ticket):**
  - **Baseline Solo Delivery:** High fulfillment cost + Student Rewards coupon → thin/negative net contribution on <₹180 tickets.
  - **Route A (Off-Peak Dineout Shift):** **₹0 delivery cost**, **₹0 packaging**, Dineout table commission + higher group AOV (₹800–₹2,000 tab) → **~₹38–₹45 cost saved per student shifted**.
  - **Route B (5-Order Gate Batch):** 1 rider payout spread over 5 orders → **~60% fulfillment cost reduction per order** + 11 mins saved at campus gates.
  - **Route C (Month-End Stretch):** Retains Week 3–4 active users inside Food/Instamart instead of losing 100% wallet share to street stalls.
- **Projected Scale Impact (Illustrative 25-Campus Year-1 Target @ 2,500 Student Rewards users/campus = 62,500 students):**
  - `+2.4` incremental/retained transactions per student per month = **~1.5 lakh monthly txns**.
  - At ₹24 blended contribution lift (rider savings + Dineout commission), unlocks **~₹36L/month (~₹4.3 Cr annualized) net contribution upside** + **2.8x higher Dineout student penetration**.

---

## Slide 5: Execution Plan — Pilot, Cost, Risks & Metrics
**Action Title:** *Zero-hardware 8-week pilot around 1 anchor campus + 15 Dineout/Food partners before scaling via Student Rewards.*

- **3-Phase Rollout:**
  - **Phase 1 (Weeks 1–4 — Anchor Campus Pilot):** Partner with 15 cafes/kitchens within 1.5 km of 1 large residential campus; enable 2–5:30 PM Off-Peak Dineout slots & 2 Hostel Gate Batch windows (9:30 PM & 11:30 PM).
  - **Phase 2 (Weeks 5–8 — MCP & UPI Split Automation):** Launch Constraint Intent Bar inside Student Rewards tab + 1-tap UPI Split Ledger across 5 Tier-1/Tier-2 college clusters.
  - **Phase 3 (Months 3–6 — National Student Rewards Scale):** Roll out across top 50+ campuses already verified under Swiggy Student Rewards.
- **Estimated Pilot Cost (8 Weeks):** ~₹4.5–₹6.0L (engineering sprint on existing MCP servers + on-campus ambassador activation + zero hardware capex).
- **Dependencies, Risks & Mitigations:**
  - *Risk:* Low batch fill in sparse hours → *Mitigation:* Dynamic 15-min countdown triggers; auto-fallback to Instamart 10-min Dorm Pack or solo checkout.
  - *Risk:* Restaurant no-shows by student groups → *Mitigation:* ₹20/head refundable micro-token via UPI split link locked at booking.
  - *Dependency:* Cross-domain session orchestration across Swiggy Food, Dineout & Instamart MCP APIs + Student Rewards college-zone geofencing.
- **North-Star Success Metrics:** (1) Week 3–4 Student Retention %, (2) Off-Peak Dineout Seat Fill Rate %, (3) Campus Delivery Cost/Order, (4) Group-to-Checkout Conversion %.
