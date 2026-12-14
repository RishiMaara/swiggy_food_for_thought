import { useCallback, useEffect, useRef, useState } from 'react';
import { AllowanceGuardrailBar } from './components/AllowanceGuardrailBar';
import {
  CampusValidationView,
  RestaurantYieldView,
  RiderGateBatchView,
  SwiggyEconomicsView,
} from './components/EcosystemViews';
import { LiveActivityTicker } from './components/LiveActivityTicker';
import { McpInspectorDrawer } from './components/McpInspectorDrawer';
import { Navbar } from './components/Navbar';
import { SquadSplitModal } from './components/SquadSplitModal';
import { StudentCopilotView } from './components/StudentCopilotView';
import { CAMPUS_PRESETS } from './data/campusCatalog';
import {
  commitRouteViaBackend,
  fetchCampusState,
  fetchSquadRoom,
  joinGateBatchViaBackend,
  orchestrateViaBackend,
  simulateCampusPulse,
  submitResearchVote,
  toggleSquadDiet,
  toggleSquadPayment,
  updatePartnerFlashSlot,
  updateWalletViaBackend,
} from './services/api';
import type {
  CampusConstraints,
  CampusRealtimeState,
  McpTraceCall,
  PerspectiveTab,
  RouteOption,
  SquadRoom,
} from './types/campus';

const INITIAL_CONSTRAINTS: CampusConstraints = {
  ...CAMPUS_PRESETS[0].constraints,
  monthEndStretch: false,
};

