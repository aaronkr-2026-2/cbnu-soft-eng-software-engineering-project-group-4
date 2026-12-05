/**
 * collisionLogic.js
 * Centralized, pure, testable collision resolution for AI Language Village.
 * Covers:
 * - Outdoor buildings (with safe front-only doorway opening for district buildings)
 * - Outdoor boundary fences/walls, gate pillars, plaza fountain/benches/planters/directory/totems
 * - Outdoor village trees, bushes, and street lamp poles
 * - Dynamic moving traffic cars
 * - All 13 building interiors (perimeter bounds + solid interior furniture & counters)
 * - Canonical door trigger / spawn audit metadata for all 13 buildings
 */

import { VILLAGE_BUILDINGS } from "../components/r3f/villageBuildingsConfig.js";

export const PLAYER_OUTDOOR_RADIUS = 0.45;
export const PLAYER_INDOOR_RADIUS = 0.28;

export const OUTDOOR_WORLD_BOUNDS = {
  minX: -30,
  maxX: 30,
  minZ: -20,
  maxZ: 54.0
};

export const OUTDOOR_BUILDINGS_CONFIG = [
  { name: "Shop", x: 0, z: -2.5, halfW: 3.8, halfD: 5.5 },
  { name: "Cafe", x: -12, z: 0, halfW: 4.0, halfD: 3.0 },
  ...VILLAGE_BUILDINGS.map((b) => ({
    name: b.name,
    x: b.position[0],
    z: b.position[2],
    halfW: b.collision.halfW,
    halfD: b.collision.halfD
  }))
];

const DISTRICT_BUILDING_NAMES = new Set([
  "Language School",
  "Study Center",
  "Community Center",
  "Career Center",
  "Activity Center",
  "Multi-Purpose Hall"
]);

/**
 * Low residential/district boundary walls (fences) from ResidentialBoundaries.jsx.
 * Preserves wide front gate gaps (3.2m - 3.6m) for all building entrances.
 */
export const OUTDOOR_FENCE_AABBS = [
  // House A / Hotel boundary
  { name: "Hotel Front Fence West", minX: 6.375 - 1.425, maxX: 6.375 + 1.425, minZ: 3.0 - 0.12, maxZ: 3.0 + 0.12 },
  { name: "Hotel Front Fence East", minX: 12.625 - 1.425, maxX: 12.625 + 1.425, minZ: 3.0 - 0.12, maxZ: 3.0 + 0.12 },
  { name: "Hotel East Fence", minX: 14.05 - 0.12, maxX: 14.05 + 0.12, minZ: -0.15 - 3.15, maxZ: -0.15 + 3.15 },

  // House C / Library boundary
  { name: "Library Front Fence West", minX: 16.75 - 1.45, maxX: 16.75 + 1.45, minZ: 3.1 - 0.12, maxZ: 3.1 + 0.12 },
  { name: "Library Front Fence East", minX: 22.85 - 1.45, maxX: 22.85 + 1.45, minZ: 3.1 - 0.12, maxZ: 3.1 + 0.12 },
  { name: "Library East Fence", minX: 24.3 - 0.12, maxX: 24.3 + 0.12, minZ: -0.5 - 3.6, maxZ: -0.5 + 3.6 },
  { name: "Library Rear Fence", minX: 19.8 - 4.5, maxX: 19.8 + 4.5, minZ: -4.1 - 0.12, maxZ: -4.1 + 0.12 },

  // House D / Bank boundary
  { name: "Bank Front Fence West", minX: -26.875 - 2.275, maxX: -26.875 + 2.275, minZ: 3.1 - 0.12, maxZ: 3.1 + 0.12 },
  { name: "Bank Front Fence East", minX: -19.125 - 2.275, maxX: -19.125 + 2.275, minZ: 3.1 - 0.12, maxZ: 3.1 + 0.12 },
  { name: "Bank West Fence", minX: -29.15 - 0.12, maxX: -29.15 + 0.12, minZ: -0.5 - 3.6, maxZ: -0.5 + 3.6 },
  { name: "Bank Rear Fence", minX: -23.0 - 6.15, maxX: -23.0 + 6.15, minZ: -4.1 - 0.12, maxZ: -4.1 + 0.12 },

  // House E / Police Station boundary
  { name: "Police Front Fence West", minX: 1.825 - 1.375, maxX: 1.825 + 1.375, minZ: 13.0 - 0.12, maxZ: 13.0 + 0.12 },
  { name: "Police Front Fence East", minX: 8.175 - 1.375, maxX: 8.175 + 1.375, minZ: 13.0 - 0.12, maxZ: 13.0 + 0.12 },
  { name: "Police West Fence", minX: 0.45 - 0.12, maxX: 0.45 + 0.12, minZ: 17.05 - 4.05, maxZ: 17.05 + 4.05 },
  { name: "Police East Fence", minX: 9.55 - 0.12, maxX: 9.55 + 0.12, minZ: 17.05 - 4.05, maxZ: 17.05 + 4.05 },

  // House B / Hospital boundary
  { name: "Hospital Front Fence West", minX: -12.1 - 2.3, maxX: -12.1 + 2.3, minZ: 13.0 - 0.12, maxZ: 13.0 + 0.12 },
  { name: "Hospital Front Fence East", minX: -3.9 - 2.3, maxX: -3.9 + 2.3, minZ: 13.0 - 0.12, maxZ: 13.0 + 0.12 },
  { name: "Hospital West Fence", minX: -14.4 - 0.12, maxX: -14.4 + 0.12, minZ: 17.25 - 4.25, maxZ: 17.25 + 4.25 },
  { name: "Hospital East Fence", minX: -1.6 - 0.12, maxX: -1.6 + 0.12, minZ: 17.25 - 4.25, maxZ: 17.25 + 4.25 },

  // Education & Community District front walls
  { name: "District Fence Far West", minX: -25.2 - 1.2, maxX: -25.2 + 1.2, minZ: 32.6 - 0.12, maxZ: 32.6 + 0.12 },
  { name: "District Fence Mid West", minX: -6.0 - 1.2, maxX: -6.0 + 1.2, minZ: 32.6 - 0.12, maxZ: 32.6 + 0.12 },
  { name: "District Fence Mid East", minX: 6.0 - 1.2, maxX: 6.0 + 1.2, minZ: 32.6 - 0.12, maxZ: 32.6 + 0.12 },
  { name: "District Fence Far East", minX: 25.2 - 1.2, maxX: 25.2 + 1.2, minZ: 32.6 - 0.12, maxZ: 32.6 + 0.12 }
];

