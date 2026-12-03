// src/simulator/gameplay/overtakingLogic.js
//
// Level 2 / Session 2 — "Safe Overtaking Route" rule engine.
//
// The route runs along the x=700 avenue (see sessionConfig.js "2-2"),
// where a slower truck already loops in the player's own lane
// (Road.jsx: OtherVehicle fixedCoord={703.5} ... modelPath="truck.glb").
// Rather than adding a new live-position tracker for that decorative
// traffic (which would mean touching Road.jsx / OtherVehicle.jsx —
// shared files used by every other session too), this follows the
// same static-zone pattern already used in drivingRules.js
// (oneWaySegments / noEntryZones): a fixed stretch of the route is
// marked as the "overtake zone", and the player is expected to safely
// move into the oncoming lane to pass, then return to their own lane.

const ROAD_CENTER_X = 700;
const LANE_HALF_WIDTH = 3.5; // matches HALF_ROAD/2 lane offset used by OtherVehicle placements

// Stretch of the route (world Z) where the slow vehicle occupies the
// player's lane, between the "2-2" spawn (z=-450) and finish marker
// (z=-50), so a safe overtake is expected somewhere in this window.
const OVERTAKE_ZONE_MIN_Z = -370;
const OVERTAKE_ZONE_MAX_Z = -200;

const MAX_ONCOMING_LANE_SECONDS = 6.0; // safe upper bound for time spent in the opposite lane
const MOVING_SPEED_THRESHOLD = 4; // km/h — ignore near-stationary readings

const LINGER_PENALTY = 15;
const OFF_ROAD_PENALTY = 10;
const MISSED_OVERTAKE_PENALTY = 15;

class OvertakingLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.enteredOncomingLane = false;
    this.returnedToOwnLane = false;
    this.overtakeCompleted = false;
    this.oncomingLaneTimer = 0;
    this.lingerCooldown = 0;
    this.offRoadCooldown = 0;
    this.missedOvertakePenalized = false;
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   */
  checkCompliance(carState, delta) {
    const violations = [];
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;

    const inZone = cz >= OVERTAKE_ZONE_MIN_Z && cz <= OVERTAKE_ZONE_MAX_Z;
    const inOncomingLane = cx < ROAD_CENTER_X;

    // Decay cooldowns
    if (this.lingerCooldown > 0) this.lingerCooldown -= delta;
    if (this.offRoadCooldown > 0) this.offRoadCooldown -= delta;

    // Track the overtake maneuver: crossing into the oncoming lane while
    // inside the overtake zone, then returning to the own lane afterward.
    if (inZone && inOncomingLane && speed > MOVING_SPEED_THRESHOLD) {
      this.enteredOncomingLane = true;
      this.oncomingLaneTimer += delta;

      if (this.oncomingLaneTimer >= MAX_ONCOMING_LANE_SECONDS && this.lingerCooldown <= 0) {
        this.lingerCooldown = 6.0;
        violations.push({
          id: `overtake-linger-${Date.now()}`,
          type: "ONCOMING_LANE_LINGER",
          title: "Unsafe Overtake!",
          message: "Spent too long in the oncoming lane! -15 Pts",
          penalty: LINGER_PENALTY,
        });
      }
    } else if (!inOncomingLane) {
      this.oncomingLaneTimer = 0;
      if (this.enteredOncomingLane && cz > OVERTAKE_ZONE_MIN_Z) {
        this.returnedToOwnLane = true;
      }
    }

    if (this.enteredOncomingLane && this.returnedToOwnLane) {
      this.overtakeCompleted = true;
    }

    // Went off the paved road while attempting to pass (steered too wide)
    if (inZone && carState.isOffRoad && speed > MOVING_SPEED_THRESHOLD && this.offRoadCooldown <= 0) {
      this.offRoadCooldown = 5.0;
      violations.push({
        id: `overtake-offroad-${Date.now()}`,
        type: "OVERTAKE_OFF_ROAD",
        title: "Off the Road!",
        message: "Left the paved lane during the overtake! -10 Pts",
        penalty: OFF_ROAD_PENALTY,
      });
    }

    // Passed the whole overtake zone without ever attempting the maneuver
    if (cz > OVERTAKE_ZONE_MAX_Z && !this.overtakeCompleted && !this.missedOvertakePenalized) {
      this.missedOvertakePenalized = true;
      violations.push({
        id: `overtake-missed-${Date.now()}`,
        type: "OVERTAKE_MISSED",
        title: "Overtake Not Completed",
        message: "Passed the slow vehicle zone without safely overtaking. -15 Pts",
        penalty: MISSED_OVERTAKE_PENALTY,
      });
    }

    return violations;
  }

  getOvertakeCompleted() {
    return this.overtakeCompleted;
  }
}

export const overtakingLogic = new OvertakingLogic();
