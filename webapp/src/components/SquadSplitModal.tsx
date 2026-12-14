import { Check, CheckCircle2, Copy, ExternalLink, QrCode, Share2, X } from 'lucide-react';
import { useState } from 'react';
import type { McpTraceCall, SquadRoom } from '../types/campus';

interface SquadSplitModalProps {
  squad: SquadRoom | null;
  commitTrace: McpTraceCall | null;
  onTogglePaid: (squadId: string, memberId: string) => void;
  onToggleDiet: (squadId: string, memberId: string) => void;
  onClose: () => void;
}

export function SquadSplitModal({
  squad,
  commitTrace,
  onTogglePaid,
  onToggleDiet,
  onClose,
}: SquadSplitModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!squad) return null;

  const shareUrl = `${window.location.origin}/?squad=${squad.id}`;
  const paidCount = squad.members.filter((m) => m.paid).length;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                Live Squad Room • {squad.id}
              </span>
              <h3 className="text-lg font-extrabold text-[#171A29]">{squad.partnerName}</h3>
              <p className="text-xs text-slate-500">
                {squad.etaOrSlot} • {squad.campusZone}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>All-In Guaranteed Per-Head</span>
            <span className="text-base font-extrabold text-[#171A29]">₹{squad.allInPerHead}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-600">
            <span>
              Total Pooled Tab ({squad.members.length} students • {paidCount}/
              {squad.members.length} paid)
            </span>
            <span className="font-bold text-slate-800">₹{squad.totalAmount}</span>
          </div>
          {commitTrace && (
            <div className="mt-2.5 rounded-xl bg-slate-900 px-3 py-2 font-mono text-[11px] text-emerald-300">
              RPC {commitTrace.endpoint} → {commitTrace.toolName}() [{commitTrace.latencyMs}ms]:{' '}
              {JSON.stringify(commitTrace.responseSummary)}
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Collaborative Squad Link (Syncs Across Tabs)
            </h4>
            <a
              href={shareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FC8019] hover:underline"
            >
              Open 2nd Tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Share2 className="h-4 w-4 shrink-0 text-[#FC8019]" />
            <span className="truncate font-mono text-[11px] text-slate-600">{shareUrl}</span>
            <button
              onClick={handleCopy}
              className="ml-auto flex shrink-0 items-center gap-1 rounded-lg bg-[#171A29] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              {copiedLink ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copiedLink ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {squad.members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3 py-2"
            >
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => onToggleDiet(squad.id, m.id)}
                  title="Click to toggle Veg / Non-Veg preference live"
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ring-1 cursor-pointer ${
                    m.diet === 'Veg'
                      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                      : 'bg-rose-50 text-rose-700 ring-rose-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      m.diet === 'Veg' ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  {m.diet}
                </button>
                <div>
                  <div className="text-xs font-bold text-[#171A29]">{m.name}</div>
                  <div className="font-mono text-[10px] text-slate-400">{m.upiId}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-extrabold text-slate-800">₹{m.shareAmount}</span>
                <button
                  onClick={() => onTogglePaid(squad.id, m.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    m.paid
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-orange-50 text-[#FC8019] ring-1 ring-orange-200 hover:bg-orange-100'
                  }`}
                >
                  {m.paid ? 'Paid via UPI ✓' : 'Pay / Mark Paid'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-orange-50/70 px-4 py-3 ring-1 ring-orange-200/70">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-[#FC8019]" />
            <p className="text-xs text-slate-700">
              Real-time state persisted in backend DB. Every UPI toggle broadcasts instantly over
              SSE to all open squad tabs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
