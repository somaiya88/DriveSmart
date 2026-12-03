// src/simulator/gameplay/trafficSignalLogic.js

export class TrafficSignalLogic {
  constructor() {
    this.lights = new Map(); // key -> { position, state, stopLineZ, axis }
    this.violations = [];
    this.cooldowns = new Map();

    // Default registered signals
    this.registerSignal("tl-main-1", [-8, 0, 240], 230, "z");
    this.registerSignal("tl-com-1", [343, 0, 240], 330, "x");
    this.registerSignal("tl-south-1", [-7, 0, -107], -120, "z");
    // tl-l1s3-1 (Level 1 / Session 3 "Parking & Combined Route"): car spawns
    // at [430,0,480] and drives south toward the parking lot aisle at z=435,
    // so the stop line sits just north of the lot entrance.
    this.registerSignal("tl-l1s3-1", [430, 0, 460], 452, "z");
  }

  registerSignal(id, position, stopLineCoord, axis = "z") {
    this.lights.set(id, {
      id,
      position,
      stopLineCoord,
      axis,
      state: "red", // red | yellow | green
    });
  }

  updateSignalState(id, newState) {
    if (this.lights.has(id)) {
      this.lights.get(id).state = newState;
    } else {
      this.lights.set(id, { id, state: newState });
    }
  }

  checkCompliance(carState, delta) {
    const [cx, cy, cz] = carState.position;
    const speed = carState.speedKmh;
    const violationsTriggered = [];

    this.lights.forEach((light, id) => {
      if (!light.position) return;
      const [lx, ly, lz] = light.position;
      const dist = Math.hypot(cx - lx, cz - lz);

      // Inspect signals within 35 units
      if (dist < 35) {
        const cooldown = this.cooldowns.get(id) || 0;
        if (cooldown > 0) {
          this.cooldowns.set(id, cooldown - delta);
          return;
        }

        // Check if car crosses stop line during RED light
        if (light.state === "red") {
          const crossedLine =
            light.axis === "z"
              ? Math.abs(cz - light.stopLineCoord) < 5 && speed > 5
              : Math.abs(cx - light.stopLineCoord) < 5 && speed > 5;

          if (crossedLine) {
            this.cooldowns.set(id, 6.0); // 6 sec cooldown per signal violation
            violationsTriggered.push({
              id: `red-light-${id}-${Date.now()}`,
              type: "RED_LIGHT",
              title: "Red Light Violation",
              message: "You ran a red traffic signal! -15 Pts",
              penalty: 15,
            });
          }
        }
      }
    });

    return violationsTriggered;
  }
}

export const trafficSignalLogic = new TrafficSignalLogic();