const GATE_PILLAR_COORDS = [
  [7.8, 3.0], [11.2, 3.0],
  [18.2, 3.1], [21.4, 3.1],
  [-24.6, 3.1], [-21.4, 3.1],
  [3.2, 13.0], [6.8, 13.0],
  [-9.8, 13.0], [-6.2, 13.0],
  [-23.1, 32.6], [-20.9, 32.6],
  [-10.6, 32.6], [-8.4, 32.6],
  [8.4, 32.6], [10.6, 32.6],
  [20.9, 32.6], [23.1, 32.6]
];

export const OUTDOOR_PROP_AABBS = [
  // Skyscraper behind Cafe
  { name: "Skyscraper Behind Cafe", minX: -18.5, maxX: -11.5, minZ: -13.5, maxZ: -6.5 },

  // Gate Pillars (0.34 x 0.34)
  ...GATE_PILLAR_COORDS.map(([px, pz], idx) => ({
    name: `Gate Pillar ${idx + 1}`,
    minX: px - 0.18,
    maxX: px + 0.18,
    minZ: pz - 0.18,
    maxZ: pz + 0.18
  })),

  // Central District Directory Signboard at [0, 33.7]
  { name: "Central District Directory", minX: -0.75, maxX: 0.75, minZ: 33.55, maxZ: 33.85 },

  // Plaza Benches
  { name: "Plaza Bench West", minX: -3.42, maxX: -2.98, minZ: 36.18, maxZ: 37.42 },
  { name: "Plaza Bench East", minX: 2.98, maxX: 3.42, minZ: 36.18, maxZ: 37.42 },
  { name: "Plaza Bench North West", minX: -2.22, maxX: -0.98, minZ: 39.28, maxZ: 39.72 },
  { name: "Plaza Bench North East", minX: 0.98, maxX: 2.22, minZ: 39.28, maxZ: 39.72 },

  // Plaza Planters (0.7 x 0.7)
  { name: "Plaza Planter SW", minX: -4.16, maxX: -3.44, minZ: 33.44, maxZ: 34.16 },
  { name: "Plaza Planter SE", minX: 3.44, maxX: 4.16, minZ: 33.44, maxZ: 34.16 },
  { name: "Plaza Planter NW", minX: -4.16, maxX: -3.44, minZ: 39.14, maxZ: 39.86 },
  { name: "Plaza Planter NE", minX: 3.44, maxX: 4.16, minZ: 39.14, maxZ: 39.86 },

  // Facility Entrance Totems (positioned 1.0m east of doorway centers)
  { name: "Totem Language School", minX: -21.28, maxX: -20.72, minZ: 34.36, maxZ: 34.64 },
  { name: "Totem Study Center", minX: -8.78, maxX: -8.22, minZ: 34.36, maxZ: 34.64 },
  { name: "Totem Community Center", minX: 8.22, maxX: 8.78, minZ: 34.36, maxZ: 34.64 },
  { name: "Totem Career Center", minX: 20.72, maxX: 21.28, minZ: 34.36, maxZ: 34.64 },
  { name: "Totem Activity Center", minX: -15.28, maxX: -14.72, minZ: 45.36, maxZ: 45.64 },
  { name: "Totem Multi-Purpose Hall", minX: 14.72, maxX: 15.28, minZ: 45.36, maxZ: 45.64 }
];

