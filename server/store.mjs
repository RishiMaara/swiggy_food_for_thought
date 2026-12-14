import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedDb() {
  const now = Date.now();
  return {
    wallet: {
      monthlyBudget: 3500,
      dayOfMonth: 12,
      spentAmount: 1420,
      totalSaved: 486,
      transactions: [
        {
          id: 'tx-seed-1',
          timestamp: new Date(now - 86400000 * 2).toISOString(),
          title: 'Campus Roastery & Bowls (Dineout Shift)',
          routeKind: 'dineout_offpeak',
          amount: 164,
          saved: 57,
        },
        {
          id: 'tx-seed-2',
          timestamp: new Date(now - 86400000).toISOString(),
          title: 'Nizam Campus Kitchen (Gate-2 Batch)',
          routeKind: 'food_gate_batch',
          amount: 148,
          saved: 41,
        },
      ],
    },
    gateBatches: [
      {
        id: 'batch-hb-1130',
        zone: 'Hostel Block B (North Wing)',
        ordersJoined: 3,
        targetOrders: 5,
        closesAtMs: now + 9 * 60 * 1000,
        rider: 'Vikram S. (EV Scooter • 0.8 km away)',
        avgWaitSaved: '11 mins',
        participants: ['Aarav', 'Rohan', 'Sneha'],
        status: 'open',
      },
      {
        id: 'batch-g2-0415',
        zone: 'Gate 2 (Academic Block)',
        ordersJoined: 2,
        targetOrders: 5,
        closesAtMs: now + 12 * 60 * 1000,
        rider: 'Imran K. (Assigned Hub Pool)',
        avgWaitSaved: '9 mins',
        participants: ['Diya', 'Kabir'],
        status: 'open',
      },
      {
        id: 'batch-hd-1145',
        zone: 'Hostel Block D (Mess Rd)',
        ordersJoined: 4,
        targetOrders: 5,
        closesAtMs: now + 5 * 60 * 1000,
        rider: 'Sanjay R. (Ready at Hub • 1 stop)',
        avgWaitSaved: '14 mins',
        participants: ['Meera', 'Arjun', 'Tanvi', 'Vikrant'],
        status: 'open',
      },
    ],
    dineoutSlots: [
      {
        id: 'dine-roastery-44',
        partnerName: 'Campus Roastery & Bowls',
        zone: 'Gate 2 (Academic Block)',
        distanceText: '4 min walk • Gate 2',
        windowLabel: '2:00 PM – 5:30 PM',
        idleTables: 8,
        bookedTables: 3,
        baseMenuPerHead: 185,
        offPeakDiscountPct: 15,
        studentRewardsPct: 12,
        flashActive: true,
        vegFriendly: true,
        menuHighlights: [
          { name: 'Peri-Peri Paneer Bowl', diet: 'Veg', price: 175 },
          { name: 'Smoked Chicken Rice Bowl', diet: 'Non-Veg', price: 195 },
          { name: 'Iced Peach / Mint Cooler', diet: 'Veg', price: 75 },
        ],
      },
      {
        id: 'dine-terrace-09',
        partnerName: 'The Terrace Bistro (Main Rd)',
        zone: 'Main Library Plaza',
        distanceText: '6 min walk • Main Library Gate',
        windowLabel: '7:30 PM – 9:30 PM',
        idleTables: 5,
        bookedTables: 4,
        baseMenuPerHead: 245,
        offPeakDiscountPct: 10,
        studentRewardsPct: 14,
        flashActive: true,
        vegFriendly: true,
        menuHighlights: [
          { name: 'Wood-Fired Margherita (Share)', diet: 'Veg', price: 220 },
          { name: 'Tandoori Chicken Flatbread', diet: 'Non-Veg', price: 260 },
          { name: 'Brownie Fudge Sundae', diet: 'Veg', price: 110 },
        ],
      },
    ],
    squads: {},
    mcpLogs: [],
    activityFeed: [
      {
        id: 'act-1',
        timestamp: new Date(now - 120000).toISOString(),
        type: 'batch',
        text: 'Hostel Block D batch reached 4/5 orders — fee dropped to ₹14/student',
      },
      {
        id: 'act-2',
        timestamp: new Date(now - 60000).toISOString(),
        type: 'dineout',
        text: 'Campus Roastery & Bowls opened 8 Off-Peak Dineout tables (2:00–5:30 PM)',
      },
    ],
    researchStats: {
      totalResponses: 14,
      abandonedDueToFees: 12,
      monthEndDrop: 11,
      preferOffPeakDineout: 10,
      preferGateBatch: 13,
      avgDecisionMinsBefore: 24,
    },
  };
}

export class CampusStore {
  constructor() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        this.db = JSON.parse(raw);
      } catch {
        this.db = createSeedDb();
        this.save();
      }
    } else {
      this.db = createSeedDb();
      this.save();
    }
    this.ensureFreshTimers();
  }

  save() {
    fs.writeFileSync(DB_PATH, JSON.stringify(this.db, null, 2), 'utf8');
  }

  ensureFreshTimers() {
    const now = Date.now();
    let changed = false;
    for (const batch of this.db.gateBatches) {
      if (batch.closesAtMs <= now || batch.status === 'dispatched') {
        if (batch.closesAtMs <= now - 15000) {
          // Cycle to next rolling 15-min wave
          batch.ordersJoined = Math.min(3, Math.max(1, batch.ordersJoined % 3 + 1));
          batch.closesAtMs = now + 11 * 60 * 1000;
          batch.status = 'open';
          batch.participants = batch.participants.slice(0, batch.ordersJoined);
          changed = true;
        }
      }
    }
    if (changed) this.save();
  }

  pushActivity(type, text) {
    const item = {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      type,
      text,
    };
    this.db.activityFeed = [item, ...this.db.activityFeed].slice(0, 20);
    this.save();
    return item;
  }

  pushMcpLog(entry) {
    const idx = this.db.mcpLogs.findIndex((l) => l.id === entry.id);
    if (idx === -1) {
      this.db.mcpLogs = [entry, ...this.db.mcpLogs].slice(0, 30);
    } else {
      this.db.mcpLogs[idx] = entry;
    }
    this.save();
  }

  getPublicState() {
    this.ensureFreshTimers();
    const now = Date.now();
    return {
      serverTimeMs: now,
      wallet: this.db.wallet,
      gateBatches: this.db.gateBatches.map((b) => ({
        ...b,
        secondsLeft: Math.max(0, Math.floor((b.closesAtMs - now) / 1000)),
        feePerStudent: Math.max(8, Math.round(55 / Math.max(1, b.ordersJoined))),
      })),
      dineoutSlots: this.db.dineoutSlots,
      mcpLogs: this.db.mcpLogs,
      activityFeed: this.db.activityFeed,
      researchStats: this.db.researchStats,
      squadsCount: Object.keys(this.db.squads).length,
    };
  }
}
