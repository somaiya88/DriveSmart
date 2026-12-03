// src/simulator/sessionConfig.js

/**
 * Single continuous map spawn configurations for all 9 Level & Session UI buttons.
 * Also includes a special "test" mode key that spans the entire map.
 */
export const SESSION_SPAWN_CONFIGS = {
  // --- TEST MODE (Full-Map Assessment: Level 1 start → Level 3 Highway end) ---
  "test-1": {
    name: "Full Driving Assessment",
    levelId: "test",
    sessionNumber: 1,
    // Spawn at the predefined Level 1 zone starting coordinates (same as 1-1)
    spawnPoint: [3.5, 0, 80],
    rotationY: 0,
    description: "Complete the full test route from Level 1 start to the Level 3 Highway endpoint.",
  },
  // --- LEVEL 1 ZONE (Basic Driving Area) ---
  "1-1": {
    name: "Traffic Signs & Signals Route",
    levelId: 1,
    sessionNumber: 1,
    spawnPoint: [3.5, 0, 80],
    rotationY: 0,
    description: "Practice observing stop lines, speed limit signs, and active traffic signals.",
  },
  "1-2": {
    name: "One-Way & Basic Rules Route",
    levelId: 1,
    sessionNumber: 2,
    spawnPoint: [-350, 0, 320],
    rotationY: Math.PI,
    description: "Navigate the dedicated one-way loop with directional arrows and No Entry signs.",
  },
  "1-3": {
    name: "Parking & Combined Route",
    levelId: 1,
    sessionNumber: 3,
    spawnPoint: [430, 0, 480],
    rotationY: -Math.PI / 2,
    description: "Execute smooth parking entries and exit lanes in the structured parking lot.",
  },

  // --- LEVEL 2 ZONE (Road Skills Area) ---
  "2-1": {
    name: "Lane Discipline & Pedestrians",
    levelId: 2,
    sessionNumber: 1,
    spawnPoint: [353.5, 0, -350],
    rotationY: 0,
    description: "Maintain proper lane discipline and yield at Zebra crossings with pedestrian signs.",
  },
  "2-2": {
    name: "Safe Overtaking Route",
    levelId: 2,
    sessionNumber: 2,
    spawnPoint: [703.5, 0, -450],
    rotationY: 0,
    description: "Practice safe overtaking maneuvers on a long, clear straight multi-lane avenue.",
  },
  "2-3": {
    name: "Roundabout Route",
    levelId: 2,
    sessionNumber: 3,
    // Spawn moved back from z=700 to z=560 (still north of the north1
    // junction at [0,500], clear of its footprint) so the full route —
    // approach + roundabout arc + flat run to the fixed finish at
    // [0,0,1000] in sessionManager.js — comes out to ~449m, matching the
    // ~400-450m / ~1 min-at-target-speed target. See MiniMap.jsx "2-3"
    // for the exact waypoints. (Hill/incline removed — route is flat.)
    spawnPoint: [0, 0, 560],
    rotationY: 0,
    description: "Navigate roundabouts with Yield rules on the approach to the highway.",
  },

  // --- LEVEL 3 ZONE (Advanced Driving Area) ---
  "3-1": {
    name: "Highway & Merging Route",
    levelId: 3,
    sessionNumber: 1,
    spawnPoint: [600, 0, 750],
    rotationY: Math.PI / 4,
    description: "Accelerate on dedicated merge lanes and join high-speed highway traffic safely.",
  },
  "3-2": {
    name: "Emergency & Complex Driving",
    levelId: 3,
    sessionNumber: 2,
    spawnPoint: [3.5, 0, -80],
    rotationY: 0,
    description: "Handle multi-lane complex intersections with turning lanes and emergency pull-over zones.",
  },
  "3-3": {
    name: "Combined Advanced Route",
    levelId: 3,
    sessionNumber: 3,
    spawnPoint: [-1000, 0, -600],
    rotationY: 0,
    description: "Master a continuous circuit connecting highway, city, and advanced traffic zones.",
  },
};

export function getSessionSpawnConfig(levelId, sessionNumber) {
  // Test mode uses its own key
  if (levelId === "test") return SESSION_SPAWN_CONFIGS["test-1"];
  const key = `${levelId || 1}-${sessionNumber || 1}`;
  return SESSION_SPAWN_CONFIGS[key] || SESSION_SPAWN_CONFIGS["1-1"];
}