const VILLAGE_TREE_COORDS = [
  [-18.0, 14.0], [-14.5, 14.0], [-3.2, 14.2], [18.0, 14.2],
  [26.5, 0.0], [26.5, 3.0], [20.0, -6.5], [25.0, -6.0], [15.0, -6.5],
  [-17.0, -6.5], [-23.0, -6.5], [-28.0, -6.0], [-3.0, -16.0], [-11.0, -16.0],
  [-16.5, 18.0], [-17.0, 22.0], [-14.5, 23.2],
  [17.5, 23.2], [17.0, 18.5], [17.0, 27.5],
  [18.0, 15.5], [22.0, 14.5],
  [-28.0, 35.5], [-28.0, 42.5], [-16.0, 53.5],
  [-4.0, 44.0], [0.0, 43.5], [4.0, 44.0],
  [16.0, 53.5], [28.0, 42.5], [28.0, 35.5],
  [-3.5, 39.5], [3.5, 39.5]
];

const STREET_LAMP_COORDS = [
  [-17.0, 4.65], [-11.0, 4.65], [-2.5, 4.65], [2.5, 4.65], [6.8, 4.65], [17.0, 4.65],
  [-17.0, 11.35], [-11.0, 11.35], [-1.5, 11.35], [8.5, 11.35], [17.0, 11.35],
  [-4.0, 1.0], [-6.6, -4.5], [-23.0, 4.65], [23.0, 4.65], [3.5, 3.2]
];

const DISTRICT_BUSH_COORDS = [
  [-24.5, 34.5, 1.1], [-19.5, 34.5, 0.9], [-12.0, 34.5, 1.0], [-7.0, 34.5, 0.9],
  [7.0, 34.5, 1.0], [12.0, 34.5, 1.1], [19.5, 34.5, 0.9], [24.5, 34.5, 1.0],
  [-18.5, 45.0, 1.0], [-13.5, 45.0, 1.1], [13.5, 45.0, 1.1], [18.5, 45.0, 0.9],
  [-2.0, 36.8, 0.85], [2.0, 36.8, 0.85]
];

export const OUTDOOR_CIRCLES = [
  // Plaza Fountain at [0, 36.8]
  { name: "Plaza Fountain", x: 0.0, z: 36.8, radius: 1.25 },
  // Village Trees (trunk collision)
  ...VILLAGE_TREE_COORDS.map(([x, z], idx) => ({
    name: `Village Tree ${idx + 1}`,
    x,
    z,
    radius: 0.36
  })),
  // Street Lamp Poles
  ...STREET_LAMP_COORDS.map(([x, z], idx) => ({
    name: `Street Lamp ${idx + 1}`,
    x,
    z,
    radius: 0.18
  })),
  // District Bushes (slim stem collision so walkways near plaza fountain stay clear)
  ...DISTRICT_BUSH_COORDS.map(([x, z, scale], idx) => ({
    name: `District Bush ${idx + 1}`,
    x,
    z,
    radius: 0.28 * scale
  }))
];

/**
 * Indoor room bounds and solid furniture collision boxes for ALL 13 buildings.
 * Furniture boxes match actual 3D rendered desks, tables, counters, chairs, beds, and displays
 * while guaranteeing unobstructed aisles between spawn points, NPCs, items, and exit doors.
 */
