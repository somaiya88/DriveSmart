// src/simulator/gameplay/collisionRegistry.js
//
// Global registries of live/static collider positions used for physical
// collision detection between the player's car and:
//   - other moving traffic  (OtherVehicle.jsx registers every frame)
//   - buildings/parked cars (BuildingModel.jsx registers once, on mount)
//
// Pedestrians already have their own registry (pedestrianTracker.js,
// used for the existing "hit pedestrian" scoring) — collisionLogic.js
// reads from that one directly rather than duplicating it here.
//
// Kept as simple Maps (id -> {x, z, radius}) so any number of vehicles
// or buildings can register/unregister without touching this file.

const vehiclePositions = new Map();
const buildingColliders = new Map();

// The player's own collision radius, measured from the real car.glb
// geometry by CarModel.jsx on load (see computeFootprintRadius in
// utils.js). Starts at a rough fallback in case collisionLogic.js runs
// a frame before CarModel has measured — corrected within the first frame.
let playerCollisionRadius = 1.8;

export function setPlayerCollisionRadius(radius) {
  playerCollisionRadius = radius;
}

export function getPlayerCollisionRadius() {
  return playerCollisionRadius;
}

export function registerVehicleCollider(id, x, z, radius) {
  vehiclePositions.set(id, { x, z, radius });
}

export function unregisterVehicleCollider(id) {
  vehiclePositions.delete(id);
}

export function getAllVehicleColliders() {
  return vehiclePositions;
}

export function registerBuildingCollider(id, x, z, radius) {
  buildingColliders.set(id, { x, z, radius });
}

export function unregisterBuildingCollider(id) {
  buildingColliders.delete(id);
}

export function getAllBuildingColliders() {
  return buildingColliders;
}