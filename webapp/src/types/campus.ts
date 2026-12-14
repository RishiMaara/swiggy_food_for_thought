export type McpServerId = 'dineout' | 'food' | 'im';

export type PerspectiveTab = 'student' | 'restaurant' | 'rider' | 'business' | 'research';

export type TimeWindowMode = 'off-peak' | 'late-night' | 'treat';

export interface CampusConstraints {
  prompt: string;
  squadSize: number;
  maxPerHead: number;
  vegMembers: number;
  campusZone: string;
  timeLabel: string;
  windowMode: TimeWindowMode;
  monthEndStretch: boolean;
}

export interface CampusPreset {
  id: string;
  title: string;
  tag: string;
  constraints: Omit<CampusConstraints, 'monthEndStretch'>;
  recommendedStretch?: boolean;
}

export interface CostBreakdown {
  baseMenuPerHead: number;
  gstAndTaxes: number;
  deliveryAndPlatformFee: number;
  packagingFee: number;
  studentRewardsSavings: number;
  campusSyncSavings: number;
  allInPerHead: number;
}

export interface MenuItemHighlight {
  name: string;
  diet: 'Veg' | 'Non-Veg';
  price: number;
}

export type RouteKind =
  | 'dineout_offpeak'
  | 'food_gate_batch'
  | 'instamart_dorm'
  | 'baseline_solo';

export interface RouteOption {
  id: string;
  kind: RouteKind;
  server: McpServerId;
  partnerId?: string;
  batchId?: string;
  badge: string;
  title: string;
  partnerName: string;
  cuisineOrItems: string;
  menuItems?: MenuItemHighlight[];
  distanceOrGate: string;
  etaOrSlot: string;
  vegFriendly: boolean;
  recommended: boolean;
  breakdown: CostBreakdown;
  baselineComparisonPerHead: number;
  whyThisWins: string;
  swiggyEconomicsNote: string;
  batchFill?: {
    joined: number;
    capacity: number;
    secondsLeft: number;
  };
  actionLabel: string;
  mcpActionTool: string;
}

export interface McpTraceCall {
  id: string;
  timestamp: string;
  server: McpServerId;
  endpoint: string;
  toolName: string;
  status: 'running' | 'success';
  mode?: 'campus-backend-db' | 'live-proxy';
  latencyMs: number;
  requestPayload: Record<string, unknown>;
  responseSummary: Record<string, unknown>;
}

export interface SquadSplitMember {
  id: string;
  name: string;
  diet: 'Veg' | 'Non-Veg';
  upiId: string;
  shareAmount: number;
  paid: boolean;
  vote?: string;
}

export interface SquadRoom {
  id: string;
  partnerName: string;
  routeTitle: string;
  server: McpServerId;
  allInPerHead: number;
  totalAmount: number;
  vegMembers: number;
  campusZone: string;
  etaOrSlot: string;
  createdAt: string;
  members: SquadSplitMember[];
}

export interface WalletTransaction {
  id: string;
  timestamp: string;
  title: string;
  routeKind: RouteKind;
  amount: number;
  saved: number;
}

export interface WalletState {
  monthlyBudget: number;
  dayOfMonth: number;
  spentAmount: number;
  totalSaved: number;
  transactions: WalletTransaction[];
}

export interface LiveGateBatch {
  id: string;
  zone: string;
  ordersJoined: number;
  targetOrders: number;
  closesAtMs: number;
  secondsLeft: number;
  feePerStudent: number;
  rider: string;
  avgWaitSaved: string;
  participants: string[];
  status: 'open' | 'dispatched';
}

export interface LiveDineoutSlot {
  id: string;
  partnerName: string;
  zone: string;
  distanceText: string;
  windowLabel: string;
  idleTables: number;
  bookedTables: number;
  baseMenuPerHead: number;
  offPeakDiscountPct: number;
  studentRewardsPct: number;
  flashActive: boolean;
  vegFriendly: boolean;
  menuHighlights: MenuItemHighlight[];
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'batch' | 'dineout' | 'instamart' | 'upi' | 'research';
  text: string;
}

export interface ResearchStats {
  totalResponses: number;
  abandonedDueToFees: number;
  monthEndDrop: number;
  preferOffPeakDineout: number;
  preferGateBatch: number;
  avgDecisionMinsBefore: number;
}

export interface CampusRealtimeState {
  serverTimeMs: number;
  connectedClients?: number;
  wallet: WalletState;
  gateBatches: LiveGateBatch[];
  dineoutSlots: LiveDineoutSlot[];
  mcpLogs: McpTraceCall[];
  activityFeed: ActivityEvent[];
  researchStats: ResearchStats;
  squadsCount: number;
}