export const INDOOR_COLLISIONS = {
  Cafe: {
    bounds: { minX: -14.2, maxX: -9.8, minZ: -0.2, maxZ: 2.4 },
    obstacles: [
      // West side counter/tables inside cafe_interior.glb
      { name: "Cafe West Counter", minX: -14.2, maxX: -13.34, minZ: -0.2, maxZ: 2.2 },
      // East side seating counter inside cafe_interior.glb
      { name: "Cafe East Seating", minX: -10.17, maxX: -9.8, minZ: -0.2, maxZ: 1.22 }
    ]
  },
  Shop: {
    bounds: { minX: -2.8, maxX: 2.8, minZ: -2.2, maxZ: 2.4 },
    obstacles: [
      // Shop checkout counter (shop_furniture.glb at [0, 0, -1.2], X:[-1.60, 1.60], Z:[-2.57, -0.19])
      // Allows standing in front (z >= 0.09) to talk to Jack (dist 1.94 < 2.5) and reaching side shelves (x = +-1.8)
      { name: "Shop Checkout Counter", minX: -1.52, maxX: 1.52, minZ: -2.2, maxZ: -0.22 }
    ]
  },
  Hotel: {
    bounds: { minX: 7.2, maxX: 11.8, minZ: -0.6, maxZ: 2.4 },
    obstacles: [
      // Waiting lounge coffee table at [7.6, 0.5] (0.64 x 0.94); anchored flush to West lounge edge so player slides East into lobby
      { name: "Hotel Coffee Table", minX: 6.4, maxX: 7.92, minZ: 0.03, maxZ: 0.97 }
    ]
  },
  Hospital: {
    bounds: { minX: -10.8, maxX: -5.2, minZ: 17.0, maxZ: 20.2 },
    obstacles: [
      // Examination bed at [-10.1, 17.5] (1.0 x 2.0), flush to West exam area
      { name: "Hospital Examination Bed", minX: -11.5, maxX: -9.6, minZ: 16.5, maxZ: 18.5 },
      // Privacy screen divider at [-8.9, 17.8] (0.04 x 1.6)
      { name: "Hospital Privacy Screen", minX: -8.98, maxX: -8.82, minZ: 17.0, maxZ: 18.6 },
      // Medical vitals cart at [-10.9, 18.5] (0.35 x 0.35), flush to West wall
      { name: "Hospital Vitals Cart", minX: -11.5, maxX: -10.72, minZ: 18.32, maxZ: 18.68 },
      // Waiting chairs row along East wall at [-4.9, 18.2], flush to East wall
      { name: "Hospital Waiting Chairs", minX: -5.22, maxX: -4.2, minZ: 17.36, maxZ: 19.04 }
    ]
  },
  Bank: {
    bounds: { minX: -26.2, maxX: -19.8, minZ: -0.6, maxZ: 1.6 },
    obstacles: [
      // ATM unit on West wall at [-26.4, 0.2], flush to West wall
      { name: "Bank ATM Unit", minX: -27.2, maxX: -26.02, minZ: -0.15, maxZ: 0.55 },
      // Waiting area magazine table at [-20.6, 0.0] anchored to East waiting chairs so player never wedges between chair & table
      { name: "Bank Magazine Table", minX: -20.87, maxX: -18.8, minZ: -0.47, maxZ: 0.47 },
      // Waiting chairs along East wall at [-19.6, -0.7..0.7], flush to East wall
      { name: "Bank Waiting Chairs", minX: -19.95, maxX: -18.8, minZ: -1.0, maxZ: 1.0 }
    ]
  },
  Library: {
    bounds: { minX: 16.8, maxX: 22.8, minZ: -0.6, maxZ: 1.6 },
    obstacles: [
      // Left Study Table Set at [17.6, 0.25] (1.5 x 0.8), flush to West wall
      { name: "Library Study Table West", minX: 16.0, maxX: 18.35, minZ: -0.15, maxZ: 0.65 },
      // Right Study Table Set at [22.0, 0.25] (1.5 x 0.8), flush to East wall
      { name: "Library Study Table East", minX: 21.25, maxX: 23.6, minZ: -0.15, maxZ: 0.65 },
      // Reading lounge armchair at [17.0, 1.25], flush to SW corner
      { name: "Library Armchair", minX: 16.0, maxX: 17.35, minZ: 0.90, maxZ: 2.2 },
      // Book drop bin at [22.4, 1.25] (0.65 x 0.55), flush to SE corner
      { name: "Library Book Drop Bin", minX: 22.07, maxX: 23.6, minZ: 0.97, maxZ: 2.2 }
    ]
  },
  PoliceStation: {
    bounds: { minX: 2.2, maxX: 7.8, minZ: 17.0, maxZ: 20.2 },
    obstacles: [
      // Waiting chairs along West wall at [2.2, 17.5..19.1], flush to West wall
      { name: "Police Waiting Chairs", minX: 1.2, maxX: 2.52, minZ: 17.18, maxZ: 19.42 },
      // Waiting coffee table at [3.2, 18.3] anchored to West waiting chairs so player never wedges between chair & table
      { name: "Police Waiting Table", minX: 1.2, maxX: 3.47, minZ: 17.83, maxZ: 18.77 }
    ]
  },
  LanguageSchool: {
    bounds: { minX: -24.1, maxX: -19.9, minZ: 36.4, maxZ: 39.6 },
    obstacles: [
      { name: "Teacher Desk", minX: -23.0, maxX: -21.0, minZ: 36.4, maxZ: 37.95, pad: 0 },
      { name: "Left Student Desks", minX: -24.1, maxX: -22.6, minZ: 38.1, maxZ: 39.6, pad: 0 },
      { name: "Right Student Desks", minX: -21.4, maxX: -19.9, minZ: 38.1, maxZ: 39.6, pad: 0 }
    ]
  },
  StudyCenter: {
    bounds: { minX: -11.6, maxX: -7.4, minZ: 36.4, maxZ: 39.6 },
    obstacles: [
      { name: "Tutor Desk", minX: -10.5, maxX: -8.5, minZ: 36.4, maxZ: 37.95, pad: 0 },
      { name: "Left Study Carrels", minX: -11.6, maxX: -10.1, minZ: 38.0, maxZ: 39.6, pad: 0 },
      { name: "Right Collaborative Table", minX: -8.9, maxX: -7.4, minZ: 36.8, maxZ: 39.2, pad: 0 }
    ]
  },
  CommunityCenter: {
    bounds: { minX: 7.4, maxX: 11.6, minZ: 36.6, maxZ: 39.5 },
    obstacles: [
      { name: "Reception Service Counter", minX: 8.1, maxX: 10.9, minZ: 36.6, maxZ: 38.25, pad: 0 },
      { name: "West Application Counter", minX: 7.4, maxX: 8.1, minZ: 37.0, maxZ: 39.4, pad: 0 },
      { name: "East Waiting Chairs", minX: 10.9, maxX: 11.6, minZ: 36.9, maxZ: 39.4, pad: 0 }
    ]
  },
  CareerCenter: {
    bounds: { minX: 19.9, maxX: 24.1, minZ: 36.5, maxZ: 39.5 },
    obstacles: [
      { name: "Counselor Desk", minX: 21.0, maxX: 23.0, minZ: 36.5, maxZ: 38.15, pad: 0 },
      { name: "West Consultation Table", minX: 19.9, maxX: 20.9, minZ: 36.8, maxZ: 39.3, pad: 0 },
      { name: "East Waiting Area", minX: 23.1, maxX: 24.1, minZ: 36.8, maxZ: 39.4, pad: 0 }
    ]
  },
  ActivityCenter: {
    bounds: { minX: -18.2, maxX: -13.8, minZ: 47.1, maxZ: 50.0 },
    obstacles: [
      { name: "Coordinator Desk", minX: -16.9, maxX: -15.1, minZ: 47.1, maxZ: 48.55, pad: 0 },
      { name: "West Craft Table", minX: -18.2, maxX: -16.8, minZ: 47.2, maxZ: 49.9, pad: 0 },
      { name: "East Language Club Table", minX: -15.2, maxX: -13.8, minZ: 47.2, maxZ: 49.9, pad: 0 }
    ]
  },
  MultiPurposeHall: {
    bounds: { minX: 14.2, maxX: 17.8, minZ: 46.8, maxZ: 50.2 },
    obstacles: [
      { name: "Stage & Podium", minX: 14.2, maxX: 17.8, minZ: 46.8, maxZ: 47.45, pad: 0 },
      { name: "West Audience Chairs", minX: 14.2, maxX: 15.4, minZ: 47.5, maxZ: 49.1, pad: 0 },
      { name: "East Audience Chairs", minX: 16.6, maxX: 17.8, minZ: 47.5, maxZ: 49.1, pad: 0 },
      { name: "Coordinator Yuri Post", minX: 15.7, maxX: 16.3, minZ: 48.5, maxZ: 48.8, pad: 0 }
    ]
  }
};

