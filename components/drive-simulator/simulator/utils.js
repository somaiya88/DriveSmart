// Shared utilities, spatial boundary checks, and reused material/geometry singletons

import * as THREE from "three";

// Map road layout constants
export const ROAD_WIDTH = 14;
export const HALF_ROAD = ROAD_WIDTH / 2;
export const HIGHWAY_WIDTH = 24;
export const HALF_HIGHWAY = HIGHWAY_WIDTH / 2;

// Main grid avenues (N-S) and boulevards (E-W)
const NS_AVENUES = [-700, -350, 0, 350, 700];
const EW_BOULEVARDS = [-550, -300, 0, 250, 500];

// Roundabout centers [x, z]
const ROUNDABOUTS = [
  [0, 800],
  [0, -800],
  [600, 250],
  [-525, -300],
];

// Parking lot bounding boxes [minX, maxX, minZ, maxZ]
const PARKING_LOT_BOXES = [
  [420, 480, 420, 480],
  [420, 480, -480, -420],
  [-480, -420, -280, -220],
  [-480, -420, 420, 480],
  [810, 890, -230, -170],
  [810, 890, -630, -570],
  [-30, 30, -950, -890],
  [-30, 30, 890, 950],
  [-780, -720, 170, 230],
  [-280, -220, -40, 10],
];

/**
 * Checks whether a 2D coordinate (x, z) lies on asphalt (roads, intersections, roundabouts, highway, parking lots).
 * @param {number} x
 * @param {number} z
 * @param {number} margin - extra buffer zone around asphalt edge
 * @returns {boolean}
 * 
 */
/**
 * Computes a bounding-circle radius (world units) that fully encloses an
 * object's footprint in the XZ plane, measured from its ACTUAL geometry
 * rather than guessed — so every collider (player car, NPC vehicles,
 * buildings) matches what's really rendered instead of a hardcoded
 * constant that may not match the model.
 * @param {THREE.Object3D} object3d - the loaded/cloned model (unscaled)
 * @param {number} appliedScale - the scale that gets applied on top (e.g. the `scale` prop)
 */
