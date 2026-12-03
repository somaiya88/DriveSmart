// src/simulator/gameplay/pedestrianLogic.js
//
// Detects the car hitting a pedestrian. Reads live pedestrian
// positions from pedestrianTracker.js (written every frame by each
// <Pedestrian> instance in Pedestrian.jsx) and compares them against
// the car's current position, the same way basicControlLogic.js
// checks distance to static roadside hazards.
//
// Driven entirely by live positions rather than hardcoded per-level
// coordinates, so it works for every session that has pedestrians on
// the map (currently Level 2 / Session 1's zebra crossings) without
// needing separate per-session hazard lists.

import { getAllPedestrianPositions } from "./pedestrianTracker";

const HIT_RADIUS = 2.2; // car-to-pedestrian distance counted as a "hit"
const HIT_MIN_SPEED = 2; // km/h — ignore near-stationary bumps
const HIT_COOLDOWN = 4.0; // seconds before the same pedestrian can register another hit
const HIT_PENALTY = 25;

class PedestrianLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.cooldowns = new Map();
  }

  /**
   * @param {object} carState - carController.getState()
   * @param {number} delta - seconds since last frame
   */
  checkCompliance(carState, delta) {
    const violations = [];
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;

    // Decay cooldowns
    this.cooldowns.forEach((t, id) => {
      if (t > 0) this.cooldowns.set(id, t - delta);
    });

    const pedestrians = getAllPedestrianPositions();
    pedestrians.forEach((pos, id) => {
      const dist = Math.hypot(cx - pos.x, cz - pos.z);
      const cooldown = this.cooldowns.get(id) || 0;
      if (dist <= HIT_RADIUS && speed > HIT_MIN_SPEED && cooldown <= 0) {
        this.cooldowns.set(id, HIT_COOLDOWN);
        violations.push({
          id: `pedestrian-hit-${id}-${Date.now()}`,
          type: "PEDESTRIAN_HIT",
          title: "Pedestrian Hit!",
          message: "You hit a pedestrian! -25 Pts",
          penalty: HIT_PENALTY,
        });
      }
    });

    return violations;
  }
}

export const pedestrianLogic = new PedestrianLogic();