/**
 * Canonical doorway & spawn table for all 13 interactive buildings.
 * Used for both auditing and regression testing that every entrance and exit works reliably.
 */
export const BUILDING_ENTRANCE_EXIT_SPECS = [
  {
    location: "Shop",
    enterPrompt: "Shop Door",
    exitPrompt: "Exit Shop",
    exteriorTrigger: { x: 0, z: 3.4, radius: 1.4 },
    exteriorExitSpawn: { x: 0, z: 3.8 },
    interiorSpawn: { x: 0, z: 1.5 },
    interiorExitTrigger: { x: 0, z: 2.5, radius: 1.5 },
    npc: { name: "Shop Seller", x: 0, z: -1.85, radius: 2.5 }
  },
  {
    location: "Cafe",
    enterPrompt: "Cafe Door",
    exitPrompt: "Exit Cafe",
    exteriorTrigger: { x: -12, z: 3.6, radius: 1.4 },
    exteriorExitSpawn: { x: -12, z: 3.8 },
    interiorSpawn: { x: -12, z: 1.5 },
    interiorExitTrigger: { x: -12, z: 2.5, radius: 1.5 },
    npc: { name: "Cafe Barista", x: -13.2, z: -1.75, radius: 2.5 }
  },
  {
    location: "Hotel",
    enterPrompt: "Hotel Door",
    exitPrompt: "Exit Hotel",
    exteriorTrigger: { x: 9.5, z: 3.0, radius: 1.6 },
    exteriorExitSpawn: { x: 9.5, z: 3.8 },
    interiorSpawn: { x: 9.5, z: 1.5 },
    interiorExitTrigger: { x: 9.5, z: 2.5, radius: 1.5 },
    npc: { name: "Hotel Receptionist", x: 9.5, z: -1.85, radius: 2.5 }
  },
  {
    location: "Hospital",
    enterPrompt: "Hospital Door",
    exitPrompt: "Exit Hospital",
    exteriorTrigger: { x: -8.0, z: 13.5, radius: 1.6 },
    exteriorExitSpawn: { x: -8.0, z: 12.7 },
    interiorSpawn: { x: -8.0, z: 19.5 },
    interiorExitTrigger: { x: -8.0, z: 20.0, radius: 1.4 },
    npc: { name: "Sarah", x: -8.0, z: 16.2, radius: 2.2 }
  },
  {
    location: "Bank",
    enterPrompt: "Bank Door",
    exitPrompt: "Exit Bank",
    exteriorTrigger: { x: -23.0, z: 3.0, radius: 1.6 },
    exteriorExitSpawn: { x: -23.0, z: 3.8 },
    interiorSpawn: { x: -23.0, z: 1.3 },
    interiorExitTrigger: { x: -23.0, z: 1.5, radius: 1.4, minZ: 1.3 },
    npc: { name: "Bank Employee", x: -23.0, z: -1.2, radius: 2.5 }
  },
  {
    location: "Library",
    enterPrompt: "Library Door",
    exitPrompt: "Exit Library",
    exteriorTrigger: { x: 19.8, z: 3.0, radius: 1.6 },
    exteriorExitSpawn: { x: 19.8, z: 3.8 },
    interiorSpawn: { x: 19.8, z: 1.3 },
    interiorExitTrigger: { x: 19.8, z: 1.5, radius: 1.4, minZ: 1.3 },
    npc: { name: "Librarian", x: 19.8, z: -1.2, radius: 2.5 }
  },
  {
    location: "PoliceStation",
    enterPrompt: "Police Station Door",
    exitPrompt: "Exit Police Station",
    exteriorTrigger: { x: 5.0, z: 13.5, radius: 1.6 },
    exteriorExitSpawn: { x: 5.0, z: 12.7 },
    interiorSpawn: { x: 5.0, z: 19.5 },
    interiorExitTrigger: { x: 5.0, z: 20.0, radius: 1.4, minZ: 19.3 },
    npc: { name: "Officer Alex", x: 5.0, z: 16.2, radius: 2.5 }
  },
  {
    location: "LanguageSchool",
    enterPrompt: "Language School Door",
    exitPrompt: "Exit Language School",
    exteriorTrigger: { x: -22.0, z: 34.0, radius: 1.8 },
    exteriorExitSpawn: { x: -22.0, z: 32.8 },
    interiorSpawn: { x: -22.0, z: 39.2 },
    interiorExitTrigger: { x: -22.0, z: 39.8, radius: 1.4, minZ: 39.1 },
    npc: { name: "Teacher Olivia", x: -22.0, z: 37.0, radius: 2.0 }
  },
  {
    location: "StudyCenter",
    enterPrompt: "Study Center Door",
    exitPrompt: "Exit Study Center",
    exteriorTrigger: { x: -9.5, z: 34.2, radius: 1.8 },
    exteriorExitSpawn: { x: -9.5, z: 33.2 },
    interiorSpawn: { x: -9.5, z: 39.2 },
    interiorExitTrigger: { x: -9.5, z: 39.8, radius: 1.4, minZ: 39.1 },
    npc: { name: "Tutor Daniel", x: -9.5, z: 37.2, radius: 2.0 }
  },
  {
    location: "CommunityCenter",
    enterPrompt: "Community Center Door",
    exitPrompt: "Exit Community Center",
    exteriorTrigger: { x: 9.5, z: 34.2, radius: 1.8 },
    exteriorExitSpawn: { x: 9.5, z: 33.2 },
    interiorSpawn: { x: 9.5, z: 39.2 },
    interiorExitTrigger: { x: 9.5, z: 39.8, radius: 1.4, minZ: 39.1 },
    npc: { name: "Staff Mina", x: 9.5, z: 37.2, radius: 2.0 }
  },
  {
    location: "CareerCenter",
    enterPrompt: "Career Center Door",
    exitPrompt: "Exit Career Center",
    exteriorTrigger: { x: 22.0, z: 34.0, radius: 1.8 },
    exteriorExitSpawn: { x: 22.0, z: 32.8 },
    interiorSpawn: { x: 22.0, z: 39.2 },
    interiorExitTrigger: { x: 22.0, z: 39.8, radius: 1.4, minZ: 39.1 },
    npc: { name: "Career Counselor James", x: 22.0, z: 37.2, radius: 2.0 }
  },
  {
    location: "ActivityCenter",
    enterPrompt: "Activity Center Door",
    exitPrompt: "Exit Activity Center",
    exteriorTrigger: { x: -16.0, z: 44.8, radius: 1.8 },
    exteriorExitSpawn: { x: -16.0, z: 43.8 },
    interiorSpawn: { x: -16.0, z: 49.5 },
    interiorExitTrigger: { x: -16.0, z: 50.1, radius: 1.4, minZ: 49.4 },
    npc: { name: "Coordinator Hana", x: -16.0, z: 47.7, radius: 2.0 }
  },
  {
    location: "MultiPurposeHall",
    enterPrompt: "Multi-Purpose Hall Door",
    exitPrompt: "Exit Multi-Purpose Hall",
    exteriorTrigger: { x: 16.0, z: 44.5, radius: 1.8 },
    exteriorExitSpawn: { x: 16.0, z: 43.5 },
    interiorSpawn: { x: 16.0, z: 49.5 },
    interiorExitTrigger: { x: 16.0, z: 50.1, radius: 1.4, minZ: 49.4 },
    npc: { name: "Coordinator Yuri", x: 16.0, z: 48.7, radius: 2.0 }
  }
];