export function computeFootprintRadius(object3d, appliedScale = 1) {
  const box = new THREE.Box3().setFromObject(object3d);
  const size = new THREE.Vector3();
  box.getSize(size);
  return 0.5 * Math.hypot(size.x, size.z) * appliedScale;
}
export function isOnRoad(x, z, margin = 2.0) {
  const roadLimit = HALF_ROAD + margin;
  const hwyLimit = HALF_HIGHWAY + margin;

  // 1. North-South Avenues (x = -700, -350, 0, 350, 700)
  for (let i = 0; i < NS_AVENUES.length; i++) {
    const avenueX = NS_AVENUES[i];
    if (Math.abs(x - avenueX) <= roadLimit && z >= -1020 && z <= 1020) {
      return true;
    }
  }

  // 2. East-West Boulevards (z = -550, -300, 0, 250, 500)
  for (let i = 0; i < EW_BOULEVARDS.length; i++) {
    const blvdZ = EW_BOULEVARDS[i];
    if (Math.abs(z - blvdZ) <= roadLimit && x >= -1020 && x <= 1020) {
      return true;
    }
  }

  // 3. Roundabouts (outer radius 22)
  for (let i = 0; i < ROUNDABOUTS.length; i++) {
    const [rbX, rbZ] = ROUNDABOUTS[i];
    const dist = Math.hypot(x - rbX, z - rbZ);
    if (dist <= 22 + margin) {
      return true;
    }
  }

  // 4. Outer Highway Loop
  // North Leg
  if (Math.abs(z - 1000) <= hwyLimit && x >= -820 && x <= 820) return true;
  // South Leg
  if (Math.abs(z - (-1000)) <= hwyLimit && x >= -820 && x <= 820) return true;
  // East Leg
  if (Math.abs(x - 1000) <= hwyLimit && z >= -820 && z <= 820) return true;
  // West Leg
  if (Math.abs(x - (-1000)) <= hwyLimit && z >= -820 && z <= 820) return true;

  // Highway Curved Corners
  const corners = [
    [800, 800],
    [800, -800],
    [-800, -800],
    [-800, 800],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [cx, cz] = corners[i];
    const r = Math.hypot(x - cx, z - cz);
    if (Math.abs(r - 200) <= hwyLimit) return true;
  }

  // 5. Parking Lots
  for (let i = 0; i < PARKING_LOT_BOXES.length; i++) {
    const [minX, maxX, minZ, maxZ] = PARKING_LOT_BOXES[i];
    if (
      x >= minX - margin &&
      x <= maxX + margin &&
      z >= minZ - margin &&
      z <= maxZ + margin
    ) {
      return true;
    }
  }

  // 6. Merge Lanes & U-Turns
  const mergeCenters = [
    [600, 750],
    [-600, 750],
    [600, -750],
    [-600, -750],
    [0, -420],
    [350, 380],
    [-350, -420],
  ];
  for (let i = 0; i < mergeCenters.length; i++) {
    const [mcX, mcZ] = mergeCenters[i];
    if (Math.hypot(x - mcX, z - mcZ) <= 30 + margin) return true;
  }

  // 7. Level 3 / Session 1 "Highway & Merging Route" spur (Road.jsx):
  // diagonal lead-in from the [600,750] merge lane spawn out to where it
  // turns onto the east-west highway stretch. Modeled as a capsule along
  // the centerline rather than a circle (like mergeCenters above) since
  // it's a long diagonal run, not a compact junction.
  {
    const x1 = 600, z1 = 750; // 3-1 spawn / merge lane center
    const x2 = 684.85, z2 = 834.85; // where it turns onto the highway stretch
    const segDX = x2 - x1;
    const segDZ = z2 - z1;
    const segLenSq = segDX * segDX + segDZ * segDZ;
    const t = segLenSq > 0 ? Math.max(0, Math.min(1, ((x - x1) * segDX + (z - z1) * segDZ) / segLenSq)) : 0;
    const projX = x1 + t * segDX;
    const projZ = z1 + t * segDZ;
    if (Math.hypot(x - projX, z - projZ) <= hwyLimit) return true;
  }

  // 8. Level 3 / Session 1 highway stretch — the east-west run carrying
  // the higher-speed traffic (Road.jsx second Highway piece + OtherVehicle
  // axis="x" pairs), ending near the fixed finish [995,0,835]
  // (sessionManager.js "3-1").
  if (Math.abs(z - 834.85) <= hwyLimit && x >= 684.85 && x <= 1014.85) return true;

  return false;
}

// ----------------------------------------------------
// Shared WebGL Material Singletons to eliminate memory churn
// ----------------------------------------------------
export const sharedAsphaltMaterial = new THREE.MeshStandardMaterial({
  color: "#2E2E2E",
  roughness: 0.9,
  metalness: 0,
});

export const sharedHighwayAsphaltMaterial = new THREE.MeshStandardMaterial({
  color: "#252525",
  roughness: 0.85,
  metalness: 0.05,
});

export const sharedYellowLineMaterial = new THREE.MeshStandardMaterial({
  color: "#FFD700",
  roughness: 0.6,
  metalness: 0,
});

export const sharedWhiteLineMaterial = new THREE.MeshStandardMaterial({
  color: "#FFFFFF",
  roughness: 0.6,
  metalness: 0,
});

export const sharedGrassMaterial = new THREE.MeshStandardMaterial({
  color: "#3a5f3a",
  roughness: 1,
});

export const sharedCurvedRoadOuterLineMat = new THREE.MeshStandardMaterial({
  color: "yellow",
  roughness: 0.6,
});

export const sharedCurvedRoadInnerLineMat = new THREE.MeshStandardMaterial({
  color: "yellow",
  roughness: 0.6,
});

export const sharedDashedLineGeo = new THREE.PlaneGeometry(0.35, 5);
