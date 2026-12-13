// LAST LIGHT AT TIDEWICK — every tuning table in one place.
// 5 named spots, 18 species, 4 day phases, 10 pieces of gear, 7 days to earn
// 1,800 coins and buy back the family boat before the market bell on day 7.

export const FIELD = { width: 1280, height: 720, sceneW: 856, waterY: 356 };
export const STEP = 1 / 60;
export const GOAL_COINS = 1800;
export const TOTAL_DAYS = 7;
export const DAY_START_HOUR = 5;
export const DAY_END_HOUR = 22;

// The four phases of a Tidewick day. Each one changes what bites, and where.
export const PHASES = [
  { id: 'dawn',  name: 'DAWN',  from: 5,  to: 9,  sky: ['#2e4a7a', '#e8906f', '#ffd9a0'], water: ['#2b6f8e', '#173f57'], sun: 0.16, bite: 1.35 },
  { id: 'day',   name: 'DAY',   from: 9,  to: 16, sky: ['#3d8fd1', '#8fd0ee', '#dff4fb'], water: ['#2f9db8', '#17617e'], sun: 0.62, bite: 1.0 },
  { id: 'dusk',  name: 'DUSK',  from: 16, to: 20, sky: ['#3a3568', '#c65d7b', '#ffb26b'], water: ['#35648c', '#1b3552'], sun: 0.1,  bite: 1.45 },
  { id: 'night', name: 'NIGHT', from: 20, to: 22, sky: ['#0b1633', '#1d2c52', '#33477a'], water: ['#16324e', '#0a1c30'], sun: -1,   bite: 0.85 },
];

export function phaseForHour(hour) {
  for (const phase of PHASES) if (hour >= phase.from && hour < phase.to) return phase;
  return PHASES[3];
}

// Five spots along the Tidewick shore. Depth decides how far a cast must land;
// each spot keeps its own table of what lives there (weights in species.js order).
export const SPOTS = [
  { id: 'reeds',   name: 'Reed Shallows', depth: 0.25, hue: '#7fae5a', note: 'small fish, fast bites', unlockRod: 0 },
  { id: 'jetty',   name: 'Stone Jetty',   depth: 0.45, hue: '#8d99ae', note: 'steady silver fish',     unlockRod: 0 },
  { id: 'mangrove',name: 'Mangrove Bend', depth: 0.6,  hue: '#4e7d4a', note: 'fat river fish',         unlockRod: 1 },
  { id: 'channel', name: 'Deep Channel',  depth: 0.82, hue: '#2b6f8e', note: 'heavy, hard fights',     unlockRod: 1 },
  { id: 'reef',    name: 'Lantern Reef',  depth: 1.0,  hue: '#e0a458', note: 'night prizes only',      unlockRod: 2 },
];