/**
 * Resolves a single AABB collision against a point (x, z) with given padding radius.
 */
export function resolveAABB(x, z, box, pad = 0) {
  const minX = box.minX - pad;
  const maxX = box.maxX + pad;
  const minZ = box.minZ - pad;
  const maxZ = box.maxZ + pad;

  if (x > minX && x < maxX && z > minZ && z < maxZ) {
    const overlapLeft = x - minX;
    const overlapRight = maxX - x;
    const overlapBack = z - minZ;
    const overlapFront = maxZ - z;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapBack, overlapFront);
    if (minOverlap === overlapFront) return { x, z: maxZ };
    if (minOverlap === overlapBack) return { x, z: minZ };
    if (minOverlap === overlapLeft) return { x: minX, z };
    return { x: maxX, z };
  }
  return { x, z };
}

/**
 * Resolves a circular obstacle collision against a point (x, z) with player radius.
 */
export function resolveCircle(x, z, circle, playerRadius) {
  const dx = x - circle.x;
  const dz = z - circle.z;
  const minDist = circle.radius + playerRadius;
  const distSq = dx * dx + dz * dz;

  if (distSq < minDist * minDist) {
    const dist = Math.sqrt(distSq);
    if (dist < 1e-5) {
      return { x: circle.x, z: circle.z + minDist };
    }
    const scale = minDist / dist;
    return {
      x: circle.x + dx * scale,
      z: circle.z + dz * scale
    };
  }
  return { x, z };
}

