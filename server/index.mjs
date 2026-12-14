import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { orchestrateCampusRoutes, parseCampusPrompt } from './orchestrator.mjs';
import { CampusStore } from './store.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../webapp/dist');
const DECK_PATH = path.resolve(__dirname, '../submission/deck.html');
const PORT = Number(process.env.PORT || 3001);

const store = new CampusStore();
const sseClients = new Set();

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function broadcast(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(frame);
    } catch {
      sseClients.delete(client);
    }
  }
}

function broadcastState() {
  broadcast('state_update', {
    ...store.getPublicState(),
    connectedClients: sseClients.size,
  });
}

const NAMES = [
  'Aarav (You)',
  'Diya',
  'Rohan',
  'Kabir',
  'Meera',
  'Ananya',
  'Siddharth',
  'Nisha',
  'Vikram',
  'Tanya',
  'Ishaan',
  'Priya',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) return false;
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath.split('?')[0];
  const filePath = path.join(DIST_DIR, cleanPath);
  if (!filePath.startsWith(DIST_DIR)) return false;
  const target = fs.existsSync(filePath) && fs.statSync(filePath).isFile()
    ? filePath
    : path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(target)) return false;
  const ext = path.extname(target);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = reqUrl.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  try {
    // Real-time Server-Sent Events stream
    if (req.method === 'GET' && pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      });
      sseClients.add(res);
      res.write(
        `event: state_update\ndata: ${JSON.stringify({
          ...store.getPublicState(),
          connectedClients: sseClients.size,
        })}\n\n`
      );
      broadcast('clients_count', { connectedClients: sseClients.size });

      req.on('close', () => {
        sseClients.delete(res);
        broadcast('clients_count', { connectedClients: sseClients.size });
      });
      return;
    }

    if (req.method === 'GET' && (pathname === '/deck' || pathname === '/deck.html')) {
      if (!fs.existsSync(DECK_PATH)) return sendJson(res, 404, { error: 'Deck not found' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(DECK_PATH).pipe(res);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        connectedClients: sseClients.size,
        serverTime: new Date().toISOString(),
      });
    }

    if (req.method === 'GET' && pathname === '/api/state') {
      return sendJson(res, 200, {
        ...store.getPublicState(),
        connectedClients: sseClients.size,
      });
    }

    if (req.method === 'POST' && pathname === '/api/wallet') {
      const body = await readBody(req);
      if (typeof body.monthlyBudget === 'number') {
        store.db.wallet.monthlyBudget = Math.max(1500, Math.min(10000, body.monthlyBudget));
      }
      if (typeof body.dayOfMonth === 'number') {
        store.db.wallet.dayOfMonth = Math.max(1, Math.min(30, body.dayOfMonth));
      }
      if (body.resetDemo) {
        store.db.wallet.spentAmount = 1420;
        store.db.wallet.totalSaved = 486;
      }
      store.save();
      broadcastState();
      return sendJson(res, 200, store.db.wallet);
    }

    if (req.method === 'POST' && pathname === '/api/mcp/orchestrate') {
      const body = await readBody(req);
      const base = body.constraints || {};
      const constraints = body.parsePrompt
        ? parseCampusPrompt(base.prompt, base)
        : base;
      const result = await orchestrateCampusRoutes(store, constraints, {
        oauthToken: body.oauthToken,
      });
      broadcast('mcp_logs', { mcpLogs: store.db.mcpLogs });
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/mcp/commit') {
      const body = await readBody(req);
      const { route, constraints } = body;
      if (!route || !constraints) {
        return sendJson(res, 400, { error: 'route and constraints required' });
      }

      const nowStr = new Date().toLocaleTimeString('en-IN', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const squadId = `SQ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const perHead = route.breakdown.allInPerHead;
      const savedPerHead = Math.max(0, route.baselineComparisonPerHead - perHead);

      // Update live DB state depending on route server
      let rpcResponseSummary = {};
      if (route.server === 'dineout') {
        const slot = store.db.dineoutSlots.find((s) => s.id === route.partnerId) || store.db.dineoutSlots[0];
        if (slot && slot.idleTables > 1) {
          slot.idleTables -= 1;
          slot.bookedTables += 1;
        }
        rpcResponseSummary = {
          bookingId: `DN-${squadId}`,
          status: 'CONFIRMED',
          perHeadLocked: `₹${perHead}`,
          idleTablesRemaining: slot ? slot.idleTables : 4,
        };
        store.pushActivity(
          'dineout',
          `Squad of ${constraints.squadSize} locked ${route.partnerName} at ₹${perHead}/head (₹0 rider cost)`
        );
      } else if (route.server === 'food') {
        const batch =
          store.db.gateBatches.find((b) => b.id === route.batchId) || store.db.gateBatches[0];
        if (batch && batch.ordersJoined < batch.targetOrders) {
          batch.ordersJoined += 1;
          batch.participants.push('You + Squad');
          if (batch.ordersJoined >= batch.targetOrders) {
            batch.status = 'dispatched';
            batch.closesAtMs = Date.now();
          }
        }
        rpcResponseSummary = {
          cartId: `CART-${squadId}`,
          wavePosition: `${batch.ordersJoined}/${batch.targetOrders} (${batch.status.toUpperCase()})`,
          perHeadTotal: `₹${perHead}`,
        };
        store.pushActivity(
          'batch',
          `${batch.zone} Gate Batch is now ${batch.ordersJoined}/${batch.targetOrders} (${
            batch.status === 'dispatched' ? 'Rider Dispatched!' : 'Open'
          })`
        );
      } else {
        rpcResponseSummary = {
          imCartId: `IM-${squadId}`,
          etaMins: 10,
          perHeadTotal: `₹${perHead}`,
        };
        store.pushActivity(
          'instamart',
          `10-Min Instamart Dorm Pack ordered (₹${perHead}/head • Week-3 Churn Blocked)`
        );
      }

      // Deduct your personal share from persistent wallet
      store.db.wallet.spentAmount += perHead;
      store.db.wallet.totalSaved += savedPerHead;
      store.db.wallet.transactions = [
        {
          id: `tx-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `${route.partnerName} (${route.title.split('(')[0].trim()})`,
          routeKind: route.kind,
          amount: perHead,
          saved: savedPerHead,
        },
        ...store.db.wallet.transactions,
      ].slice(0, 12);

      // Create collaborative Squad Room
      const members = Array.from({ length: constraints.squadSize }, (_, idx) => {
        const name = NAMES[idx] || `Friend ${idx + 1}`;
        const diet = idx < constraints.vegMembers ? 'Veg' : 'Non-Veg';
        return {
          id: `m${idx + 1}`,
          name,
          diet,
          upiId: `${name.split(' ')[0].toLowerCase()}@okaxis`,
          shareAmount: perHead,
          paid: idx === 0,
          vote: 'agree',
        };
      });

      const squad = {
        id: squadId,
        partnerName: route.partnerName,
        routeTitle: route.title,
        server: route.server,
        allInPerHead: perHead,
        totalAmount: perHead * constraints.squadSize,
        vegMembers: constraints.vegMembers,
        campusZone: constraints.campusZone,
        etaOrSlot: route.etaOrSlot,
        createdAt: new Date().toISOString(),
        members,
      };
      store.db.squads[squadId] = squad;

      const commitTrace = {
        id: `rpc-commit-${Date.now()}`,
        timestamp: nowStr,
        server: route.server,
        endpoint: `https://mcp.swiggy.com/${route.server}`,
        toolName: route.mcpActionTool,
        status: 'success',
        mode: 'campus-backend-db',
        latencyMs: 138,
        requestPayload: {
          jsonrpc: '2.0',
          id: 201,
          method: 'tools/call',
          params: {
            name: route.mcpActionTool,
            arguments: {
              partnerName: route.partnerName,
              squadSize: constraints.squadSize,
              guaranteedPerHead: perHead,
              campusZone: constraints.campusZone,
            },
          },
        },
        responseSummary: rpcResponseSummary,
      };
      store.pushMcpLog(commitTrace);
      store.save();

      broadcast('squad_update', squad);
      broadcastState();
      return sendJson(res, 200, { commitTrace, squad });
    }

    // Join a Gate Batch directly from Rider View or Student View
    const joinMatch = pathname.match(/^\/api\/batches\/([^/]+)\/join$/);
    if (req.method === 'POST' && joinMatch) {
      const batchId = joinMatch[1];
      const body = await readBody(req);
      const batch = store.db.gateBatches.find((b) => b.id === batchId);
      if (!batch) return sendJson(res, 404, { error: 'Batch not found' });

      if (batch.ordersJoined < batch.targetOrders) {
        batch.ordersJoined += 1;
        batch.participants.push(body.studentName || `Student #${batch.ordersJoined}`);
        if (batch.ordersJoined >= batch.targetOrders) {
          batch.status = 'dispatched';
        }
        store.pushActivity(
          'batch',
          `${body.studentName || 'Campus student'} joined ${batch.zone} wave (${batch.ordersJoined}/${batch.targetOrders})`
        );
        store.save();
        broadcastState();
      }
      return sendJson(res, 200, batch);
    }

    // Simulate live campus demand pulse (great for live demo)
    if (req.method === 'POST' && pathname === '/api/batches/simulate') {
      const openBatch = store.db.gateBatches.find((b) => b.ordersJoined < b.targetOrders);
      if (openBatch) {
        const guest = ['Ananya', 'Siddharth', 'Nisha', 'Rohan', 'Tanvi'][
          Math.floor(Math.random() * 5)
        ];
        openBatch.ordersJoined += 1;
        openBatch.participants.push(guest);
        if (openBatch.ordersJoined >= openBatch.targetOrders) {
          openBatch.status = 'dispatched';
        }
        const fee = Math.max(8, Math.round(55 / openBatch.ordersJoined));
        store.pushActivity(
          'batch',
          `Live Pulse: ${guest} joined ${openBatch.zone} (${openBatch.ordersJoined}/${openBatch.targetOrders}) → fee now ₹${fee}`
        );
      } else {
        // Reset waves for continuous live demoing
        const now = Date.now();
        store.db.gateBatches.forEach((b, i) => {
          b.ordersJoined = i + 2;
          b.status = 'open';
          b.closesAtMs = now + (8 + i * 3) * 60 * 1000;
          b.participants = b.participants.slice(0, b.ordersJoined);
        });
        store.pushActivity('batch', 'New 15-min Hostel Gate Batch wave opened across 3 zones');
      }
      store.save();
      broadcastState();
      return sendJson(res, 200, { ok: true });
    }

    // Restaurant Partner toggles or adjusts live Off-Peak Flash Discount
    if (req.method === 'POST' && pathname === '/api/partner/flash-slot') {
      const body = await readBody(req);
      const slot = store.db.dineoutSlots.find((s) => s.id === body.id) || store.db.dineoutSlots[0];
      if (typeof body.flashActive === 'boolean') slot.flashActive = body.flashActive;
      if (typeof body.offPeakDiscountPct === 'number') {
        slot.offPeakDiscountPct = Math.max(0, Math.min(45, body.offPeakDiscountPct));
      }
      if (typeof body.idleTables === 'number') {
        slot.idleTables = Math.max(0, Math.min(20, body.idleTables));
      }
      store.pushActivity(
        'dineout',
        `${slot.partnerName} updated Off-Peak Flash: ${
          slot.flashActive ? `${slot.offPeakDiscountPct}% OFF` : 'Paused'
        } (${slot.idleTables} tables)`
      );
      store.save();
      broadcastState();
      return sendJson(res, 200, slot);
    }

    // Collaborative Squad Room endpoints
    const squadGetMatch = pathname.match(/^\/api\/squads\/([^/]+)$/);
    if (req.method === 'GET' && squadGetMatch) {
      const squad = store.db.squads[squadGetMatch[1]];
      if (!squad) return sendJson(res, 404, { error: 'Squad not found' });
      return sendJson(res, 200, squad);
    }

    const squadPayMatch = pathname.match(/^\/api\/squads\/([^/]+)\/pay$/);
    if (req.method === 'POST' && squadPayMatch) {
      const squad = store.db.squads[squadPayMatch[1]];
      if (!squad) return sendJson(res, 404, { error: 'Squad not found' });
      const body = await readBody(req);
      const member = squad.members.find((m) => m.id === body.memberId);
      if (member) {
        member.paid = typeof body.paid === 'boolean' ? body.paid : !member.paid;
        if (member.paid) {
          store.pushActivity(
            'upi',
            `${member.name} paid ₹${member.shareAmount} UPI into Squad ${squad.id}`
          );
        }
        store.save();
        broadcast('squad_update', squad);
        broadcastState();
      }
      return sendJson(res, 200, squad);
    }

    const squadDietMatch = pathname.match(/^\/api\/squads\/([^/]+)\/diet$/);
    if (req.method === 'POST' && squadDietMatch) {
      const squad = store.db.squads[squadDietMatch[1]];
      if (!squad) return sendJson(res, 404, { error: 'Squad not found' });
      const body = await readBody(req);
      const member = squad.members.find((m) => m.id === body.memberId);
      if (member) {
        member.diet = member.diet === 'Veg' ? 'Non-Veg' : 'Veg';
        store.save();
        broadcast('squad_update', squad);
      }
      return sendJson(res, 200, squad);
    }

    // Live Campus Primary Research Validation Poll
    if (req.method === 'POST' && pathname === '/api/research/vote') {
      const body = await readBody(req);
      const stats = store.db.researchStats;
      stats.totalResponses += 1;
      if (body.abandonedDueToFees) stats.abandonedDueToFees += 1;
      if (body.monthEndDrop) stats.monthEndDrop += 1;
      if (body.preferOffPeakDineout) stats.preferOffPeakDineout += 1;
      if (body.preferGateBatch) stats.preferGateBatch += 1;
      store.pushActivity(
        'research',
        `New campus survey response logged (n = ${stats.totalResponses})`
      );
      store.save();
      broadcastState();
      return sendJson(res, 200, stats);
    }

    // Static fallback for production build
    if (serveStatic(pathname, res)) return;

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: err instanceof Error ? err.message : 'Server error' });
  }
});

// Keep live batch wave timers fresh and broadcast subtle ticker sync every 5s if clients connected
setInterval(() => {
  store.ensureFreshTimers();
  if (sseClients.size > 0) {
    broadcast('tick', {
      serverTimeMs: Date.now(),
      gateBatches: store.getPublicState().gateBatches,
    });
  }
}, 5000);

server.listen(PORT, () => {
  console.log(`Swiggy CampusSync Real-Time Server listening on http://localhost:${PORT}`);
});
