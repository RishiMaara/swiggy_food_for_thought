import { CheckCircle2, KeyRound, Loader2, Server, Shield, Terminal, X } from 'lucide-react';
import { useState } from 'react';
import type { McpServerId, McpTraceCall } from '../types/campus';

interface McpInspectorDrawerProps {
  open: boolean;
  onClose: () => void;
  traces: McpTraceCall[];
  oauthToken: string;
  onOauthTokenChange: (token: string) => void;
}

const SERVER_BADGE: Record<McpServerId, { label: string; color: string }> = {
  dineout: {
    label: 'mcp.swiggy.com/dineout',
    color: 'bg-purple-500/20 text-purple-300 ring-purple-400/30',
  },
  food: {
    label: 'mcp.swiggy.com/food',
    color: 'bg-orange-500/20 text-orange-300 ring-orange-400/30',
  },
  im: {
    label: 'mcp.swiggy.com/im',
    color: 'bg-sky-500/20 text-sky-300 ring-sky-400/30',
  },
};

export function McpInspectorDrawer({
  open,
  onClose,
  traces,
  oauthToken,
  onOauthTokenChange,
}: McpInspectorDrawerProps) {
  const [bridgeMode, setBridgeMode] = useState<'sandbox' | 'oauth-local'>(
    oauthToken ? 'oauth-local' : 'sandbox'
  );

  if (!open) return null;

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-800 bg-[#0F1219] text-slate-100 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h3 className="text-sm font-bold text-white">Swiggy MCP Live Orchestrator</h3>
            <p className="text-[11px] text-slate-400">
              Backend JSON-RPC 2.0 Audit Stream • Persistent
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-slate-800 bg-slate-900/60 px-4 py-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            Execution Bridge:
          </span>
          <div className="flex rounded-lg bg-slate-800 p-0.5">
            <button
              onClick={() => {
                setBridgeMode('sandbox');
                onOauthTokenChange('');
              }}
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                bridgeMode === 'sandbox' ? 'bg-[#FC8019] text-white' : 'text-slate-400'
              }`}
            >
              Campus Backend DB
            </button>
            <button
              onClick={() => setBridgeMode('oauth-local')}
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                bridgeMode === 'oauth-local' ? 'bg-[#FC8019] text-white' : 'text-slate-400'
              }`}
            >
              Swiggy OAuth Proxy
            </button>
          </div>
        </div>
        {bridgeMode === 'oauth-local' && (
          <div className="mt-2 space-y-1.5">
            <label className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5">
              <KeyRound className="h-3.5 w-3.5 text-amber-400" />
              <input
                type="password"
                value={oauthToken}
                onChange={(e) => onOauthTokenChange(e.target.value)}
                placeholder="Paste Swiggy Builders OAuth 2.1 Bearer token..."
                className="w-full bg-transparent font-mono text-[10px] text-white placeholder:text-slate-500 focus:outline-none"
              />
            </label>
            <p className="font-mono text-[10px] text-slate-400">
              When provided, Node server forwards real POSTs to mcp.swiggy.com/&#123;food,dineout,im&#125;.
            </p>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {traces.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            Run any campus query to inspect real-time backend JSON-RPC calls across Swiggy Food,
            Dineout, and Instamart.
          </div>
        ) : (
          traces.map((trace) => {
            const badge = SERVER_BADGE[trace.server];
            return (
              <div
                key={trace.id}
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ring-1 ${badge.color}`}
                  >
                    <Server className="h-2.5 w-2.5" />
                    {badge.label}
                  </span>
                  <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                    {trace.mode === 'live-proxy' && (
                      <span className="rounded bg-emerald-500/20 px-1 text-[9px] text-emerald-300">
                        LIVE HTTP
                      </span>
                    )}
                    <span>{trace.latencyMs}ms</span>
                    {trace.status === 'running' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FC8019]" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">{trace.toolName}()</span>
                  <span className="font-mono text-[10px] text-slate-500">{trace.timestamp}</span>
                </div>

                <pre className="mt-2 overflow-x-auto rounded-lg bg-black/50 p-2 font-mono text-[10px] leading-relaxed text-slate-300">
                  {JSON.stringify(trace.requestPayload.params, null, 2)}
                </pre>

                {trace.status === 'success' && (
                  <pre className="mt-1.5 overflow-x-auto rounded-lg bg-emerald-950/30 p-2 font-mono text-[10px] leading-relaxed text-emerald-300 ring-1 ring-emerald-500/20">
                    {JSON.stringify(trace.responseSummary, null, 2)}
                  </pre>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