/**
 * Resolves collisions against live moving traffic cars.
 * When a car overlaps the player, pushes the player smoothly out along the shortest axis
 * (preferring lateral Z push away from moving lane so the player never clips through cars).
 *
 * @param {number} x
 * @param {number} z
 * @param {Array<{ x: number, z: number, halfW?: number, halfD?: number }>} cars
 * @param {number} [playerRadius=PLAYER_OUTDOOR_RADIUS]
 * @returns {{ x: number, z: number, collided: boolean }}
 */
export function resolveTrafficCarCollisions(x, z, cars = [], playerRadius = PLAYER_OUTDOOR_RADIUS) {
  let rx = x;
  let rz = z;
  let collided = false;

  if (!Array.isArray(cars) || cars.length === 0) {
    return { x: rx, z: rz, collided };
  }

  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    if (!car || !Number.isFinite(car.x) || !Number.isFinite(car.z)) continue;

    const halfW = car.halfW ?? 2.0;
    const halfD = car.halfD ?? 0.95;
    const minX = car.x - halfW - playerRadius;
    const maxX = car.x + halfW + playerRadius;
    const minZ = car.z - halfD - playerRadius;
    const maxZ = car.z + halfD + playerRadius;

    if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
      collided = true;
      const overlapLeft = rx - minX;
      const overlapRight = maxX - rx;
      const overlapBack = rz - minZ;
      const overlapFront = maxZ - rz;

      // Cars travel along X; pushing laterally in Z (or shortest axis) cleanly ejects player off lane
      const minZOverlap = Math.min(overlapBack, overlapFront);
      const minXOverlap = Math.min(overlapLeft, overlapRight);

      if (minZOverlap <= minXOverlap + 0.35) {
        rz = overlapBack <= overlapFront ? minZ : maxZ;
      } else {
        rx = overlapLeft <= overlapRight ? minX : maxX;
      }
    }
  }

  return { x: rx, z: rz, collided };
}

