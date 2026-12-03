// src/simulator/gameplay/drivingRules.js

export class DrivingRules {
  constructor() {
    this.oneWaySegments = [
      {
        id: "res-oneway-loop",
        name: "Residential One-Way Loop",
        minX: -365,
        maxX: -335,
        minZ: 120,
        maxZ: 350,
        // Expected direction: Southbound (heading angle near Math.PI, cos(heading) < -0.5)
        allowedDirection: [0, -1],
      },
    ];

    this.noEntryZones = [
      {
        id: "res-no-entry-exit",
        position: [-350, 0, 120],
        radius: 12,
        forbiddenDirection: [0, 1], // Northbound entry into exit lane
      },
    ];

    this.cooldowns = new Map();
  }

  checkCompliance(carState, delta) {
    const [cx, cy, cz] = carState.position;
    const rotY = carState.headingAngle;
    const speed = carState.speedKmh;
    const violations = [];

    // Forward direction vector of car
    const forwardZ = Math.cos(rotY);
    const forwardX = Math.sin(rotY);

    // 1. Check One-Way Segment Direction
    for (const segment of this.oneWaySegments) {
      if (cx >= segment.minX && cx <= segment.maxX && cz >= segment.minZ && cz <= segment.maxZ) {
        if (speed > 4.0) {
          // Dot product between car forward vector and allowed direction
          const dot = forwardX * segment.allowedDirection[0] + forwardZ * segment.allowedDirection[1];
          if (dot < -0.4) {
            const cooldown = this.cooldowns.get(segment.id) || 0;
            if (cooldown <= 0) {
              this.cooldowns.set(segment.id, 6.0);
              violations.push({
                id: `wrong-way-${Date.now()}`,
                type: "WRONG_WAY",
                title: "Wrong Way Driving!",
                message: "Driving against one-way traffic direction! -20 Pts",
                penalty: 20,
              });
            }
          }
        }
      }
    }

    // 2. Check No-Entry Zone Entry
    for (const zone of this.noEntryZones) {
      const dist = Math.hypot(cx - zone.position[0], cz - zone.position[2]);
      if (dist <= zone.radius && speed > 3.0) {
        const dot = forwardX * zone.forbiddenDirection[0] + forwardZ * zone.forbiddenDirection[1];
        if (dot > 0.5) {
          const cooldown = this.cooldowns.get(zone.id) || 0;
          if (cooldown <= 0) {
            this.cooldowns.set(zone.id, 6.0);
            violations.push({
              id: `no-entry-${Date.now()}`,
              type: "NO_ENTRY",
              title: "No Entry Violation!",
              message: "Entered prohibited No-Entry lane! -20 Pts",
              penalty: 20,
            });
          }
        }
      }
    }

    // Decay cooldowns
    this.cooldowns.forEach((time, key) => {
      if (time > 0) this.cooldowns.set(key, time - delta);
    });

    return violations;
  }
}

export const drivingRules = new DrivingRules();
