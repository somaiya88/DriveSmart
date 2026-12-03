// src/simulator/gameplay/basicControlLogic.js
//
// Rule engine for Level 1 - Session 1 ("Basic Control").
// This module is ONLY ever called by sessionManager when
// (levelId === 1 && sessionNumber === 1). It does not touch any
// other level/session logic and every other file's existing
// behaviour is unchanged when this session isn't active.
//
// Covers exactly the Session 1 rubric ("Traffic Signs & Signals"):
//   - Engine start failure
//   - Leaving lane
//   - Collisions
//   - Overspeeding (target 20-30 km/h)
//   - Wrong-way driving
//   - Sudden steering
//   - Traffic signal violations (running a red light)
//   - Failing to finish (time limit)

import { trafficSignalLogic } from "./trafficSignalLogic";

// Route corridor for the 1-1 straight route (spawn [3.5,0,80] -> finish [3.5,0,480]).
// Car faces +Z (rotationY 0), so the allowed travel direction is [0, 1].
const CORRIDOR = { minX: -14, maxX: 21, minZ: 65, maxZ: 495 };
const ALLOWED_DIRECTION = [0, 1];

// Speed cap for Session 1's target band (kept for reference/backwards
// compatibility). Actual per-session caps now live in
// LEVEL1_SESSION_CONFIG below and getLevel1SpeedCapMs().

// Target speed for every level & session (single target, not a band): 80 km/h
export const TARGET_SPEED_MIN = 80;
export const TARGET_SPEED_MAX = 80;
const OVERSPEED_HARD_LIMIT = TARGET_SPEED_MAX + 5; // 85 km/h before it counts as a violation
const OVERSPEED_SUSTAIN_SEC = 1.5;

// Time allowed to complete the ~2-3 minute route before it's scored as "failed to finish"
export const MAX_SESSION_SECONDS = 210; // 3.5 min hard cap

// Known static roadside hazards inside the 1-1 corridor (streetlights, the
// stop-sign post, the signal post) used as simple collision proxies —
// these positions come from Obstacles.jsx / signLogic.js / trafficSignalLogic.js.
const COLLISION_HAZARDS = [
  { id: "sl-w-120", x: -9.5, z: 120 },
  { id: "sl-e-120", x: 9.5, z: 120 },
  { id: "sl-w-240", x: -9.5, z: 240 },
  { id: "sl-e-240", x: 9.5, z: 240 },
  { id: "sl-w-360", x: -9.5, z: 360 },
  { id: "sl-e-360", x: 9.5, z: 360 },
  { id: "sl-w-480", x: -9.5, z: 480 },
  { id: "sl-e-480", x: 9.5, z: 480 },
  { id: "stop-sign-post", x: 8.2, z: 242 },
  { id: "signal-post", x: -8, z: 240 },
];
const COLLISION_RADIUS = 2.4;
const COLLISION_COOLDOWN = 5.0;

const LANE_GRACE_SEC = 0.6;
const LANE_COOLDOWN = 5.0;

const STEER_RATE_THRESHOLD = 2.6; // steering units/sec change
const STEER_MIN_SPEED_KMH = 12;
const STEER_COOLDOWN = 4.0;

const WRONG_WAY_MIN_SPEED_KMH = 4;
const WRONG_WAY_COOLDOWN = 6.0;

// Per-session speed cap / time cap for ALL of Level 1 (extended to Sessions
// 2 and 3 on request, same idea as Session 1: stop the route being blown
// through in a few seconds, and give a consistent engine-start/timeout/
// end-report experience across the whole level).
export const LEVEL1_SESSION_CONFIG = {
  1: { maxSpeedKmh: 40, maxReverseKmh: 18, maxSeconds: 210 },
  2: { maxSpeedKmh: 40, maxReverseKmh: 18, maxSeconds: 240 },
  3: { maxSpeedKmh: 28, maxReverseKmh: 15, maxSeconds: 150 }, // lower cap: this session is a parking maneuver
};

export function getLevel1SpeedCapMs(sessionNumber) {
  const cfg = LEVEL1_SESSION_CONFIG[sessionNumber] || LEVEL1_SESSION_CONFIG[1];
  return {
    maxSpeedMs: cfg.maxSpeedKmh / 6.48,
    maxReverseSpeedMs: -cfg.maxReverseKmh / 6.48,
  };
}

class BasicControlLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.engineStarted = false;
    this.engineFailureLogged = false;
    this.elapsed = 0;
    this.timedOut = false;

    this.laneTimer = 0;
    this.laneCooldown = 0;
    this.hazardCooldowns = new Map();
    this.wrongWayCooldown = 0;
    this.steerCooldown = 0;
    this.overspeedTimer = 0;

    this.lastSteeringInput = 0;
  }

  startEngine() {
    this.engineStarted = true;
  }

  // Called from Car.jsx whenever the player presses the throttle before starting the engine.
  registerThrottleBeforeStart() {
    if (this.engineFailureLogged) return null;
    this.engineFailureLogged = true;
    return {
      id: `engine-fail-${Date.now()}`,
      type: "ENGINE_FAIL",
      title: "Engine Start Failure",
      message: "Tried to move before starting the engine! -10 Pts",
      penalty: 10,
    };
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   */
  checkCompliance(carState, delta) {
    const violations = [];
    if (!this.engineStarted) return violations;

    this.elapsed += delta;

    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;
    const rotY = carState.headingAngle;
    const steer = carState.steeringInput || 0;

    // Decay cooldowns
    this.laneCooldown = Math.max(0, this.laneCooldown - delta);
    this.wrongWayCooldown = Math.max(0, this.wrongWayCooldown - delta);
    this.steerCooldown = Math.max(0, this.steerCooldown - delta);
    this.hazardCooldowns.forEach((t, id) => {
      if (t > 0) this.hazardCooldowns.set(id, t - delta);
    });

    // 1. Lane departure (reuses carController's isOffRoad, already road-aware)
    if (carState.isOffRoad) {
      this.laneTimer += delta;
      if (this.laneTimer >= LANE_GRACE_SEC && this.laneCooldown <= 0) {
        this.laneCooldown = LANE_COOLDOWN;
        violations.push({
          id: `off-lane-${Date.now()}`,
          type: "OFF_LANE",
          title: "Off Lane!",
          message: "Left your driving lane! -10 Pts",
          penalty: 10,
        });
      }
    } else {
      this.laneTimer = 0;
    }

    // 2. Collisions with static roadside hazards
    for (const hazard of COLLISION_HAZARDS) {
      const dist = Math.hypot(cx - hazard.x, cz - hazard.z);
      const cooldown = this.hazardCooldowns.get(hazard.id) || 0;
      if (dist <= COLLISION_RADIUS && speed > 2 && cooldown <= 0) {
        this.hazardCooldowns.set(hazard.id, COLLISION_COOLDOWN);
        violations.push({
          id: `collision-${hazard.id}-${Date.now()}`,
          type: "COLLISION",
          title: "Collision!",
          message: "You collided with a roadside object! -20 Pts",
          penalty: 20,
        });
      }
    }

    // 3. Overspeeding (target 20-30 km/h)
    if (speed > OVERSPEED_HARD_LIMIT) {
      this.overspeedTimer += delta;
      if (this.overspeedTimer >= OVERSPEED_SUSTAIN_SEC) {
        this.overspeedTimer = 0;
        violations.push({
          id: `overspeed-${Date.now()}`,
          type: "OVERSPEED",
          title: "Speeding!",
          message: `Driving ${speed} km/h — target speed is ${TARGET_SPEED_MIN} km/h! -5 Pts`,
          penalty: 5,
        });
      }
    } else {
      this.overspeedTimer = Math.max(0, this.overspeedTimer - delta);
    }

    // 4. Wrong-way driving (only inside the 1-1 corridor)
    const inCorridor =
      cx >= CORRIDOR.minX && cx <= CORRIDOR.maxX && cz >= CORRIDOR.minZ && cz <= CORRIDOR.maxZ;
    if (inCorridor && speed > WRONG_WAY_MIN_SPEED_KMH && this.wrongWayCooldown <= 0) {
      const forwardX = Math.sin(rotY);
      const forwardZ = Math.cos(rotY);
      const dot = forwardX * ALLOWED_DIRECTION[0] + forwardZ * ALLOWED_DIRECTION[1];
      if (dot < -0.4) {
        this.wrongWayCooldown = WRONG_WAY_COOLDOWN;
        violations.push({
          id: `wrong-way-${Date.now()}`,
          type: "WRONG_WAY",
          title: "Wrong Way!",
          message: "Driving in the wrong direction on the route! -20 Pts",
          penalty: 20,
        });
      }
    }

    // 5. Sudden steering
    const steerRate = Math.abs(steer - this.lastSteeringInput) / Math.max(delta, 0.001);
    if (speed > STEER_MIN_SPEED_KMH && steerRate > STEER_RATE_THRESHOLD && this.steerCooldown <= 0) {
      this.steerCooldown = STEER_COOLDOWN;
      violations.push({
        id: `sudden-steer-${Date.now()}`,
        type: "SUDDEN_STEER",
        title: "Sudden Steering!",
        message: "Jerked the wheel too sharply — steer smoothly! -10 Pts",
        penalty: 10,
      });
    }
    this.lastSteeringInput = steer;

    // 6. Traffic signal compliance (red light violations)
    const signalViolations = trafficSignalLogic.checkCompliance(carState, delta);
    signalViolations.forEach((v) => violations.push(v));

    // 7. Failing to finish in time
    if (!this.timedOut && this.elapsed >= MAX_SESSION_SECONDS) {
      this.timedOut = true;
      violations.push({
        id: `timeout-${Date.now()}`,
        type: "TIMEOUT",
        title: "Time's Up!",
        message: "Did not reach the finish line in time. -15 Pts",
        penalty: 15,
      });
    }

    return violations;
  }

  /**
   * Lighter-weight checks reused for Level 1 / Sessions 2 & 3: engine gate
   * (handled by the shared engineStarted flag), lane discipline, sudden
   * steering, and the session's own time cap. Deliberately does NOT include
   * collision or wrong-way checks — those stay with each session's existing,
   * verified logic (drivingRules.js for one-way/no-entry on Session 2;
   * parkingLogic.js for Session 3) rather than guessed hazard positions.
   *
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   * @param {number} maxSeconds - this session's time cap
   */
  checkGenericQuality(carState, delta, maxSeconds) {
    const violations = [];
    if (!this.engineStarted) return violations;

    this.elapsed += delta;

    const speed = carState.speedKmh;
    const steer = carState.steeringInput || 0;

    this.laneCooldown = Math.max(0, this.laneCooldown - delta);
    this.steerCooldown = Math.max(0, this.steerCooldown - delta);

    // Lane departure
    if (carState.isOffRoad) {
      this.laneTimer += delta;
      if (this.laneTimer >= LANE_GRACE_SEC && this.laneCooldown <= 0) {
        this.laneCooldown = LANE_COOLDOWN;
        violations.push({
          id: `off-lane-${Date.now()}`,
          type: "OFF_LANE",
          title: "Off Lane!",
          message: "Left your driving lane! -10 Pts",
          penalty: 10,
        });
      }
    } else {
      this.laneTimer = 0;
    }

    // Sudden steering
    const steerRate = Math.abs(steer - this.lastSteeringInput) / Math.max(delta, 0.001);
    if (speed > STEER_MIN_SPEED_KMH && steerRate > STEER_RATE_THRESHOLD && this.steerCooldown <= 0) {
      this.steerCooldown = STEER_COOLDOWN;
      violations.push({
        id: `sudden-steer-${Date.now()}`,
        type: "SUDDEN_STEER",
        title: "Sudden Steering!",
        message: "Jerked the wheel too sharply — steer smoothly! -10 Pts",
        penalty: 10,
      });
    }
    this.lastSteeringInput = steer;

    // Failing to finish in time
    if (!this.timedOut && this.elapsed >= maxSeconds) {
      this.timedOut = true;
      violations.push({
        id: `timeout-${Date.now()}`,
        type: "TIMEOUT",
        title: "Time's Up!",
        message: "Did not complete the session in time. -15 Pts",
        penalty: 15,
      });
    }

    return violations;
  }
}

export const basicControlLogic = new BasicControlLogic();