/**
 * Resolves all solid object collisions for the player at candidate position (x, z).
 *
 * @param {number} x - Candidate world X
 * @param {number} z - Candidate world Z
 * @param {string} currentLocation - "outside" or one of the 13 building IDs
 * @param {Object} [options]
 * @param {Array} [options.trafficCars] - Live outdoor car positions
 * @returns {{ x: number, z: number }}
 */
export function resolvePlayerPosition(x, z, currentLocation = "outside", options = {}) {
  let rx = x;
  let rz = z;

  if (currentLocation === "outside") {
    const r = 0.5;

    // 1. Buildings (13 interactive buildings)
    for (const b of OUTDOOR_BUILDINGS_CONFIG) {
      const halfW = b.halfW || 4.0;
      const halfD = b.halfD || 3.0;
      const bLeft = b.x - halfW;
      const bRight = b.x + halfW;
      const bBack = b.z - halfD;
      const bFront = b.z + halfD;

      if (DISTRICT_BUILDING_NAMES.has(b.name)) {
        if (rx > bLeft - r && rx < bRight + r && rz > bBack - r && rz < bFront + r) {
          // Only allow front-step doorway approach from the South side (rz < b.z), never from rear wall!
          const isSouthDoorway = Math.abs(rx - b.x) <= 0.85 && rz < b.z;
          if (isSouthDoorway) {
            if (rz > bBack - 0.1) {
              rz = bBack - 0.1;
            }
          } else {
            const res = resolveAABB(rx, rz, { minX: bLeft, maxX: bRight, minZ: bBack, maxZ: bFront }, r);
            rx = res.x;
            rz = res.z;
          }
        }
        continue;
      }

      const res = resolveAABB(rx, rz, { minX: bLeft, maxX: bRight, minZ: bBack, maxZ: bFront }, r);
      rx = res.x;
      rz = res.z;
    }

    // 2. Boundary fences & low walls
    for (let i = 0; i < OUTDOOR_FENCE_AABBS.length; i++) {
      const res = resolveAABB(rx, rz, OUTDOOR_FENCE_AABBS[i], PLAYER_OUTDOOR_RADIUS);
      rx = res.x;
      rz = res.z;
    }

    // 3. Static outdoor props (skyscraper, gate pillars, benches, planters, directory, totems)
    for (let i = 0; i < OUTDOOR_PROP_AABBS.length; i++) {
      const prop = OUTDOOR_PROP_AABBS[i];
      const pad = prop.name === "Skyscraper Behind Cafe" ? 0 : PLAYER_OUTDOOR_RADIUS;
      const res = resolveAABB(rx, rz, prop, pad);
      rx = res.x;
      rz = res.z;
    }

    // 4. Circular outdoor obstacles (trees, street lamp poles, bushes, fountain resolved last so large fountain never gets penetrated)
    for (let i = OUTDOOR_CIRCLES.length - 1; i >= 0; i--) {
      const res = resolveCircle(rx, rz, OUTDOOR_CIRCLES[i], PLAYER_OUTDOOR_RADIUS);
      rx = res.x;
      rz = res.z;
    }

    // 5. Dynamic traffic cars
    if (options.trafficCars && options.trafficCars.length > 0) {
      const carRes = resolveTrafficCarCollisions(rx, rz, options.trafficCars, PLAYER_OUTDOOR_RADIUS);
      rx = carRes.x;
      rz = carRes.z;
    }

    // 6. Outdoor world perimeter clamp
    rx = Math.max(OUTDOOR_WORLD_BOUNDS.minX, Math.min(OUTDOOR_WORLD_BOUNDS.maxX, rx));
    rz = Math.max(OUTDOOR_WORLD_BOUNDS.minZ, Math.min(OUTDOOR_WORLD_BOUNDS.maxZ, rz));
    return { x: rx, z: rz };
  }

  // Indoor collision handling for all 13 buildings
  const indoor = INDOOR_COLLISIONS[currentLocation];
  if (indoor) {
    // Clamp to room perimeter bounds first, then push out of solid furniture, then re-clamp
    rx = Math.max(indoor.bounds.minX, Math.min(indoor.bounds.maxX, rx));
    rz = Math.max(indoor.bounds.minZ, Math.min(indoor.bounds.maxZ, rz));

    for (let i = 0; i < indoor.obstacles.length; i++) {
      const obs = indoor.obstacles[i];
      const pad = typeof obs.pad === "number" ? obs.pad : PLAYER_INDOOR_RADIUS;
      const res = resolveAABB(rx, rz, obs, pad);
      rx = res.x;
      rz = res.z;
    }

    rx = Math.max(indoor.bounds.minX, Math.min(indoor.bounds.maxX, rx));
    rz = Math.max(indoor.bounds.minZ, Math.min(indoor.bounds.maxZ, rz));
  }

  return { x: rx, z: rz };
}
