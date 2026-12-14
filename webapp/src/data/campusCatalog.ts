import type { CampusPreset, SquadSplitMember } from '../types/campus';

export const CAMPUS_ZONES = [
  'Gate 2 (Academic Block)',
  'Hostel Block B (North Wing)',
  'Main Library Plaza',
  'Hostel Block D (Mess Rd)',
];

export const CAMPUS_PRESETS: CampusPreset[] = [
  {
    id: 'post-lab-break',
    title: 'Post-Lab Squad Break (4:15 PM)',
    tag: 'Off-Peak Dineout Shift',
    constraints: {
      prompt: '5 of us, post-lab break at 4:15 PM, max ₹175/head all-in, 2 pure-veg, near Gate 2',
      squadSize: 5,
      maxPerHead: 175,
      vegMembers: 2,
      campusZone: 'Gate 2 (Academic Block)',
      timeLabel: '4:15 PM (Off-Peak Gap)',
      windowMode: 'off-peak',
    },
  },
  {
    id: 'late-night-hostel',
    title: '11:30 PM Hostel Craving (Month-End)',
    tag: 'Gate Batch + Dorm Pack',
    recommendedStretch: true,
    constraints: {
      prompt: '11:30 PM Hostel Block B, ₹140 budget, quick food or dorm snack, Month-End Mode',
      squadSize: 2,
      maxPerHead: 140,
      vegMembers: 1,
      campusZone: 'Hostel Block B (North Wing)',
      timeLabel: '11:30 PM (Post-Mess)',
      windowMode: 'late-night',
    },
  },
  {
    id: 'birthday-treat',
    title: 'Birthday / Club Treat (8:00 PM)',
    tag: 'Squad Consensus + UPI Split',
    constraints: {
      prompt: '8 friends birthday treat at 8:00 PM, ₹260/head cap, 4 pure-veg, near Main Library',
      squadSize: 8,
      maxPerHead: 260,
      vegMembers: 4,
      campusZone: 'Main Library Plaza',
      timeLabel: '8:00 PM (Dinner Treat)',
      windowMode: 'treat',
    },
  },
];

export const INITIAL_SQUAD_MEMBERS: SquadSplitMember[] = [
  { id: 'm1', name: 'Aarav (You)', diet: 'Veg', upiId: 'aarav@okicici', shareAmount: 164, paid: true },
  { id: 'm2', name: 'Diya', diet: 'Veg', upiId: 'diya@oksbi', shareAmount: 164, paid: true },
  { id: 'm3', name: 'Rohan', diet: 'Non-Veg', upiId: 'rohan@okaxis', shareAmount: 164, paid: false },
  { id: 'm4', name: 'Kabir', diet: 'Non-Veg', upiId: 'kabir@ybl', shareAmount: 164, paid: false },
  { id: 'm5', name: 'Meera', diet: 'Non-Veg', upiId: 'meera@okhdfcbank', shareAmount: 164, paid: true },
];

export const HOURLY_RESTAURANT_UTILIZATION = [
  { hour: '12 PM', baseline: 68, withCampusSync: 74, label: 'Lunch Rush' },
  { hour: '1 PM', baseline: 82, withCampusSync: 85, label: 'Peak' },
  { hour: '2 PM', baseline: 34, withCampusSync: 64, label: 'Off-Peak Shift' },
  { hour: '3 PM', baseline: 22, withCampusSync: 58, label: 'Dead Zone → Filled' },
  { hour: '4 PM', baseline: 26, withCampusSync: 69, label: 'Post-Lab Wave' },
  { hour: '5 PM', baseline: 38, withCampusSync: 72, label: 'Evening Gap' },
  { hour: '7 PM', baseline: 62, withCampusSync: 70, label: 'Early Dinner' },
  { hour: '9 PM', baseline: 79, withCampusSync: 84, label: 'Dinner Peak' },
  { hour: '10 PM', baseline: 31, withCampusSync: 54, label: 'Late Dineout' },
];

export const ACTIVE_GATE_BATCHES = [
  {
    id: 'batch-hb-1130',
    zone: 'Hostel Block B (North Wing)',
    ordersJoined: 4,
    targetOrders: 5,
    closesIn: '06m 40s',
    rider: 'Vikram S. (EV Scooter • 0.8 km away)',
    avgWaitSaved: '11 mins',
    feePerStudent: '₹11',
  },
  {
    id: 'batch-g2-0415',
    zone: 'Gate 2 (Academic Block)',
    ordersJoined: 3,
    targetOrders: 5,
    closesIn: '09m 15s',
    rider: 'Imran K. (Assigned Hub Pool)',
    avgWaitSaved: '9 mins',
    feePerStudent: '₹12',
  },
  {
    id: 'batch-hd-1145',
    zone: 'Hostel Block D (Mess Rd)',
    ordersJoined: 5,
    targetOrders: 5,
    closesIn: 'Dispatched',
    rider: 'Sanjay R. (En Route • 1 stop)',
    avgWaitSaved: '14 mins',
    feePerStudent: '₹9',
  },
];
