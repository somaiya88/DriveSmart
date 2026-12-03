// src/simulator/gameplay/emergencyPulloverLogic.js
//
// Level 3 / Session 2 ("Emergency & Complex Driving") rule engine.
//
// Two things this session actually needs to track, both position/speed
// based (same static-zone pattern as overtakingLogic.js / hillRoundaboutLogic.js
// / highwayMergeLogic.js — no live-traffic tracking):
//
//   1. The emergency pull-over: the player must steer onto the marked
//      shoulder bay (Road.jsx "EMERGENCY PULL-OVER ROUTE" red strips at
//      x=±12, z -70 to -40) and come to a stop and hold briefly — mirrors
//      parkingLogic.js's ENTERING/HOLDING/COMPLETED state machine, just
//      with a looser speed threshold since this isn't a precision park.
//   2. Clearing the complex intersection at J.central [0,0] (Road.jsx) —
//      a simple "car has exited east of the junction, onto the comCentral
//      arm" check (this route turns east through the intersection, see
//      MiniMap.jsx "3-2"), same lightweight pattern as hillRoundaboutLogic's
//      roundaboutCleared flag.

export const PULLOVER_HOLD_REQUIRED_SEC = 1.5;
export const PULLOVER_STATIONARY_KMH = 5;

// Shoulder bay bounding box — matches the red strip meshes in Road.jsx
// (both sides of the road, since either shoulder is a valid pull-over).
const PULLOVER_ZONE = { minAbsX: 9, maxAbsX: 15, minZ: -70, maxZ: -40 };

// East of the J.central Crossroads (half-size 7, Road.jsx) — the route
// turns east through the junction onto the comCentral arm (MiniMap.jsx
// "3-2"), so "cleared" means the car has exited that east side, not
// continued north. Paired with a loose Z band so a wide turn still counts.
const INTERSECTION_CLEAR_X = 10;
const INTERSECTION_CLEAR_Z_BAND = 20;

class EmergencyPulloverLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.state = "OUTSIDE"; // OUTSIDE | ENTERING | HOLDING | COMPLETED | LEFT_EARLY
    this.holdTimer = 0;
    this.pulloverCompleted = false;
    this.intersectionCleared = false;
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   */
  checkCompliance(carState, delta) {
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;

    const inZone =
      Math.abs(cx) >= PULLOVER_ZONE.minAbsX &&
      Math.abs(cx) <= PULLOVER_ZONE.maxAbsX &&
      cz >= PULLOVER_ZONE.minZ &&
      cz <= PULLOVER_ZONE.maxZ;

    if (inZone) {
      if (this.state === "OUTSIDE" || this.state === "LEFT_EARLY") {
        this.state = "ENTERING";
      }

      if (speed <= PULLOVER_STATIONARY_KMH) {
        this.state = "HOLDING";
        this.holdTimer += delta;

        if (this.holdTimer >= PULLOVER_HOLD_REQUIRED_SEC && !this.pulloverCompleted) {
          this.pulloverCompleted = true;
          this.state = "COMPLETED";
        }
      } else if (this.state === "HOLDING") {
        // Moved again before the hold finished — same reset-on-move
        // pattern as parkingLogic.js.
        this.holdTimer = 0;
        this.state = "ENTERING";
      }
    } else if ((this.state === "HOLDING" || this.state === "ENTERING") && !this.pulloverCompleted) {
      this.state = "LEFT_EARLY";
      this.holdTimer = 0;
    }

    // Once cleared, stays cleared for the rest of the session — same
    // one-way flag pattern as hillRoundaboutLogic's cleared getters.
    if (!this.intersectionCleared && cx >= INTERSECTION_CLEAR_X && Math.abs(cz) <= INTERSECTION_CLEAR_Z_BAND) {
      this.intersectionCleared = true;
    }

    // Purely objective-tracking (no scored infractions defined for this
    // session yet) — matches highwayMergeLogic's shape, just with an
    // empty violations list.
    return [];
  }

  getPulloverCompleted() {
    return this.pulloverCompleted;
  }

  getIntersectionCleared() {
    return this.intersectionCleared;
  }

  getHoldProgress() {
    return Math.min(100, Math.round((this.holdTimer / PULLOVER_HOLD_REQUIRED_SEC) * 100));
  }
}

export const emergencyPulloverLogic = new EmergencyPulloverLogic();
