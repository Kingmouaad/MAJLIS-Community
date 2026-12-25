// Woven tiles instead of portraits, after the cushions of a majlis. Users store an index into
// this list. Every tile is 40 by 40: a ground colour, then [colour, path] layers on top of it.
const RED = "#dd2f14";
const INK = "#211c1a";
const CREAM = "#f6ecdc";
const CLAY = "#5c2c22";
const AMBER = "#f5a63d";
const SAND = "#e8cfa3";
const PINE = "#1f5b4e";
const NIGHT = "#2a3d63";

export type Tile = { ground: string; layers: [colour: string, path: string][] };

export const AVATARS: Tile[] = [
  // An eight-point star
  { ground: RED, layers: [[CREAM, "M20 3 25 8h7v7l5 5-5 5v7h-7l-5 5-5-5H8v-7l-5-5 5-5V8h7Z"], [INK, "M20 12l8 8-8 8-8-8Z"]] },
  // Tents in a row
  { ground: CLAY, layers: [[AMBER, "M0 20 10 4l10 16ZM20 20 30 4l10 16Z"], [RED, "M0 40l10-16 10 16ZM20 40l10-16 10 16Z"]] },
  // Diamonds in diamonds
  { ground: AMBER, layers: [[INK, "M20 1l19 19-19 19L1 20Z"], [CREAM, "M20 9l11 11-11 11L9 20Z"], [RED, "M20 15l5 5-5 5-5-5Z"]] },
  // Four petals
  { ground: PINE, layers: [[CREAM, "M20 20C20 8 12 2 2 2c0 10 6 18 18 18ZM20 20C32 20 38 12 38 2 28 2 20 8 20 20ZM20 20c0 12 8 18 18 18 0-10-6-18-18-18ZM20 20C8 20 2 28 2 38c10 0 18-6 18-18Z"], [AMBER, "M20 15l5 5-5 5-5-5Z"]] },
  // An arch with a lamp
  { ground: SAND, layers: [[PINE, "M5 40V21C5 11 13 9 20 2c7 7 15 9 15 19v19Z"], [AMBER, "M20 16c5 5 7 8 7 12a7 7 0 0 1-14 0c0-4 2-7 7-12Z"]] },
  // Crescent over the dunes
  { ground: NIGHT, layers: [[CREAM, "M25 5a11 11 0 1 0 8 17A12 12 0 0 1 25 5Z"], [AMBER, "M0 34c8-6 14-6 20-2s12 3 20-3v11H0Z"]] },
  // Sadu zigzag
  { ground: SAND, layers: [[RED, "M0 14 10 4l10 10L30 4l10 10v8L30 12 20 22 10 12 0 22Z"], [INK, "M0 32l10-10 10 10 10-10 10 10v8L30 30 20 40 10 30 0 40Z"]] },
  // Half moons
  { ground: AMBER, layers: [[RED, "M0 20a10 10 0 0 1 20 0ZM20 20a10 10 0 0 1 20 0Z"], [NIGHT, "M0 40a10 10 0 0 1 20 0ZM20 40a10 10 0 0 1 20 0Z"]] },
];
