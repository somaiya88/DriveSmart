// src/simulator/gameplay/pedestrianTracker.js
//
// Lightweight global registry of live pedestrian world positions.
// Each <Pedestrian> instance (Pedestrian.jsx) writes its own current
// X/Z position here every frame via registerPedestrianPosition, and
// removes itself on unmount via unregisterPedestrian.
//
// pedestrianLogic.js reads from this registry every frame to detect
// the car hitting a pedestrian, without needing any prop-drilling
// between the 3D scene and the gameplay rule engine.

const pedestrianPositions = new Map();

export function registerPedestrianPosition(id, x, z) {
  pedestrianPositions.set(id, { x, z });
}

export function unregisterPedestrian(id) {
  pedestrianPositions.delete(id);
}

export function getAllPedestrianPositions() {
  return pedestrianPositions;
}
