// src/simulator/gameplay/highwayMergeLogic.js
//
// Level 3 / Session 1 — "Highway & Merging Route" rule engine.
//
// The merge point is where the diagonal accel lead-in (Road.jsx: first
// "3-1" Highway piece) turns onto the east-west highway stretch that
// carries the higher-speed traffic (Road.jsx: second "3-1" Highway piece
// + OtherVehicle axis="x" pairs around z=829-841). Mirrors the static-zone
// pattern already used by overtakingLogic.js / hillRoundaboutLogic.js
// rather than adding new live-traffic tracking.

export const HIGHWAY_MERGE_TARGET_KMH = 55; // must be at/above this when crossing the merge point — well above the 20-30 km/h Level 1/2 target speed band, matching a real highway merge speed

const MERGE_POINT = { x: 684.85, z: 834.85 }; // where the accel lead-in turns onto the highway stretch (Road.jsx)
const MERGE_ZONE_RADIUS = 25; // catches the car as it crosses from the lead-in onto the highway

const SLOW_MERGE_PENALTY = 10;

class HighwayMergeLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.mergeSpeedChecked = false;
    this.mergeCompleted = false;
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame (unused here, kept for
   *   the same checkCompliance(carState, delta) signature as the other
   *   session rule engines)
   */
  checkCompliance(carState, delta) {
    const violations = [];
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;

    const dist = Math.hypot(cx - MERGE_POINT.x, cz - MERGE_POINT.z);
    const inZone = dist <= MERGE_ZONE_RADIUS;

    // Only judge the merge once, the first time the car crosses the zone —
    // same one-shot pattern as signLogic.js's stop-sign zones.
    if (inZone && !this.mergeSpeedChecked) {
      this.mergeSpeedChecked = true;

      if (speed >= HIGHWAY_MERGE_TARGET_KMH) {
        // Clean merge — same "only mark done if no violation happened"
        // pattern as hillRoundaboutLogic.js's roundaboutCleared.
        // Session completion itself doesn't depend on this: it's judged
        // separately by the finish-marker distance check in
        // sessionManager.js, same as every other session.
        this.mergeCompleted = true;
      } else {
        violations.push({
          id: `slow-merge-${Date.now()}`,
          type: "SLOW_MERGE",
          title: "Merged Too Slowly",
          message: `Joined the highway at ${speed} km/h — accelerate to at least ${HIGHWAY_MERGE_TARGET_KMH} km/h before merging! -10 Pts`,
          penalty: SLOW_MERGE_PENALTY,
        });
      }
    }

    return violations;
  }

  getMergeCompleted() {
    return this.mergeCompleted;
  }
}

export const highwayMergeLogic = new HighwayMergeLogic();
