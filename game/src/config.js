// The Gardener's Greenhouse: fixed layout numbers for the 1280x720 stage.
// Everything the painter and the click tester share lives here, so a hotspot
// and its picture can never drift apart.
export const STAGE = { width: 1280, height: 720 };

// Scene bands: the greenhouse itself, the dialogue shelf, the inventory strip.
export const SCENE = { top: 0, bottom: 552 };
export const DIALOGUE_BOX = { x: 24, y: 560, width: 1232, height: 84 };
export const INVENTORY_BAR = { x: 24, y: 652, width: 1232, height: 56 };

// Hotspots: where a click lands and what the player is looking at.
export const HOTSPOTS = {
  cabinet: { id: 'cabinet', label: 'Seed cabinet', x: 56, y: 236, width: 176, height: 236 },
  station: { id: 'station', label: 'Watering station', x: 268, y: 372, width: 168, height: 168 },
  bed: { id: 'bed', label: 'Moonpetal bed', x: 492, y: 396, width: 296, height: 144 },
  vine: { id: 'vine', label: 'Moon-window vine', x: 884, y: 64, width: 340, height: 244 },
  flytrap: { id: 'flytrap', label: 'Bramble the flytrap', x: 908, y: 372, width: 280, height: 168 },
};
export const HOTSPOT_ORDER = ['cabinet', 'station', 'bed', 'vine', 'flytrap'];

// The botanist stands here, between the watering station and the bed.
export const BOTANIST = { x: 452, y: 300, width: 64, height: 240 };

// Painted palette: foggy Victorian glasshouse at night, lit by moonlight.
export const PALETTE = {
  night: '#1c2f3a',
  nightDeep: '#12222c',
  glass: '#2e4a58',
  glassLight: '#7fa8b5',
  moon: '#f4ead0',
  moonGlow: '#ffe9a8',
  leaf: '#3f7a4e',
  leafDark: '#2c5a38',
  vine: '#2e6b3a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  soil: '#3d2b1f',
  brass: '#c9a227',
  cream: '#f2e8d5',
  ink: '#22303a',
  petal: '#eef4ff',
  petalGlow: '#bcd6ff',
  blush: '#e8a0b4',
  apron: '#7d9b76',
  dress: '#5d6e8c',
  hair: '#3a2a1c',
  dialogue: '#10202a',
  dialogueEdge: '#c9a227',
  bar: '#16262e',
  slot: '#22363f',
  slotEdge: '#5d7d84',
  selected: '#ffd76a',
};