// 18 species. shape drives the drawing (body, tail, fins, markings) so every
// fish looks like itself; pattern is how it fights: surge, dart, sulk or roll.
export const SPECIES = [
  { name: 'Puddle Minnow',   spots: [10, 4, 6, 0, 0],  phases: [2, 3, 2, 0], bait: 0, kg: [0.1, 0.4],  price: 6,   fight: 0.25, pattern: 'dart',  body: '#b8c9c2', belly: '#eef3ec', fin: '#7d9b8e', shape: 'slim',   mark: 'stripe' },
  { name: 'Reed Perch',      spots: [9, 5, 7, 1, 0],   phases: [3, 2, 3, 0], bait: 0, kg: [0.3, 0.9],  price: 11,  fight: 0.4,  pattern: 'dart',  body: '#7da95c', belly: '#e8e3b0', fin: '#c96f3b', shape: 'deep',   mark: 'bars' },
  { name: 'Mud Gudgeon',     spots: [7, 2, 9, 1, 0],   phases: [1, 2, 2, 2], bait: 0, kg: [0.2, 0.7],  price: 9,   fight: 0.3,  pattern: 'sulk',  body: '#8a7355', belly: '#d9c9a8', fin: '#6b573e', shape: 'round',  mark: 'spots' },
  { name: 'Jetty Sprat',     spots: [4, 10, 2, 3, 1],  phases: [3, 3, 2, 0], bait: 1, kg: [0.2, 0.6],  price: 13,  fight: 0.35, pattern: 'dart',  body: '#a9c6d8', belly: '#f2f7f5', fin: '#5f8aa5', shape: 'slim',   mark: 'stripe' },
  { name: 'Copper Bream',    spots: [5, 7, 8, 3, 0],   phases: [2, 3, 3, 1], bait: 0, kg: [0.6, 1.8],  price: 16,  fight: 0.55, pattern: 'roll',  body: '#c47b4a', belly: '#f0d3a0', fin: '#96502e', shape: 'deep',   mark: 'bands' },
  { name: 'Silver Dace',     spots: [6, 8, 5, 4, 1],   phases: [3, 2, 3, 0], bait: 3, kg: [0.4, 1.1],  price: 18,  fight: 0.5,  pattern: 'dart',  body: '#cfd8dc', belly: '#ffffff', fin: '#90a4ae', shape: 'slim',   mark: 'stripe' },
  { name: 'Mangrove Catfish',spots: [1, 2, 10, 4, 0],  phases: [1, 1, 3, 4], bait: 0, kg: [1.2, 4.2],  price: 15,  fight: 0.75, pattern: 'sulk',  body: '#5d6b73', belly: '#c9cfc4', fin: '#3e4a50', shape: 'long',   mark: 'whiskers' },
  { name: 'Bramble Pike',    spots: [3, 4, 8, 5, 0],   phases: [4, 2, 3, 0], bait: 3, kg: [1.0, 3.6],  price: 24,  fight: 0.85, pattern: 'surge', body: '#5f7d4f', belly: '#e6e0b8', fin: '#a85b32', shape: 'long',   mark: 'spots' },
  { name: 'Harbour Mullet',  spots: [2, 9, 3, 6, 2],   phases: [2, 3, 2, 1], bait: 1, kg: [0.8, 2.4],  price: 19,  fight: 0.65, pattern: 'roll',  body: '#93a8b5', belly: '#eef2f0', fin: '#5d7d8c', shape: 'round',  mark: 'bands' },
  { name: 'Dusk Trout',      spots: [4, 5, 6, 6, 1],   phases: [4, 1, 5, 0], bait: 3, kg: [0.7, 2.6],  price: 32,  fight: 0.8,  pattern: 'dart',  body: '#7d9b76', belly: '#f3d9c8', fin: '#c96f5a', shape: 'slim',   mark: 'spots' },
  { name: 'Channel Codling', spots: [0, 4, 2, 10, 3],  phases: [2, 2, 2, 3], bait: 1, kg: [1.5, 5.0],  price: 22,  fight: 0.8,  pattern: 'sulk',  body: '#8c7a5c', belly: '#e8dfc8', fin: '#66573f', shape: 'round',  mark: 'spots' },
  { name: 'Storm Mackerel',  spots: [0, 6, 1, 9, 4],   phases: [3, 3, 3, 1], bait: 3, kg: [0.9, 3.0],  price: 30,  fight: 0.95, pattern: 'surge', body: '#3f6d8e', belly: '#eef4f2', fin: '#274b63', shape: 'slim',   mark: 'bars' },
  { name: 'Ember Koi',       spots: [2, 1, 5, 2, 6],   phases: [3, 2, 4, 2], bait: 2, kg: [1.0, 3.4],  price: 55,  fight: 0.7,  pattern: 'roll',  body: '#e8e3d8', belly: '#ffffff', fin: '#d96c3f', shape: 'deep',   mark: 'patches' },
  { name: 'Moon Eel',        spots: [0, 2, 4, 6, 9],   phases: [0, 0, 2, 6], bait: 2, kg: [0.8, 2.8],  price: 48,  fight: 0.9,  pattern: 'roll',  body: '#4a5d8a', belly: '#b9c6e8', fin: '#2e3d63', shape: 'eel',    mark: 'glow' },
  { name: 'Lantern Angler',  spots: [0, 0, 1, 5, 10],  phases: [0, 0, 1, 6], bait: 2, kg: [1.4, 4.6],  price: 64,  fight: 1.0,  pattern: 'sulk',  body: '#3d4a5c', belly: '#8fa3b8', fin: '#26313f', shape: 'round',  mark: 'lantern' },
  { name: 'Tidewick Salmon', spots: [1, 4, 4, 8, 5],   phases: [5, 2, 4, 0], bait: 3, kg: [2.0, 6.5],  price: 44,  fight: 1.1,  pattern: 'surge', body: '#a8b8b0', belly: '#f7e8dd', fin: '#c46a5a', shape: 'slim',   mark: 'spots' },
  { name: 'Old Fen’s Sturgeon', spots: [0, 1, 3, 7, 7], phases: [2, 1, 3, 3], bait: 1, kg: [4.0, 11.0], price: 38, fight: 1.25, pattern: 'surge', body: '#6d7d84', belly: '#d8dcd2', fin: '#47565e', shape: 'long',   mark: 'plates' },
  { name: 'Gilded Tidefish', spots: [0, 0, 1, 3, 8],   phases: [4, 0, 4, 3], bait: 2, kg: [1.2, 3.8],  price: 95,  fight: 1.05, pattern: 'dart',  body: '#e3b341', belly: '#fdf0c0', fin: '#b57f1e', shape: 'deep',   mark: 'glow' },
];

// Gear that changes the cast: rods reach deeper water, lines hold more
// tension, baits call different mouths. Bought with the day's catch money.
export const RODS = [
  { name: 'Bamboo Pole',   price: 0,   reach: 0.55, power: 1.0, note: 'the shallows and the jetty' },
  { name: 'Reedwood Rod',  price: 90,  reach: 0.85, power: 1.25, note: 'mangrove bend + deep channel' },
  { name: 'Lantern Rod',   price: 240, reach: 1.0,  power: 1.5, note: 'casts clear to Lantern Reef' },
];
export const LINES = [
  { name: 'Twine Line',    price: 0,   tensionCap: 1.0,  note: 'snaps if you bully it' },
  { name: 'Braided Line',  price: 70,  tensionCap: 1.35, note: 'holds a hard surge' },
  { name: 'Silksteel Line',price: 180, tensionCap: 1.7,  note: 'nearly unbreakable' },
];
export const BAITS = [
  { name: 'Earthworm',   price: 2,  note: 'perch, bream, catfish' },
  { name: 'Harbour Shrimp', price: 5, note: 'sprat, mullet, codling' },
  { name: 'Glow Grub',   price: 9,  note: 'night and reef prizes' },
  { name: 'Silver Lure', price: 7,  note: 'pike, trout, salmon' },
];

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const INK = '#17303d';
