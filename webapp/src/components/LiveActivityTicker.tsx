import { Zap } from 'lucide-react';
import type { ActivityEvent } from '../types/campus';

interface LiveActivityTickerProps {
  events: ActivityEvent[];
  onSimulatePulse: () => void;
  simulating: boolean;
}

export function LiveActivityTicker({
  events,
  onSimulatePulse,
  simulating,
}: LiveActivityTickerProps) {
  const latest = events[0];

  return (
    <div className="border-b border-slate-200/80 bg-[#171A29] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FC8019] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <Zap className="h-3 w-3" />
            Campus Feed
          </span>
          <span className="truncate text-slate-200">
            {latest ? latest.text : 'Listening for real-time campus batch & Dineout events...'}
          </span>
        </div>

        <button
          onClick={onSimulatePulse}
          disabled={simulating}
          className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-orange-200 transition-colors hover:bg-white/20 disabled:opacity-50 cursor-pointer"
        >
          {simulating ? 'Pulsing...' : '⚡ Simulate Live Campus Order'}
        </button>
      </div>
    </div>
  );
}
