import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  MapPin,
  Sparkles,
  Store,
  Truck,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { CAMPUS_PRESETS, CAMPUS_ZONES } from '../data/campusCatalog';
import type { CampusConstraints, McpServerId, RouteOption } from '../types/campus';

interface StudentCopilotViewProps {
  constraints: CampusConstraints;
  onConstraintsChange: (next: CampusConstraints) => void;
  onRunAgent: (override?: CampusConstraints) => void;
  isRunning: boolean;
  routes: RouteOption[];
  baselineSoloAllIn: number;
  onCommitRoute: (route: RouteOption) => void;
}

const SERVER_STYLE: Record<McpServerId, { label: string; badge: string; icon: typeof Store }> = {
  dineout: {
    label: 'Swiggy Dineout MCP',
    badge: 'bg-purple-50 text-purple-700 ring-purple-200',
    icon: UtensilsCrossed,
  },
  food: {
    label: 'Swiggy Food MCP',
    badge: 'bg-orange-50 text-[#FC8019] ring-orange-200',
    icon: Truck,
  },
  im: {
    label: 'Swiggy Instamart MCP',
    badge: 'bg-sky-50 text-sky-700 ring-sky-200',
    icon: Zap,
  },
};

function formatCountdown(totalSecs: number): string {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function StudentCopilotView({
  constraints,
  onConstraintsChange,
  onRunAgent,
  isRunning,
  routes,
  baselineSoloAllIn,
  onCommitRoute,
}: StudentCopilotViewProps) {
  const [customDishOverrides, setCustomDishOverrides] = useState<Record<string, string[]>>({});

  const toggleDish = (routeId: string, itemName: string, defaultNames: string[]) => {
    setCustomDishOverrides((prev) => {
      const current = prev[routeId] ?? defaultNames;
      const exists = current.includes(itemName);
      const next = exists
        ? current.length > 1
          ? current.filter((n) => n !== itemName)
          : current
        : [...current, itemName];
      return { ...prev, [routeId]: next };
    });
  };

  const getAdjustedRoute = (route: RouteOption): RouteOption => {
    if (!route.menuItems || route.menuItems.length === 0) return route;
    const defaultSelected = [route.menuItems[0].name];
    const selectedNames = customDishOverrides[route.id] ?? defaultSelected;
    if (!customDishOverrides[route.id]) return route;

    const picked = route.menuItems.filter((m) => selectedNames.includes(m.name));
    const sum = picked.reduce((acc, m) => acc + m.price, 0);
    const gst = Math.round(sum * 0.05);
    const allIn = Math.max(
      79,
      sum +
        gst +
        route.breakdown.deliveryAndPlatformFee +
        route.breakdown.packagingFee -
        route.breakdown.studentRewardsSavings -
        route.breakdown.campusSyncSavings
    );
    return {
      ...route,
      breakdown: {
        ...route.breakdown,
        baseMenuPerHead: sum,
        gstAndTaxes: gst,
        allInPerHead: allIn,
      },
    };
  };

  const adjustedRoutes = routes.map(getAdjustedRoute);
  const bestRoute = adjustedRoutes[0];
  const maxSavingsPerHead = bestRoute
    ? Math.max(0, baselineSoloAllIn - bestRoute.breakdown.allInPerHead)
    : 0;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#FC8019] ring-1 ring-orange-200">
              <Cpu className="h-3.5 w-3.5" />
              Backend MCP Orchestrator • Live Campus Inventory
            </span>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-[#171A29] sm:text-2xl">
              What&apos;s your squad&apos;s constraint right now?
            </h1>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Zero tab-hopping • Live Partner &amp; Batch Pricing
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CAMPUS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                const next: CampusConstraints = {
                  ...preset.constraints,
                  monthEndStretch:
                    constraints.monthEndStretch || Boolean(preset.recommendedStretch),
                };
                onConstraintsChange(next);
                onRunAgent(next);
              }}
              className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-left transition-all hover:border-[#FC8019] hover:bg-orange-50/40 cursor-pointer"
            >
              <div>
                <div className="text-xs font-bold text-[#171A29] group-hover:text-[#FC8019]">
                  {preset.title}
                </div>
                <div className="text-[10px] font-semibold text-slate-500">{preset.tag}</div>
              </div>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onRunAgent();
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={constraints.prompt}
            onChange={(e) =>
              onConstraintsChange({ ...constraints, prompt: e.target.value })
            }
            placeholder="e.g. 5 friends, 4:15 PM post-lab break, ₹175/head max, 2 pure-veg, near Gate 2"
            className="flex-1 rounded-2xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm font-medium text-[#171A29] placeholder:text-slate-400 focus:border-[#FC8019] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FC8019]/20"
          />
          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FC8019] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#e56d0b] disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {isRunning ? 'Orchestrating MCP...' : 'Run CampusSync MCP'}
          </button>
        </form>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <label className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Users className="h-3 w-3 text-[#FC8019]" /> Squad Size
            </span>
            <select
              value={constraints.squadSize}
              onChange={(e) =>
                onConstraintsChange({
                  ...constraints,
                  squadSize: Number(e.target.value),
                  vegMembers: Math.min(constraints.vegMembers, Number(e.target.value)),
                })
              }
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-[#171A29] focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Student (Solo)' : 'Students'}
                </option>
              ))}
            </select>
          </label>

          <label className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-500">Max All-In / Head</span>
            <div className="mt-0.5 flex items-center gap-1">
              <span className="text-xs font-bold text-[#171A29]">₹</span>
              <input
                type="number"
                min={90}
                max={600}
                step={10}
                value={constraints.maxPerHead}
                onChange={(e) =>
                  onConstraintsChange({
                    ...constraints,
                    maxPerHead: Number(e.target.value) || 150,
                  })
                }
                className="w-full bg-transparent text-xs font-bold text-[#171A29] focus:outline-none"
              />
            </div>
          </label>

          <label className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-500">Pure-Veg Members</span>
            <select
              value={constraints.vegMembers}
              onChange={(e) =>
                onConstraintsChange({ ...constraints, vegMembers: Number(e.target.value) })
              }
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-emerald-700 focus:outline-none"
            >
              {Array.from({ length: constraints.squadSize + 1 }, (_, i) => i).map((v) => (
                <option key={v} value={v}>
                  {v} Pure-Veg
                </option>
              ))}
            </select>
          </label>

          <label className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <MapPin className="h-3 w-3 text-[#FC8019]" /> Campus Zone
            </span>
            <select
              value={constraints.campusZone}
              onChange={(e) =>
                onConstraintsChange({ ...constraints, campusZone: e.target.value })
              }
              className="mt-0.5 w-full truncate bg-transparent text-xs font-bold text-[#171A29] focus:outline-none"
            >
              {CAMPUS_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {routes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
            <p className="text-xs text-rose-950">
              <strong>The Old Siloed Way (Solo Swiggy Delivery):</strong> A standard solo order
              costs{' '}
              <strong className="line-through">₹{baselineSoloAllIn}/head</strong> after ₹42
              delivery/platform + ₹16 packaging + GST.{' '}
              <span className="font-semibold text-emerald-700">
                CampusSync saves ₹{maxSavingsPerHead}/student (₹
                {maxSavingsPerHead * constraints.squadSize} for your squad).
              </span>
            </p>
          </div>
          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
            ~48% Fee Markup Eliminated
          </span>
        </div>
      )}

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {adjustedRoutes.map((route) => {
          const meta = SERVER_STYLE[route.server];
          const ServerIcon = meta.icon;
          const underCap = route.breakdown.allInPerHead <= constraints.maxPerHead;
          const savedVsSolo = Math.max(
            0,
            route.baselineComparisonPerHead - route.breakdown.allInPerHead
          );
          const defaultNames = route.menuItems?.length ? [route.menuItems[0].name] : [];
          const activeDishes = customDishOverrides[route.id] ?? defaultNames;

          return (
            <article
              key={route.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-5 transition-all ${
                route.recommended
                  ? 'border-[#FC8019] bg-white shadow-lg ring-2 ring-[#FC8019]/15'
                  : 'border-slate-200 bg-white shadow-xs hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${meta.badge}`}
                  >
                    <ServerIcon className="h-3 w-3" />
                    {meta.label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      route.recommended
                        ? 'bg-[#FC8019] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {route.badge}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-extrabold text-[#171A29]">{route.title}</h3>
                <p className="text-xs font-semibold text-slate-600">{route.partnerName}</p>
                <p className="mt-1 text-xs text-slate-500">{route.cuisineOrItems}</p>

                {route.menuItems && route.menuItems.length > 0 && (
                  <div className="mt-2.5">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Tap items to customize per-head cart
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {route.menuItems.map((item) => {
                        const selected = activeDishes.includes(item.name);
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => toggleDish(route.id, item.name, defaultNames)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-semibold ring-1 transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#171A29] text-white ring-[#171A29]'
                                : 'bg-slate-50 text-slate-600 ring-slate-200/80 hover:ring-[#FC8019]'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                item.diet === 'Veg' ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            {item.name} • ₹{item.price}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 ring-1 ring-slate-200/70">
                    <MapPin className="h-3 w-3 text-[#FC8019]" />
                    {route.distanceOrGate}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 ring-1 ring-slate-200/70">
                    <Clock className="h-3 w-3 text-[#FC8019]" />
                    {route.etaOrSlot}
                  </span>
                </div>

                {route.batchFill && (
                  <div className="mt-3 rounded-xl bg-orange-50/70 p-2.5 ring-1 ring-orange-200/70">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#171A29]">
                      <span>
                        Live Gate Wave: {route.batchFill.joined}/{route.batchFill.capacity} filled
                      </span>
                      <span className="font-mono text-[#FC8019]">
                        {formatCountdown(route.batchFill.secondsLeft)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-orange-200/60">
                      <div
                        className="h-full rounded-full bg-[#FC8019] transition-all"
                        style={{
                          width: `${(route.batchFill.joined / route.batchFill.capacity) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200/70">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        True All-In / Head
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-[#171A29]">
                          ₹{route.breakdown.allInPerHead}
                        </span>
                        {savedVsSolo > 0 && (
                          <span className="text-xs font-bold text-emerald-600">
                            Save ₹{savedVsSolo}
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                        underCap
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {underCap ? `Within ₹${constraints.maxPerHead} cap` : 'Above cap'}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1 border-t border-slate-200/80 pt-2 text-[11px] text-slate-600">
                    <div className="flex justify-between">
                      <span>Base Food / Combo</span>
                      <span>₹{route.breakdown.baseMenuPerHead}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST &amp; Taxes</span>
                      <span>₹{route.breakdown.gstAndTaxes}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery + Platform + Pack</span>
                      <span
                        className={
                          route.breakdown.deliveryAndPlatformFee + route.breakdown.packagingFee === 0
                            ? 'font-bold text-emerald-600'
                            : ''
                        }
                      >
                        ₹{route.breakdown.deliveryAndPlatformFee + route.breakdown.packagingFee}
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                      <span>Student Rewards + Sync Slot</span>
                      <span>
                        -₹
                        {route.breakdown.studentRewardsSavings +
                          route.breakdown.campusSyncSavings}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  <strong className="text-[#171A29]">Why this wins:</strong> {route.whyThisWins}
                </p>
                <p className="mt-1.5 rounded-xl bg-slate-100/80 px-2.5 py-1.5 text-[11px] text-slate-600">
                  <strong className="text-slate-800">Swiggy Unit Econ:</strong>{' '}
                  {route.swiggyEconomicsNote}
                </p>
              </div>

              <button
                onClick={() => onCommitRoute(route)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition-all cursor-pointer ${
                  route.recommended
                    ? 'bg-[#171A29] text-white hover:bg-slate-800'
                    : 'bg-orange-50 text-[#FC8019] ring-1 ring-orange-200 hover:bg-orange-100'
                }`}
              >
                <span>{route.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
