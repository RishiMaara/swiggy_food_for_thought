import type {
  CampusConstraints,
  CampusRealtimeState,
  LiveDineoutSlot,
  LiveGateBatch,
  McpTraceCall,
  ResearchStats,
  RouteOption,
  SquadRoom,
  WalletState,
} from '../types/campus';

async function jsonPost<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchCampusState(): Promise<CampusRealtimeState> {
  const res = await fetch('/api/state');
  if (!res.ok) throw new Error('Failed to load campus state');
  return res.json() as Promise<CampusRealtimeState>;
}

export function orchestrateViaBackend(
  constraints: CampusConstraints,
  options: { parsePrompt?: boolean; oauthToken?: string } = {}
): Promise<{
  constraints: CampusConstraints;
  traces: McpTraceCall[];
  routes: RouteOption[];
  baselineSoloAllIn: number;
}> {
  return jsonPost('/api/mcp/orchestrate', {
    constraints,
    parsePrompt: options.parsePrompt ?? true,
    oauthToken: options.oauthToken || '',
  });
}

export function commitRouteViaBackend(
  route: RouteOption,
  constraints: CampusConstraints
): Promise<{ commitTrace: McpTraceCall; squad: SquadRoom }> {
  return jsonPost('/api/mcp/commit', { route, constraints });
}

export function updateWalletViaBackend(payload: {
  monthlyBudget?: number;
  dayOfMonth?: number;
  resetDemo?: boolean;
}): Promise<WalletState> {
  return jsonPost('/api/wallet', payload);
}

export function joinGateBatchViaBackend(
  batchId: string,
  studentName?: string
): Promise<LiveGateBatch> {
  return jsonPost(`/api/batches/${batchId}/join`, { studentName });
}

export function simulateCampusPulse(): Promise<{ ok: boolean }> {
  return jsonPost('/api/batches/simulate', {});
}

export function updatePartnerFlashSlot(payload: {
  id: string;
  flashActive?: boolean;
  offPeakDiscountPct?: number;
  idleTables?: number;
}): Promise<LiveDineoutSlot> {
  return jsonPost('/api/partner/flash-slot', payload);
}

export async function fetchSquadRoom(squadId: string): Promise<SquadRoom> {
  const res = await fetch(`/api/squads/${squadId}`);
  if (!res.ok) throw new Error('Squad session not found');
  return res.json() as Promise<SquadRoom>;
}

export function toggleSquadPayment(
  squadId: string,
  memberId: string,
  paid?: boolean
): Promise<SquadRoom> {
  return jsonPost(`/api/squads/${squadId}/pay`, { memberId, paid });
}

export function toggleSquadDiet(squadId: string, memberId: string): Promise<SquadRoom> {
  return jsonPost(`/api/squads/${squadId}/diet`, { memberId });
}

export function submitResearchVote(payload: {
  abandonedDueToFees: boolean;
  monthEndDrop: boolean;
  preferOffPeakDineout: boolean;
  preferGateBatch: boolean;
}): Promise<ResearchStats> {
  return jsonPost('/api/research/vote', payload);
}
