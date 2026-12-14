import {
  Activity,
  Building2,
  ClipboardCheck,
  GraduationCap,
  LineChart,
  Radio,
  Terminal,
  Truck,
  Users,
} from 'lucide-react';
import type { PerspectiveTab } from '../types/campus';

interface NavbarProps {
  activeTab: PerspectiveTab;
  onTabChange: (tab: PerspectiveTab) => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  traceCount: number;
  sseConnected: boolean;
  connectedClients: number;
}

const TABS: { id: PerspectiveTab; label: string; icon: typeof Users }[] = [
  { id: 'student', label: 'Student Copilot', icon: Users },
  { id: 'restaurant', label: 'Restaurant Yield', icon: Building2 },
  { id: 'rider', label: 'Rider Gate-Batch', icon: Truck },
  { id: 'business', label: 'Swiggy Economics', icon: LineChart },
  { id: 'research', label: 'Campus Poll', icon: ClipboardCheck },
];

export function Navbar({
  activeTab,
  onTabChange,
  inspectorOpen,
  onToggleInspector,
  traceCount,
  sseConnected,
  connectedClients,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FC8019] to-[#E85D04] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-[#171A29]">
                Swiggy <span className="text-[#FC8019]">CampusSync</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${
                  sseConnected
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                    : 'bg-amber-50 text-amber-700 ring-amber-200'
                }`}
              >
                <Radio className="h-2.5 w-2.5" />
                {sseConnected ? `LIVE • ${Math.max(1, connectedClients)} Tab` : 'Reconnecting...'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Real-Time Cross-Domain MCP &amp; Campus Demand Engine
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#171A29] shadow-sm ring-1 ring-slate-200/70'
                    : 'text-slate-600 hover:text-[#171A29]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#FC8019]' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleInspector}
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
            inspectorOpen
              ? 'bg-[#171A29] text-white shadow-md'
              : 'bg-slate-900/5 text-[#171A29] hover:bg-slate-900/10 ring-1 ring-slate-200'
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <Terminal className="h-3.5 w-3.5 text-[#FC8019]" />
          <span>Swiggy MCP Live</span>
          <span className="rounded-md bg-[#FC8019]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FC8019]">
            {traceCount} RPC
          </span>
          <Activity className="h-3 w-3 opacity-60" />
        </button>
      </div>
    </header>
  );
}
