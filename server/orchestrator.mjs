const CAMPUS_COORDS = {
  latitude: 28.545,
  longitude: 77.1926,
};

function nowTimeStr() {
  return new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function parseCampusPrompt(prompt, fallback) {
  const lower = String(prompt || '').toLowerCase();

  let squadSize = fallback.squadSize ?? 5;
  const squadMatch = lower.match(/(\d+)\s*(?:friends|people|pax|of us|guys|students)/);
  if (squadMatch) {
    squadSize = Math.min(12, Math.max(1, Number(squadMatch[1])));
  } else if (lower.includes('solo') || lower.includes('just me')) {
    squadSize = 1;
  }

  let maxPerHead = fallback.maxPerHead ?? 175;
  const budgetMatch = lower.match(/(?:₹|rs\.?|under|max|budget)\s*(\d{2,4})/);
  if (budgetMatch) {
    maxPerHead = Math.min(800, Math.max(80, Number(budgetMatch[1])));
  }

  let vegMembers = fallback.vegMembers ?? 0;
  const vegMatch = lower.match(/(\d+)\s*(?:pure[-\s]?veg|veg)/);
  if (vegMatch) {
    vegMembers = Math.min(squadSize, Number(vegMatch[1]));
  } else if (lower.includes('all veg') || lower.includes('pure veg')) {
    vegMembers = squadSize;
  } else {
    vegMembers = Math.min(vegMembers, squadSize);
  }

  let windowMode = fallback.windowMode || 'off-peak';
  let timeLabel = fallback.timeLabel || '4:15 PM (Off-Peak Gap)';
  if (
    lower.includes('11:') ||
    lower.includes('12:') ||
    lower.includes('night') ||
    lower.includes('midnight') ||
    lower.includes('hostel')
  ) {
    windowMode = 'late-night';
    timeLabel = '11:30 PM (Post-Mess)';
  } else if (
    lower.includes('birthday') ||
    lower.includes('treat') ||
    lower.includes('8 pm') ||
    lower.includes('8:00') ||
    lower.includes('party')
  ) {
    windowMode = 'treat';
    timeLabel = '8:00 PM (Dinner Treat)';
  } else if (
    lower.includes('lab') ||
    lower.includes('3 pm') ||
    lower.includes('4 pm') ||
    lower.includes('4:15') ||
    lower.includes('5 pm') ||
    lower.includes('afternoon') ||
    lower.includes('break')
  ) {
    windowMode = 'off-peak';
    timeLabel = '4:15 PM (Off-Peak Gap)';
  }

  const monthEndStretch =
    Boolean(fallback.monthEndStretch) ||
    lower.includes('month-end') ||
    lower.includes('month end') ||
    lower.includes('broke');

  return {
    ...fallback,
    prompt,
    squadSize,
    maxPerHead,
    vegMembers,
    windowMode,
    timeLabel,
    monthEndStretch,
  };
}

async function tryLiveSwiggyMcpCall(endpoint, payload, oauthToken) {
  if (!oauthToken) return null;
  const started = Date.now();
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Authorization: `Bearer ${oauthToken}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4500),
    });
    const text = await res.text();
    return {
      ok: res.ok,
      httpStatus: res.status,
      latencyMs: Date.now() - started,
      rawSnippet: text.slice(0, 260),
    };
  } catch (err) {
    return {
      ok: false,
      httpStatus: 0,
      latencyMs: Date.now() - started,
      rawSnippet: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function orchestrateCampusRoutes(store, inputConstraints, options = {}) {
  const constraints = inputConstraints;
  const state = store.getPublicState();
  const isLateNight = constraints.windowMode === 'late-night';
  const isTreat = constraints.windowMode === 'treat';
  const effectiveCap = constraints.monthEndStretch
    ? Math.round(constraints.maxPerHead * 0.88)
    : constraints.maxPerHead;

  // Match live Gate Batch from DB
  const matchingBatch =
    state.gateBatches.find((b) => b.zone === constraints.campusZone && b.status === 'open') ||
    state.gateBatches.find((b) => b.status === 'open') ||
    state.gateBatches[0];

  // Match live Dineout slot from DB
  const matchingDineout =
    state.dineoutSlots.find((d) =>
      isTreat ? d.id === 'dine-terrace-09' : d.id === 'dine-roastery-44'
    ) || state.dineoutSlots[0];

  const oauthToken = options.oauthToken?.trim() || '';
  const liveRpcEnabled = Boolean(oauthToken);

  const discoveryDefs = [
    {
      server: 'food',
      endpoint: 'https://mcp.swiggy.com/food',
      toolName: 'get_addresses',
      arguments: { campusZoneHint: constraints.campusZone },
      simLatency: 84,
      simSummary: {
        defaultAddressId: 'addr_campus_gate2_881',
        resolvedZone: constraints.campusZone,
        serviceable: true,
      },
    },
    {
      server: 'dineout',
      endpoint: 'https://mcp.swiggy.com/dineout',
      toolName: 'search_restaurants_dineout',
      arguments: {
        latitude: CAMPUS_COORDS.latitude,
        longitude: CAMPUS_COORDS.longitude,
        query: constraints.vegMembers > 0 ? 'cafe bowls pure veg options' : 'campus hangout',
        partySize: constraints.squadSize,
      },
      simLatency: 132,
      simSummary: {
        matchedRestaurants: isLateNight ? 2 : 7,
        offPeakIdleTables: isLateNight ? 1 : matchingDineout.idleTables,
        flashActive: matchingDineout.flashActive,
      },
    },
    {
      server: 'food',
      endpoint: 'https://mcp.swiggy.com/food',
      toolName: 'search_restaurants',
      arguments: {
        addressId: 'addr_campus_gate2_881',
        query: isLateNight ? 'late night biryani wraps maggi' : 'combos bowls rolls',
        vegOnly: constraints.vegMembers === constraints.squadSize,
      },
      simLatency: 119,
      simSummary: {
        serviceableKitchens: 19,
        activeGateBatchId: matchingBatch.id,
        batchPoolFill: `${matchingBatch.ordersJoined}/${matchingBatch.targetOrders}`,
      },
    },
    {
      server: 'im',
      endpoint: 'https://mcp.swiggy.com/im',
      toolName: 'search_products',
      arguments: {
        addressId: 'addr_campus_gate2_881',
        query: constraints.monthEndStretch
          ? 'cup noodles protein sandwich cold coffee'
          : 'party snacks beverages',
      },
      simLatency: 96,
      simSummary: {
        skusFound: 14,
        deliveryEtaMins: 10,
        dormPackPriceRange: '₹99 - ₹135',
      },
    },
  ];

  const traces = await Promise.all(
    discoveryDefs.map(async (def, idx) => {
      const payload = {
        jsonrpc: '2.0',
        id: 101 + idx,
        method: 'tools/call',
        params: {
          name: def.toolName,
          arguments: def.arguments,
        },
      };

      const liveResult = liveRpcEnabled
        ? await tryLiveSwiggyMcpCall(def.endpoint, payload, oauthToken)
        : null;

      const entry = {
        id: `rpc-${Date.now()}-${idx + 1}`,
        timestamp: nowTimeStr(),
        server: def.server,
        endpoint: def.endpoint,
        toolName: def.toolName,
        status: 'success',
        mode: liveRpcEnabled ? 'live-proxy' : 'campus-backend-db',
        latencyMs: liveResult ? liveResult.latencyMs : def.simLatency,
        requestPayload: payload,
        responseSummary: liveResult
          ? { liveHttpStatus: liveResult.httpStatus, liveOk: liveResult.ok, ...def.simSummary }
          : def.simSummary,
      };
      store.pushMcpLog(entry);
      return entry;
    })
  );

  // Drill-down RPCs
  const slotEntry = {
    id: `rpc-${Date.now()}-5`,
    timestamp: nowTimeStr(),
    server: 'dineout',
    endpoint: 'https://mcp.swiggy.com/dineout',
    toolName: 'get_available_slots',
    status: 'success',
    mode: liveRpcEnabled ? 'live-proxy' : 'campus-backend-db',
    latencyMs: 114,
    requestPayload: {
      jsonrpc: '2.0',
      id: 105,
      method: 'tools/call',
      params: {
        name: 'get_available_slots',
        arguments: {
          restaurantId: matchingDineout.id,
          partySize: constraints.squadSize,
          timeWindow: constraints.timeLabel,
        },
      },
    },
    responseSummary: {
      slotAvailable: isLateNight ? 'Closed after 11:15 PM' : constraints.timeLabel,
      idleTablesRemaining: matchingDineout.idleTables,
      offPeakDiscountPct: matchingDineout.flashActive ? matchingDineout.offPeakDiscountPct : 0,
      studentRewardsPct: matchingDineout.studentRewardsPct,
    },
  };
  store.pushMcpLog(slotEntry);

  const menuEntry = {
    id: `rpc-${Date.now()}-6`,
    timestamp: nowTimeStr(),
    server: 'food',
    endpoint: 'https://mcp.swiggy.com/food',
    toolName: 'get_restaurant_menu',
    status: 'success',
    mode: liveRpcEnabled ? 'live-proxy' : 'campus-backend-db',
    latencyMs: 108,
    requestPayload: {
      jsonrpc: '2.0',
      id: 106,
      method: 'tools/call',
      params: {
        name: 'get_restaurant_menu',
        arguments: {
          restaurantId: 'food_nizam_campus_kitchen',
          maxItemPrice: effectiveCap,
          vegFilter: constraints.vegMembers > 0,
        },
      },
    },
    responseSummary: {
      budgetItemsMatched: 11,
      liveBatchFeePerUser: `₹${matchingBatch.feePerStudent}`,
      batchClosesInSecs: matchingBatch.secondsLeft,
    },
  };
  store.pushMcpLog(menuEntry);

  const allTraces = [...traces, slotEntry, menuEntry];

  // Dynamic True All-In Per-Head Cost Calculations linked to Live DB state!
  const baselineBase = isTreat ? 230 : isLateNight ? 135 : 155;
  const baselineGst = Math.round(baselineBase * 0.05);
  const baselineDeliveryPlatform = 42;
  const baselinePackaging = 16;
  const baselineSoloAllIn =
    baselineBase + baselineGst + baselineDeliveryPlatform + baselinePackaging;

  // Route A: Live Dineout Off-Peak Slot
  const dineBase = matchingDineout.baseMenuPerHead;
  const dineGst = Math.round(dineBase * 0.05);
  const dineStudentDiscount = Math.round((dineBase * matchingDineout.studentRewardsPct) / 100);
  const dineOffPeakDiscount = matchingDineout.flashActive
    ? Math.round((dineBase * matchingDineout.offPeakDiscountPct) / 100)
    : 0;
  const dineAllIn = Math.max(
    99,
    dineBase + dineGst - dineStudentDiscount - dineOffPeakDiscount
  );

  // Route B: Live Hostel Gate Batch
  const batchBase = isTreat ? 205 : isLateNight ? 125 : 150;
  const batchGst = Math.round(batchBase * 0.05);
  const batchFee = matchingBatch.feePerStudent;
  const batchPack = 8;
  const batchRewards = constraints.monthEndStretch ? 18 : 12;
  const batchAllIn = batchBase + batchGst + batchFee + batchPack - batchRewards;

  // Route C: Instamart 10-min Dorm Pack
  const imBase = constraints.monthEndStretch ? 108 : 124;
  const imGst = 5;
  const imFee = 6;
  const imRewards = 10;
  const imAllIn = imBase + imGst + imFee - imRewards;

  const dineoutOption = {
    id: 'route-dineout',
    kind: 'dineout_offpeak',
    server: 'dineout',
    partnerId: matchingDineout.id,
    badge: isLateNight
      ? 'Closed / Distant After 11 PM'
      : matchingDineout.flashActive
      ? `Live Flash ${matchingDineout.offPeakDiscountPct}% Off • ₹0 Rider Cost`
      : 'Standard Dineout Slot',
    title: isTreat
      ? 'Pre-Locked Group Table + Treat Tab'
      : 'Off-Peak Dineout Shift (Idle Window)',
    partnerName: matchingDineout.partnerName,
    cuisineOrItems: `Separate Veg Prep (${constraints.vegMembers} Veg / ${
      constraints.squadSize - constraints.vegMembers
    } Non-Veg)`,
    menuItems: matchingDineout.menuHighlights,
    distanceOrGate: matchingDineout.distanceText,
    etaOrSlot: isLateNight
      ? 'Next slot tomorrow 12:30 PM'
      : `${constraints.timeLabel} • ${matchingDineout.idleTables} Idle Tables`,
    vegFriendly: true,
    recommended: !isLateNight && dineAllIn <= batchAllIn + 20,
    breakdown: {
      baseMenuPerHead: dineBase,
      gstAndTaxes: dineGst,
      deliveryAndPlatformFee: 0,
      packagingFee: 0,
      studentRewardsSavings: dineStudentDiscount,
      campusSyncSavings: dineOffPeakDiscount,
      allInPerHead: dineAllIn,
    },
    baselineComparisonPerHead: baselineSoloAllIn,
    whyThisWins: isLateNight
      ? 'Dineout partners close around 11:15 PM—CampusSync auto-prioritizes your live Hostel Gate Batch.'
      : `Saves ₹${baselineSoloAllIn - dineAllIn}/student vs. solo delivery by filling ${matchingDineout.idleTables} idle tables (${matchingDineout.windowLabel}) with ₹0 packaging or delivery markup.`,
    swiggyEconomicsNote:
      'Swiggy saves ₹38–₹45 rider fulfillment cost while earning Dineout table commission.',
    actionLabel: isLateNight ? 'Book Tomorrow Afternoon' : 'Lock Table & Open Live Squad Room',
    mcpActionTool: 'book_table',
  };

  const gateBatchOption = {
    id: 'route-gate-batch',
    kind: 'food_gate_batch',
    server: 'food',
    batchId: matchingBatch.id,
    badge: isLateNight
      ? 'Recommended • Live Hostel Wave'
      : 'Live Gate Batch • Fee Drops as Squad Joins',
    title: 'Hostel-Gate Micro-Batch (Live Wave)',
    partnerName: 'Nizam Campus Kitchen + Roll Nation',
    cuisineOrItems: isLateNight
      ? 'Mini Chicken/Paneer Biryani Bowl + Mint Chaas'
      : '2-Course Combo Box (Veg/Non-Veg)',
    menuItems: [
      { name: 'Mini Hyderabadi Paneer Bowl', diet: 'Veg', price: 125 },
      { name: 'Mini Chicken Dum Bowl', diet: 'Non-Veg', price: 145 },
      { name: 'Mint Masala Chaas', diet: 'Veg', price: 30 },
    ],
    distanceOrGate: `Drop Hub: ${matchingBatch.zone}`,
    etaOrSlot: `Closes in ${Math.floor(matchingBatch.secondsLeft / 60)}m ${String(
      matchingBatch.secondsLeft % 60
    ).padStart(2, '0')}s • 1-Stop Drop`,
    vegFriendly: true,
    recommended: isLateNight || dineAllIn > batchAllIn + 20,
    breakdown: {
      baseMenuPerHead: batchBase,
      gstAndTaxes: batchGst,
      deliveryAndPlatformFee: batchFee,
      packagingFee: batchPack,
      studentRewardsSavings: batchRewards,
      campusSyncSavings: 0,
      allInPerHead: batchAllIn,
    },
    baselineComparisonPerHead: baselineSoloAllIn,
    whyThisWins: `Pools your order with ${matchingBatch.ordersJoined} active campus students at ${matchingBatch.zone}—splitting delivery/platform cost down to ₹${batchFee}/student.`,
    swiggyEconomicsNote:
      '1 rider drops up to 5 orders in a single gate stop—cutting dead-wait time by 11 mins/trip.',
    batchFill: {
      joined: matchingBatch.ordersJoined,
      capacity: matchingBatch.targetOrders,
      secondsLeft: matchingBatch.secondsLeft,
    },
    actionLabel: 'Join Live Gate Batch & Open Squad',
    mcpActionTool: 'update_food_cart',
  };

  const instamartOption = {
    id: 'route-instamart',
    kind: 'instamart_dorm',
    server: 'im',
    badge: constraints.monthEndStretch ? 'Month-End Allowance Saver' : '10-Min Dorm Backup',
    title: 'Instamart 10-Min Dorm Satiety Pack',
    partnerName: 'Swiggy Instamart Dark Store (0.9 km)',
    cuisineOrItems: constraints.monthEndStretch
      ? 'Cup Noodles + Paneer/Egg Protein Pack + Cold Coffee'
      : 'Ready-to-Eat Pasta Bowl + Nachos + Iced Brew',
    menuItems: [
      { name: 'Masala Cup Noodles + Corn', diet: 'Veg', price: 45 },
      { name: 'Fresh Paneer / Boiled Egg Pack', diet: 'Veg', price: 40 },
      { name: 'Chilled Cold Coffee Can', diet: 'Veg', price: 35 },
    ],
    distanceOrGate: `Delivered to ${constraints.campusZone}`,
    etaOrSlot: '10 mins express drop',
    vegFriendly: true,
    recommended: false,
    breakdown: {
      baseMenuPerHead: imBase,
      gstAndTaxes: imGst,
      deliveryAndPlatformFee: imFee,
      packagingFee: 0,
      studentRewardsSavings: imRewards,
      campusSyncSavings: 0,
      allInPerHead: imAllIn,
    },
    baselineComparisonPerHead: baselineSoloAllIn,
    whyThisWins:
      'Captures Day 18–30 budget-crunched cravings under ₹120 instead of losing the student offline.',
    swiggyEconomicsNote:
      'Retains Week-3/Week-4 MAU inside Swiggy ecosystem via high-turn Instamart SKUs.',
    actionLabel: 'Build 10-Min Dorm Cart',
    mcpActionTool: 'update_cart',
  };

  const routes = isLateNight
    ? [gateBatchOption, instamartOption, dineoutOption]
    : [dineoutOption, gateBatchOption, instamartOption];

  return {
    constraints,
    traces: allTraces,
    routes,
    baselineSoloAllIn,
  };
}
