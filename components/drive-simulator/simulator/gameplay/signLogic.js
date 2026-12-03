// src/simulator/gameplay/signLogic.js

export class SignLogic {
  constructor() {
    this.stopSignZones = [
      { id: "ss-main-n", position: [8.2, 0, 242], radius: 12, passed: false, stopped: false, stopTimer: 0 },
      { id: "ss-main-s", position: [-8.2, 0, -108], radius: 12, passed: false, stopped: false, stopTimer: 0 },
      { id: "ss-com-1", position: [341.8, 0, 242], radius: 12, passed: false, stopped: false, stopTimer: 0 },
    ];

    // Single, uniform speed limit of 80 km/h applies everywhere on the
    // roadmap (all Practice levels and the Test part) — zones kept only
    // to preserve their geographic coverage/names, not to vary the limit.
    this.speedZones = [
      { name: "City Main Avenue", minZ: -300, maxZ: 500, minX: -50, maxX: 50, limitKmh: 80 },
      { name: "Commercial Blvd", minZ: -500, maxZ: 500, minX: 300, maxX: 400, limitKmh: 80 },
      { name: "Industrial Corridor", minZ: -600, maxZ: 600, minX: 650, maxX: 750, limitKmh: 80 },
      { name: "Outer Highway Ring", minZ: 750, maxZ: 1050, minX: -1050, maxX: 1050, limitKmh: 80 },
    ];

    this.activeSpeedLimit = 80; // default 80 km/h
    this.overspeedTimer = 0;
    this.cooldowns = new Map();
  }

  getActiveSpeedLimit(carPosition) {
    const [x, y, z] = carPosition;
    for (const zone of this.speedZones) {
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
        return zone.limitKmh;
      }
    }
    return 80; // fallback 80 km/h
  }

  checkCompliance(carState, delta) {
    const [cx, cy, cz] = carState.position;
    const speed = carState.speedKmh;
    const violations = [];

    // 1. Check Stop Sign Compliance
    this.stopSignZones.forEach((zone) => {
      const dist = Math.hypot(cx - zone.position[0], cz - zone.position[2]);
      const cooldown = this.cooldowns.get(zone.id) || 0;

      if (cooldown > 0) {
        this.cooldowns.set(zone.id, cooldown - delta);
        return;
      }

      if (dist <= zone.radius) {
        // Vehicle is inside Stop Sign Zone
        if (speed < 1.5) {
          zone.stopTimer += delta;
          if (zone.stopTimer >= 0.5) {
            zone.stopped = true;
          }
        }

        zone.passed = true;
      } else if (zone.passed) {
        // Vehicle just exited the Stop Sign Zone
        if (!zone.stopped) {
          this.cooldowns.set(zone.id, 8.0);
          violations.push({
            id: `stop-sign-${zone.id}-${Date.now()}`,
            type: "STOP_SIGN",
            title: "Stop Sign Violation",
            message: "Failed to come to a complete stop at STOP sign! -10 Pts",
            penalty: 10,
          });
        }
        // Reset zone state
        zone.passed = false;
        zone.stopped = false;
        zone.stopTimer = 0;
      }
    });

    // 2. Check Overspeed Compliance
    this.activeSpeedLimit = this.getActiveSpeedLimit(carState.position);
    if (speed > this.activeSpeedLimit + 10) {
      this.overspeedTimer += delta;
      if (this.overspeedTimer > 2.5) {
        this.overspeedTimer = 0;
        violations.push({
          id: `overspeed-${Date.now()}`,
          type: "OVERSPEED",
          title: "Speeding Warning",
          message: `Driving ${speed} km/h in a ${this.activeSpeedLimit} km/h zone! -5 Pts`,
          penalty: 5,
        });
      }
    } else {
      this.overspeedTimer = Math.max(0, this.overspeedTimer - delta);
    }

    return violations;
  }
}

export const signLogic = new SignLogic();
