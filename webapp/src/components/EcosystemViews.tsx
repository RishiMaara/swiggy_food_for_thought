import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  IndianRupee,
  Layers,
  MapPin,
  PlusCircle,
  TrendingUp,
  Truck,
  Users,
  Utensils,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { HOURLY_RESTAURANT_UTILIZATION } from '../data/campusCatalog';
import type { LiveDineoutSlot, LiveGateBatch, ResearchStats } from '../types/campus';

function formatSecs(totalSecs: number): string {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

interface RestaurantYieldViewProps {
  dineoutSlots: LiveDineoutSlot[];
  onUpdateFlashSlot: (payload: {
    id: string;
    flashActive?: boolean;
    offPeakDiscountPct?: number;
    idleTables?: number;
  }) => void;
}

export function RestaurantYieldView({
  dineoutSlots,
  onUpdateFlashSlot,
}: RestaurantYieldViewProps) {
  return (
    <div className="space-y-6">
      {/* Interactive Partner Flash Controls */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-[11px] font-bold text-purple-700 ring-1 ring-purple-200">
              <Utensils className="h-3.5 w-3.5" />
              Live Partner Yield Console (Changes Update Student Prices Instantly!)
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-[#171A29]">
              Control Off-Peak Campus Flash Tables (2:00 PM – 5:30 PM)
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-slate-600">
              Toggle flash availability or adjust your off-peak discount below—it broadcasts over
              SSE and immediately updates what students see in the Student Copilot tab.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {dineoutSlots.map((slot) => (
            <div
              key={slot.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#171A29]">{slot.partnerName}</h3>
                  <p className="text-xs text-slate-500">
                    {slot.zone} • {slot.windowLabel}
                  </p>
                </div>
                <button
                  onClick={() =>
                    onUpdateFlashSlot({ id: slot.id, flashActive: !slot.flashActive })
                  }
                  className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                    slot.flashActive
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {slot.flashActive ? 'Flash Active ON' : 'Flash Paused'}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                  <div className="text-[11px] text-slate-500">Idle Tables Left</div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-[#171A29]">{slot.idleTables}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          onUpdateFlashSlot({
                            id: slot.id,
                            idleTables: Math.max(1, slot.idleTables - 1),
                          })
                        }
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        onClick={() =>
                          onUpdateFlashSlot({ id: slot.id, idleTables: slot.idleTables + 1 })
                        }
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Off-Peak Discount</span>
                    <strong className="text-[#FC8019]">{slot.offPeakDiscountPct}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={5}
                    value={slot.offPeakDiscountPct}
                    onChange={(e) =>
                      onUpdateFlashSlot({
                        id: slot.id,
                        offPeakDiscountPct: Number(e.target.value),
                      })
                    }
                    className="mt-2.5 h-1.5 w-full cursor-pointer accent-[#FC8019]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hourly Table Utilization Chart */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-[#171A29]">
              Hourly Seat Utilization: Monetizing the 2–5:30 PM Dead Zone
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Comparing baseline afternoon emptiness vs. CampusSync timetable-shifted student squads.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl bg-emerald-50 px-4 py-2 ring-1 ring-emerald-200">
              <div className="text-[10px] font-semibold text-emerald-700">Off-Peak Fill Lift</div>
              <div className="text-base font-extrabold text-emerald-900">+38 pts</div>
            </div>
            <div className="rounded-2xl bg-purple-50 px-4 py-2 ring-1 ring-purple-200">
              <div className="text-[10px] font-semibold text-purple-700">Packaging Saved</div>
              <div className="text-base font-extrabold text-purple-900">₹18 / pax</div>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {HOURLY_RESTAURANT_UTILIZATION.map((slot) => {
            const isDeadZone = slot.baseline < 40;
            return (
              <div key={slot.hour} className="grid grid-cols-12 items-center gap-3 text-xs">
                <div className="col-span-2 font-bold text-slate-700 sm:col-span-1">
                  {slot.hour}
                </div>
                <div className="col-span-7 sm:col-span-8">
                  <div className="relative h-6 w-full overflow-hidden rounded-lg bg-slate-100">
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg bg-slate-300 transition-all"
                      style={{ width: `${slot.baseline}%` }}
                    />
                    <div
                      className={`absolute inset-y-0 left-0 rounded-lg opacity-85 transition-all ${
                        isDeadZone ? 'bg-[#FC8019]' : 'bg-purple-500/40'
                      }`}
                      style={{ width: `${slot.withCampusSync}%` }}
                    />
                    <span className="relative z-10 flex h-full items-center justify-between px-2.5 text-[11px] font-bold text-slate-900">
                      <span>Baseline: {slot.baseline}%</span>
                      <span className="text-slate-950">
                        CampusSync: {slot.withCampusSync}%
                      </span>
                    </span>
                  </div>
                </div>
                <div className="col-span-3 text-right text-[11px] font-semibold text-slate-600">
                  {slot.label}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface RiderGateBatchViewProps {
  gateBatches: LiveGateBatch[];
  onJoinBatch: (batchId: string) => void;
  onSimulatePulse: () => void;
}

export function RiderGateBatchView({
  gateBatches,
  onJoinBatch,
  onSimulatePulse,
}: RiderGateBatchViewProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#FC8019] ring-1 ring-orange-200">
              <Truck className="h-3.5 w-3.5" />
              Live Campus Gate Dispatch &amp; Wave Pooling
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-[#171A29]">
              Ending the 12-Minute Campus Gate Dead-Wait
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-slate-600">
              Every join updates the live student fee (₹55 ÷ pool size) and syncs across all tabs in
              real time. When a wave hits 5/5, the rider dispatches in a single stop.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onSimulatePulse}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#171A29] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5 text-[#FC8019]" />
              Simulate Next Order
            </button>
            <div className="rounded-2xl bg-emerald-600 px-4 py-2 text-white">
              <div className="text-[10px] text-emerald-100">Gate-Batch Density</div>
              <div className="text-base font-extrabold">4.2 orders/hr</div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {gateBatches.map((batch) => {
            const full = batch.ordersJoined >= batch.targetOrders || batch.status === 'dispatched';
            return (
              <div
                key={batch.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                  full ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#171A29]">
                      <MapPin className="h-3.5 w-3.5 text-[#FC8019]" />
                      {batch.zone}
                    </span>
                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FC8019]">
                      ₹{batch.feePerStudent}/student
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>
                        Pool: {batch.ordersJoined}/{batch.targetOrders} Orders
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-[#171A29]">
                        <Clock className="h-3 w-3 text-[#FC8019]" />
                        {full ? 'DISPATCHED' : formatSecs(batch.secondsLeft)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all ${
                          full ? 'bg-emerald-600' : 'bg-[#FC8019]'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            (batch.ordersJoined / batch.targetOrders) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {batch.participants.map((p, idx) => (
                      <span
                        key={`${p}-${idx}`}
                        className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200"
                      >
                        {p}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <div>
                      <strong>Rider:</strong> {batch.rider}
                    </div>
                    <div className="text-emerald-700">
                      <strong>Idle Wait Saved:</strong> {batch.avgWaitSaved} per wave
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onJoinBatch(batch.id)}
                  disabled={full}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#171A29] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:bg-emerald-600 disabled:opacity-90 cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  {full ? 'Rider Dispatched (5/5 Full)' : 'Join This Gate Wave'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function SwiggyEconomicsView() {
  const [campuses, setCampuses] = useState(25);
  const [activeStudentsPerCampus, setActiveStudentsPerCampus] = useState(2500);

  const totalStudents = campuses * activeStudentsPerCampus;
  const incrementalOrdersPerStudentMonth = 2.4;
  const monthlyIncrementalTxns = Math.round(totalStudents * incrementalOrdersPerStudentMonth);
  const avgNetContributionLiftPerTxn = 24;
  const monthlyContributionImpactLakhs = (
    (monthlyIncrementalTxns * avgNetContributionLiftPerTxn) /
    100000
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <TrendingUp className="h-3.5 w-3.5" />
            Swiggy Ecosystem Business Model &amp; Scale Simulator
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-[#171A29]">
            Illustrative Unit Economics &amp; Scale Projections
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Adjust rollout scale below to model Swiggy contribution margin impact (assumes +2.4
            retained/shifted monthly txns/student and ₹24 avg contribution delta per shifted/batched
            txn).
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Campuses Onboarded (Phase 1 → 3)</span>
              <span className="text-[#FC8019]">{campuses} Campuses</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={campuses}
              onChange={(e) => setCampuses(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-[#FC8019]"
            />
          </label>

          <label className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Active Student Rewards Base / Campus</span>
              <span className="text-[#FC8019]">
                {activeStudentsPerCampus.toLocaleString('en-IN')} Students
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={6000}
              step={250}
              value={activeStudentsPerCampus}
              onChange={(e) => setActiveStudentsPerCampus(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-[#FC8019]"
            />
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Reachable Student Base</span>
              <Layers className="h-4 w-4 text-[#FC8019]" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-[#171A29]">
              {totalStudents.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Verified Student Rewards cohort</p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Incremental Monthly Txns</span>
              <ArrowUpRight className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-[#171A29]">
              {monthlyIncrementalTxns.toLocaleString('en-IN')}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Week 3–4 retention + off-peak shifts
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Monthly Contribution Lift</span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-900">
              ₹{monthlyContributionImpactLakhs}L / mo
            </div>
            <p className="mt-1 text-[11px] text-emerald-700">
              Zero subsidy burn • Rider &amp; Dineout mix shift
            </p>
          </div>

          <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-700">
              <span>Dineout Student Conversion</span>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-purple-900">+2.8x</div>
            <p className="mt-1 text-[11px] text-purple-700">
              Cross-domain MCP nudges during 2–5:30 PM
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

interface CampusValidationViewProps {
  stats: ResearchStats;
  onSubmitVote: (payload: {
    abandonedDueToFees: boolean;
    monthEndDrop: boolean;
    preferOffPeakDineout: boolean;
    preferGateBatch: boolean;
  }) => Promise<void>;
}

export function CampusValidationView({ stats, onSubmitVote }: CampusValidationViewProps) {
  const [abandoned, setAbandoned] = useState(true);
  const [monthEnd, setMonthEnd] = useState(true);
  const [preferDineout, setPreferDineout] = useState(true);
  const [preferBatch, setPreferBatch] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const pct = (count: number) =>
    stats.totalResponses > 0 ? Math.round((count / stats.totalResponses) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitVote({
      abandonedDueToFees: abandoned,
      monthEndDrop: monthEnd,
      preferOffPeakDineout: preferDineout,
      preferGateBatch: preferBatch,
    });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#FC8019] ring-1 ring-orange-200">
          <ClipboardCheck className="h-3.5 w-3.5" />
          Live Campus Primary Research Capture
        </span>
        <h2 className="mt-2 text-xl font-extrabold text-[#171A29]">
          Collect Real Student Concept-Test Votes
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Share this screen with classmates during your 48-hour campus test—responses persist to
          the backend DB and update your Slide 1 metrics in real time.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          {[
            {
              label: 'Abandoned a <₹200 Swiggy cart in the past month due to checkout fees?',
              val: abandoned,
              set: setAbandoned,
            },
            {
              label: 'Outside food spend drops sharply after Day 15–18 ("Allowance Cliff")?',
              val: monthEnd,
              set: setMonthEnd,
            },
            {
              label: 'Would walk 5 mins for a ₹164 Off-Peak Dineout table instead of ₹221 delivery?',
              val: preferDineout,
              set: setPreferDineout,
            },
            {
              label: 'Would wait 10–15 mins for a Hostel Gate Batch if fees drop from ₹55 to ₹11?',
              val: preferBatch,
              set: setPreferBatch,
            },
          ].map((q) => (
            <label
              key={q.label}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-800 hover:border-[#FC8019]"
            >
              <span>{q.label}</span>
              <input
                type="checkbox"
                checked={q.val}
                onChange={(e) => q.set(e.target.checked)}
                className="h-4 w-4 accent-[#FC8019]"
              />
            </label>
          ))}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#171A29] px-5 py-3 text-xs font-extrabold text-white hover:bg-slate-800 cursor-pointer"
          >
            {submitted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Response Saved &amp; Broadcasted!
              </>
            ) : (
              <>
                <Users className="h-4 w-4 text-[#FC8019]" />
                Log Campus Concept-Test Vote
              </>
            )}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Live Aggregated Campus Proof
            </span>
            <h3 className="text-xl font-extrabold text-[#171A29]">
              Sample Size: n = {stats.totalResponses} Students
            </h3>
          </div>
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200">
            Ready for Slide 1
          </span>
        </div>

        <div className="mt-5 space-y-4">
          {[
            {
              title: 'Abandoned <₹200 Cart Due to Fees',
              count: stats.abandonedDueToFees,
              color: 'bg-rose-500',
            },
            {
              title: 'Hit Month-End Allowance Cliff (Day 15–18+)',
              count: stats.monthEndDrop,
              color: 'bg-amber-500',
            },
            {
              title: 'Prefer Off-Peak Dineout Shift (₹164 vs ₹221)',
              count: stats.preferOffPeakDineout,
              color: 'bg-purple-600',
            },
            {
              title: 'Willing to Join 15-Min Hostel Gate Batch',
              count: stats.preferGateBatch,
              color: 'bg-[#FC8019]',
            },
          ].map((bar) => {
            const p = pct(bar.count);
            return (
              <div key={bar.title}>
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{bar.title}</span>
                  <span>
                    {p}% ({bar.count}/{stats.totalResponses})
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${bar.color}`}
                    style={{ width: `${p}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/80">
          <p className="text-xs text-slate-600">
            Open the 5-Slide Deck and click <strong>Sync Live Campus Poll</strong> to auto-populate
            Slide 1.
          </p>
          <a
            href="/deck"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#e56d0b]"
          >
            Open 5-Slide PDF Deck
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
