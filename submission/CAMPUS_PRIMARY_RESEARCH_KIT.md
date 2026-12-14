# Swiggy Food for Thought 2.0 — Campus Primary Research Kit

> **Why this matters:** Primary research is **mandatory** for the 70% Business Case PDF. Judges specifically look for *how real campus data directly shaped your proposed solution*. Run this in **48–72 hours** to collect 80–150+ authentic student responses + 1 live micro-experiment.

---

## Part 1: 10-Question Campus Survey (Google Form Ready)

**Form Title:** *Campus Food & Hangout Reality Check (2-Min Survey)*  
**Target Sample:** 100+ students across hostels & day-scholars on your campus (aim for mix of 1st–4th year / PG).

1. **Living setup:**
   - Hostel / PG near campus
   - Day scholar (commuting from home)
2. **Approx. monthly budget for outside food, snacks & dining out (excluding mess fees):**
   - Under ₹2,000 | ₹2,000–₹4,000 | ₹4,000–₹6,000 | Above ₹6,000
3. **In which part of the month does your outside food spending drop sharply ("Allowance Cliff")?**
   - Days 1–10 | Days 11–18 | Days 19–30 | Steady throughout the month
4. **How often have you built a Swiggy cart under ₹200 and abandoned it at checkout due to delivery + platform + packaging fees?**
   - Never | 1–2 times/month | 3–5 times/month | Almost every week
5. **When dining out with 3+ friends near campus, what is the BIGGEST reason you skip Swiggy Dineout and end up at an unorganized tapri/dhaba?**
   - Takes 20+ mins on WhatsApp to agree on budget/veg/distance
   - Final per-head cost (after GST/service charge/discount) isn't clear upfront
   - Collecting split money afterwards (Splitwise/UPI fatigue)
   - Never thought to check Dineout for quick afternoon breaks
6. **During which campus time slots are you most likely to eat out or order with friends?** *(Multi-select)*
   - Post-lecture afternoon gap (2:00 PM – 5:30 PM)
   - Dinner / Mess-skip window (8:00 PM – 10:00 PM)
   - Late-night study / hostel craving (10:30 PM – 1:30 AM)
   - Weekend treats / club events
7. **If Swiggy showed a guaranteed "All-In Per-Head Cost" (e.g., ₹165/person incl. GST) at a nearby Dineout café during a 2–5 PM gap—cheaper than ordering delivery—how likely are you to walk 5–10 mins with friends?**
   - 1 (Not likely) to 5 (Very likely)
8. **For late-night hostel orders, would you wait up to 15 minutes for a shared "Hostel Gate Batch" window if it cut checkout fees from ~₹55 down to ~₹12?**
   - Yes, always | Yes, for non-urgent cravings | No, I need immediate solo delivery
9. **How many minutes does your friend group typically spend deciding where/what to eat before an outing or group order?**
   - Under 5 mins | 5–15 mins | 15–30 mins | 30+ mins
10. **Have you registered for Swiggy Student Rewards yet? If not, why?**
    - Yes, active user | Registered, rarely use | Didn't know about it / verification friction

---

## Part 2: 1-on-1 Rapid Campus Interviews (5 Students + 2 Local Restaurant Managers)

### Student Interview Prompts (10 mins each, 5 diverse students)
1. *"Show me your last 3 Swiggy orders and 1 abandoned cart—what made you drop or complete each?"*
2. *"Walk me through the last time 4+ friends tried to decide where to eat between classes or on a birthday."*
3. *"What happens to your food choices in the last 10 days of the month?"*
4. **Concept Reaction:** Show them the **Swiggy CampusSync** webapp on your laptop/phone and record their exact reaction to:
   - Seeing **Off-Peak Dineout vs. Gate-Batch Delivery vs. Instamart Dorm-Pack** side-by-side.
   - Having a live **All-In Per-Head Calculator + UPI Split Link**.

### Campus-Belt Restaurant Owner / Manager Prompts (5 mins each, 2 local cafés/restaurants)
1. *"Which hours between 11 AM and 11 PM are your tables and kitchen most idle?"* (Almost always 2:30 PM – 6:00 PM!)
2. *"If Swiggy sent pre-booked groups of 4–8 students specifically during 2:30–5:30 PM at a fixed combo/off-peak Dineout rate, would you prefer that over paying delivery packaging + aggregator commission?"*
3. *"What is your biggest pain point with campus gate deliveries?"* (Rider wait time, cold food complaints, low-margin small solo tickets).

---

## Part 3: The 48-Hour Campus Micro-Experiment ("Wizard-of-Oz Proof")

Don't just submit survey charts—**run a real 2-day test on your campus**! That separates Top-50 teams from the **National Winner**:

1. **Day 1 (Baseline Observation):** Track 10 hostel/friend group ordering decisions in your wing/class WhatsApp group: record decision time (mins), cart abandonment instances, and final per-head cost.
2. **Day 2 (CampusSync Prototype Test):** Run 10–15 students through the **Swiggy CampusSync webapp** (`webapp/`) for two real scenarios:
   - *Afternoon Break (2–5:30 PM):* Ask them to pick between a solo delivery vs. CampusSync's off-peak Dineout recommendation.
   - *Late-Night Hostel Window:* Ask them to test joining a simulated 15-min Hostel Gate Batch.
3. **Capture 4 Metrics for Slide 1 & Slide 5:**
   - `Decision Time Reduction`: e.g., from X mins on WhatsApp → under 45 seconds.
   - `% Choosing Off-Peak Dineout over Delivery`: when shown All-In Per-Head savings.
   - `% Willing to Batch at Hostel Gate`: when shown fee drop.
   - `SUS / Intent Score`: "Would you use this weekly inside Swiggy?" (% Yes).

---

## Part 4: Exact Numbers to Plug Into Your 5-Slide PDF
Once you finish your survey + micro-experiment, replace the `[CAMPUS_DATA]` placeholders in `submission/5_SLIDE_DECK_CONTENT.md` and `submission/deck.html` with your real observed counts (`n = ...`). Never fabricate survey results—authentic local data from `n = 80–120` students + 2 restaurant interviews + 15 prototype testers is unbeatable.
