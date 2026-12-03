// src/simulator/gameplay/hillRoundaboutLogic.js
//
// Level 2 / Session 3 — "Roundabout Route" rule engine.
//
// The route (sessionConfig.js "2-3", spawn [0,0,560]) runs straight
// into the north roundabout at [0,800] (outer radius 22 / inner
// radius 8 — see Road.jsx "rb-north"), then continues flat to the
// highway. (The elevated hill/incline that previously sat at
// [0,0,822]-[0,0,982] has been removed from the roadmap — see
// Road.jsx — so there is no incline/rollback check here anymore.)
// This remains a self-contained, zone/geometry-driven checker with
// no live tracker and no changes to Road.jsx or any shared component.
//
// Session 2-3 is also a combined review of Session 1 & 2 rules
// (lane discipline + pedestrian safety + safe overtaking).
// Pedestrian safety is already covered — pedestrianLogic.js runs
// unconditionally for every non-Level-1-Session-1 session, this one
// included. Safe overtaking isn't re-tested here: overtakingLogic.js's
// slow vehicle/overtake zone lives only on the 2-2 avenue, and this
// route's roundabout arm is single-lane with no room to safely add a
// passing maneuver. Lane discipline, however, had no coverage at all
// for Level 2 (basicControlLogic's OFF_LANE check only runs for
// Level 1), so it's added below the same way overtakingLogic/this
// file already scope their own checks to one session — reusing
// carController's existing isOffRoad flag (isOnRoad() in utils.js,
// already computed for every session) rather than adding a new
// tracker or touching any other session.

const ROUNDABOUT_CENTER = { x: 0, z: 800 };
const ROUNDABOUT_OUTER_RADIUS = 22;
const ROUNDABOUT_INNER_RADIUS = 8;
const ROUNDABOUT_YIELD_SPEED_KMH = 25; // max safe speed when crossing into the roundabout

const ISLAND_HIT_COOLDOWN = 4.0;
const LANE_GRACE_SEC = 1.0; // matches basicControlLogic's OFF_LANE grace period
const LANE_COOLDOWN = 5.0;

const TOO_FAST_PENALTY = 20;
const ISLAND_HIT_PENALTY = 15;
const OFF_LANE_PENALTY = 10; // matches basicControlLogic's OFF_LANE penalty

class HillRoundaboutLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.wasInsideRoundabout = false;
    this.yieldChecked = false;
    this.islandCooldown = 0;
    this.roundaboutCleared = false; // no TOO_FAST / island violations by the time it's exited
    this.roundaboutTooFast = false;
    this.roundaboutIslandHit = false;
    this.laneTimer = 0;
    this.laneCooldown = 0;
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   */
  checkCompliance(carState, delta) {
    const violations = [];
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;

    if (this.islandCooldown > 0) this.islandCooldown -= delta;
    if (this.laneCooldown > 0) this.laneCooldown -= delta;

    // --- Lane discipline (combined review of Session 1/2 rules) ---
    if (carState.isOffRoad) {
      this.laneTimer += delta;
      if (this.laneTimer >= LANE_GRACE_SEC && this.laneCooldown <= 0) {
        this.laneCooldown = LANE_COOLDOWN;
        violations.push({
          id: `off-lane-${Date.now()}`,
          type: "OFF_LANE",
          title: "Off Lane!",
          message: "Left your driving lane! -10 Pts",
          penalty: OFF_LANE_PENALTY,
        });
      }
    } else {
      this.laneTimer = 0;
    }

    // --- Roundabout: yield-on-entry + don't drive over the center island ---
    const distFromCenter = Math.hypot(cx - ROUNDABOUT_CENTER.x, cz - ROUNDABOUT_CENTER.z);
    const insideRoundabout = distFromCenter <= ROUNDABOUT_OUTER_RADIUS;

    if (insideRoundabout && !this.wasInsideRoundabout && !this.yieldChecked) {
      // Moment of crossing from outside into the roundabout circle.
      this.yieldChecked = true;
      if (speed > ROUNDABOUT_YIELD_SPEED_KMH) {
        this.roundaboutTooFast = true;
        violations.push({
          id: `roundabout-fast-${Date.now()}`,
          type: "ROUNDABOUT_TOO_FAST",
          title: "Failed to Yield!",
          message: "Entered the roundabout too fast — slow down and yield! -20 Pts",
          penalty: TOO_FAST_PENALTY,
        });
      }
    }
    this.wasInsideRoundabout = insideRoundabout;

    if (insideRoundabout && distFromCenter < ROUNDABOUT_INNER_RADIUS && speed > 2 && this.islandCooldown <= 0) {
      this.islandCooldown = ISLAND_HIT_COOLDOWN;
      this.roundaboutIslandHit = true;
      violations.push({
        id: `roundabout-island-${Date.now()}`,
        type: "ROUNDABOUT_ISLAND_HIT",
        title: "Drove Over the Island!",
        message: "Cut across the roundabout's central island! -15 Pts",
        penalty: ISLAND_HIT_PENALTY,
      });
    }

    if (
      !this.roundaboutCleared &&
      this.yieldChecked &&
      !insideRoundabout &&
      cz > ROUNDABOUT_CENTER.z &&
      !this.roundaboutTooFast &&
      !this.roundaboutIslandHit
    ) {
      this.roundaboutCleared = true;
    }

    return violations;
  }

  getRoundaboutCleared() {
    return this.roundaboutCleared;
  }
}

export const hillRoundaboutLogic = new HillRoundaboutLogic();
