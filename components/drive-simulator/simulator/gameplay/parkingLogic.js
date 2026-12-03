// src/simulator/gameplay/parkingLogic.js

export class ParkingLogic {
  constructor() {
    this.targetStall = {
      name: "Commercial Parking Bay #1",
      minX: 432,
      maxX: 460,
      minZ: 422,
      maxZ: 445,
      targetHeading: Math.PI / 2, // West/East orientation
      headingToleranceRad: 0.45, // ~26 degrees
      holdRequiredSec: 1.5,
    };

    this.state = "OUTSIDE"; // OUTSIDE | ENTERING | HOLDING | COMPLETED | LEFT_EARLY
    this.holdTimer = 0;
    this.isCompleted = false;
  }

  reset() {
    this.state = "OUTSIDE";
    this.holdTimer = 0;
    this.isCompleted = false;
  }

  checkCompliance(carState, delta) {
    const [cx, cy, cz] = carState.position;
    const speed = carState.speedKmh;
    const rotY = carState.headingAngle;
    const stall = this.targetStall;

    const insideStall = cx >= stall.minX && cx <= stall.maxX && cz >= stall.minZ && cz <= stall.maxZ;
    const isStationary = speed < 1.0;

    // Check heading alignment (angle diff)
    const angleDiff = Math.abs(Math.sin(rotY - stall.targetHeading));
    const aligned = angleDiff < Math.sin(stall.headingToleranceRad);

    const feedbackEvents = [];

    if (insideStall) {
      if (this.state === "OUTSIDE" || this.state === "LEFT_EARLY") {
        this.state = "ENTERING";
      }

      if (isStationary && aligned) {
        this.state = "HOLDING";
        this.holdTimer += delta;

        if (this.holdTimer >= stall.holdRequiredSec && !this.isCompleted) {
          this.isCompleted = true;
          this.state = "COMPLETED";
          feedbackEvents.push({
            id: `park-success-${Date.now()}`,
            type: "PARKING_SUCCESS",
            title: "Parking Completed!",
            message: "Successfully parked and held position! +30 Pts",
            reward: 30,
          });
        }
      } else {
        // Reset timer if car moves or misaligns
        if (this.state === "HOLDING") {
          this.holdTimer = 0;
          this.state = "ENTERING";
        }
      }
    } else {
      if (this.state === "HOLDING" || this.state === "ENTERING") {
        this.state = "LEFT_EARLY";
        this.holdTimer = 0;
        feedbackEvents.push({
          id: `park-left-${Date.now()}`,
          type: "PARKING_LEFT",
          title: "Parking Incomplete",
          message: "Left parking space before holding complete position.",
          penalty: 0,
        });
      }
    }

    return {
      state: this.state,
      holdTimer: this.holdTimer,
      holdProgress: Math.min(100, Math.round((this.holdTimer / stall.holdRequiredSec) * 100)),
      insideStall,
      isCompleted: this.isCompleted,
      feedbackEvents,
    };
  }
}

export const parkingLogic = new ParkingLogic();