export function App() {
  const [activeTab, setActiveTab] = useState<PerspectiveTab>('student');
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [oauthToken, setOauthToken] = useState('');

  const [realtimeState, setRealtimeState] = useState<CampusRealtimeState | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [connectedClients, setConnectedClients] = useState(1);

  const [constraints, setConstraints] = useState<CampusConstraints>(INITIAL_CONSTRAINTS);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [baselineSoloAllIn, setBaselineSoloAllIn] = useState(221);
  const [isRunning, setIsRunning] = useState(false);
  const [simulatingPulse, setSimulatingPulse] = useState(false);

  const [activeSquad, setActiveSquad] = useState<SquadRoom | null>(null);
  const [commitTrace, setCommitTrace] = useState<McpTraceCall | null>(null);

  const constraintsRef = useRef(constraints);
  constraintsRef.current = constraints;
  const activeSquadRef = useRef(activeSquad);
  activeSquadRef.current = activeSquad;

  const runAgent = useCallback(
    async (override?: CampusConstraints, parsePrompt = true) => {
      const target = override ?? constraintsRef.current;
      setIsRunning(true);
      try {
        const res = await orchestrateViaBackend(target, { parsePrompt, oauthToken });
        setConstraints(res.constraints);
        setRoutes(res.routes);
        setBaselineSoloAllIn(res.baselineSoloAllIn);
      } finally {
        setIsRunning(false);
      }
    },
    [oauthToken]
  );

  // Initial load + deep-link squad check + SSE real-time subscription
  useEffect(() => {
    void fetchCampusState().then((s) => {
      setRealtimeState(s);
      const stretch = s.wallet.dayOfMonth >= 18;
      void runAgent({ ...INITIAL_CONSTRAINTS, monthEndStretch: stretch }, false);
    });

    const params = new URLSearchParams(window.location.search);
    const squadParam = params.get('squad');
    if (squadParam) {
      void fetchSquadRoom(squadParam)
        .then((sq) => setActiveSquad(sq))
        .catch(() => {});
    }

    const es = new EventSource('/api/events');
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);

    es.addEventListener('state_update', (ev) => {
      const payload = JSON.parse(ev.data) as CampusRealtimeState;
      setRealtimeState(payload);
      if (typeof payload.connectedClients === 'number') {
        setConnectedClients(payload.connectedClients);
      }
      // Refresh student routes silently so partner flash changes & batch pool fees stay live
      void orchestrateViaBackend(constraintsRef.current, { parsePrompt: false }).then((r) => {
        setRoutes(r.routes);
        setBaselineSoloAllIn(r.baselineSoloAllIn);
      });
    });

    es.addEventListener('tick', (ev) => {
      const payload = JSON.parse(ev.data) as {
        serverTimeMs: number;
        gateBatches: CampusRealtimeState['gateBatches'];
      };
      setRealtimeState((prev) =>
        prev ? { ...prev, serverTimeMs: payload.serverTimeMs, gateBatches: payload.gateBatches } : prev
      );
    });

    es.addEventListener('mcp_logs', (ev) => {
      const payload = JSON.parse(ev.data) as { mcpLogs: McpTraceCall[] };
      setRealtimeState((prev) => (prev ? { ...prev, mcpLogs: payload.mcpLogs } : prev));
    });

    es.addEventListener('clients_count', (ev) => {
      const payload = JSON.parse(ev.data) as { connectedClients: number };
      setConnectedClients(payload.connectedClients);
    });

    es.addEventListener('squad_update', (ev) => {
      const updatedSquad = JSON.parse(ev.data) as SquadRoom;
      if (activeSquadRef.current && activeSquadRef.current.id === updatedSquad.id) {
        setActiveSquad(updatedSquad);
      }
    });

    return () => es.close();
  }, [runAgent]);

  // Smooth 1-second local countdown timer synced to backend batches
  useEffect(() => {
    const timer = setInterval(() => {
      setRealtimeState((prev) =>
        prev
          ? {
              ...prev,
              gateBatches: prev.gateBatches.map((b) => ({
                ...b,
                secondsLeft: Math.max(0, b.secondsLeft - 1),
              })),
            }
          : prev
      );
      setRoutes((prev) =>
        prev.map((r) =>
          r.batchFill
            ? {
                ...r,
                batchFill: {
                  ...r.batchFill,
                  secondsLeft: Math.max(0, r.batchFill.secondsLeft - 1),
                },
              }
            : r
        )
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBudgetChange = async (monthlyBudget: number) => {
    const updated = await updateWalletViaBackend({ monthlyBudget });
    setRealtimeState((prev) => (prev ? { ...prev, wallet: updated } : prev));
  };

  const handleDayChange = async (dayOfMonth: number) => {
    const updated = await updateWalletViaBackend({ dayOfMonth });
    const stretch = dayOfMonth >= 18;
    const nextConstraints = { ...constraints, monthEndStretch: stretch };
    setConstraints(nextConstraints);
    setRealtimeState((prev) => (prev ? { ...prev, wallet: updated } : prev));
    await runAgent(nextConstraints, false);
  };

  const handleResetWallet = async () => {
    const updated = await updateWalletViaBackend({ resetDemo: true });
    setRealtimeState((prev) => (prev ? { ...prev, wallet: updated } : prev));
  };

  const handleCommitRoute = async (route: RouteOption) => {
    const res = await commitRouteViaBackend(route, constraints);
    setCommitTrace(res.commitTrace);
    setActiveSquad(res.squad);
  };

  const handleSimulatePulse = async () => {
    setSimulatingPulse(true);
    try {
      await simulateCampusPulse();
    } finally {
      setSimulatingPulse(false);
    }
  };

  const wallet = realtimeState?.wallet ?? {
    monthlyBudget: 3500,
    dayOfMonth: 12,
    spentAmount: 1420,
    totalSaved: 486,
    transactions: [],
  };

  const monthEndStretch = wallet.dayOfMonth >= 18 || constraints.monthEndStretch;

  return (
    <div className="min-h-screen bg-[#F7F7FA] pb-14">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((o) => !o)}
        traceCount={realtimeState?.mcpLogs.length ?? 0}
        sseConnected={sseConnected}
        connectedClients={connectedClients}
      />

      <LiveActivityTicker
        events={realtimeState?.activityFeed ?? []}
        onSimulatePulse={handleSimulatePulse}
        simulating={simulatingPulse}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-5 sm:px-6">
        <AllowanceGuardrailBar
          wallet={wallet}
          onBudgetChange={handleBudgetChange}
          onDayChange={handleDayChange}
          onResetWallet={handleResetWallet}
          monthEndStretch={monthEndStretch}
        />

        {activeTab === 'student' && (
          <StudentCopilotView
            constraints={constraints}
            onConstraintsChange={setConstraints}
            onRunAgent={(override) => runAgent(override, !override)}
            isRunning={isRunning}
            routes={routes}
            baselineSoloAllIn={baselineSoloAllIn}
            onCommitRoute={handleCommitRoute}
          />
        )}

        {activeTab === 'restaurant' && (
          <RestaurantYieldView
            dineoutSlots={realtimeState?.dineoutSlots ?? []}
            onUpdateFlashSlot={(payload) => void updatePartnerFlashSlot(payload)}
          />
        )}

        {activeTab === 'rider' && (
          <RiderGateBatchView
            gateBatches={realtimeState?.gateBatches ?? []}
            onJoinBatch={(id) => void joinGateBatchViaBackend(id, 'You (Student)')}
            onSimulatePulse={handleSimulatePulse}
          />
        )}

        {activeTab === 'business' && <SwiggyEconomicsView />}

        {activeTab === 'research' && realtimeState && (
          <CampusValidationView
            stats={realtimeState.researchStats}
            onSubmitVote={async (payload) => {
              await submitResearchVote(payload);
            }}
          />
        )}
      </main>

      <McpInspectorDrawer
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        traces={realtimeState?.mcpLogs ?? []}
        oauthToken={oauthToken}
        onOauthTokenChange={setOauthToken}
      />

      <SquadSplitModal
        squad={activeSquad}
        commitTrace={commitTrace}
        onTogglePaid={(squadId, memberId) => void toggleSquadPayment(squadId, memberId)}
        onToggleDiet={(squadId, memberId) => void toggleSquadDiet(squadId, memberId)}
        onClose={() => setActiveSquad(null)}
      />
    </div>
  );
}

export default App;
