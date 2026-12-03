// src/simulator/gameplay/carController.js
import { isOnRoad } from "../utils";

export class CarController {
  constructor() {
    this.speedKmh = 0; // Speed in km/h
    this.speedMs = 0; // Speed in m/s
    this.isReverse = false;
    this.isOffRoad = false;
    this.offRoadDuration = 0;
    this.position = [0, 0, 0];
    this.headingAngle = 0; // rotation Y in radians
    this.steeringInput = 0; // -1..1, optional — only populated when callers pass it
  }

  update(carMesh, speedVal, delta, steeringInput = 0) {
    if (!carMesh) return;

    this.position = [carMesh.position.x, carMesh.position.y, carMesh.position.z];
    this.headingAngle = carMesh.rotation.y;
    this.steeringInput = steeringInput;

    // Convert speed units (assuming speedVal in 3D units/sec)
    this.speedMs = Math.abs(speedVal);
    this.speedKmh = Math.round(this.speedMs * 3.6 * 1.8); // Realistic driving scale
    this.isReverse = speedVal < -0.1;

    // Check road boundary
    const onAsphalt = isOnRoad(this.position[0], this.position[2], 2.5);
    this.isOffRoad = !onAsphalt;

    if (this.isOffRoad) {
      this.offRoadDuration += delta;
    } else {
      this.offRoadDuration = 0;
    }
  }

  getState() {
    return {
      speedKmh: this.speedKmh,
      speedMs: this.speedMs,
      isReverse: this.isReverse,
      isOffRoad: this.isOffRoad,
      offRoadDuration: this.offRoadDuration,
      position: this.position,
      headingAngle: this.headingAngle,
      steeringInput: this.steeringInput,
    };
  }
}

export const carController = new CarController();
