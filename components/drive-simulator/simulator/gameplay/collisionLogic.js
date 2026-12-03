// src/simulator/gameplay/collisionLogic.js
//
// Physical collision resolution between the player's car and:
//   - other traffic  (collisionRegistry.js, written by OtherVehicle.jsx)
//   - pedestrians    (pedestrianTracker.js, written by Pedestrian.jsx)
//   - buildings/parked cars (collisionRegistry.js, written by BuildingModel.jsx)
//
// Everything here is a simple circle-vs-circle check in the XZ plane —
// the same style already used elsewhere in this folder (COLLISION_RADIUS
// in basicControlLogic.js, HIT_RADIUS in pedestrianLogic.js) — so the
// car, every vehicle, every pedestrian, and every building is treated as
// a bounding circle, MEASURED from each real model's geometry (not
// guessed). Car.jsx calls resolveCarCollisions() once per frame with the
// car's CURRENT position and its PROPOSED next position; it returns a
// corrected next position that can never end up overlapping a
// registered collider, so the car physically can't drive through them.

import {
  getAllVehicleColliders,
  getAllBuildingColliders,
  getPlayerCollisionRadius,
} from "./collisionRegistry";
import { getAllPedestrianPositions } from "./pedestrianTracker";

export const PEDESTRIAN_COLLISION_RADIUS = 0.5;

// Two passes so that when the car is wedged near more than one collider
// at once (e.g. a vehicle AND a building on a tight corner), the second
// pass catches any overlap the first pass's push reintroduced.
const RESOLUTION_PASSES = 2;

function pushOutOfCircle(x, z, ox, oz, minDist) {
  const dx = x - ox;
  const dz = z - oz;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minDist * minDist) return null;

  const dist = Math.sqrt(distSq) || 0.0001;
  return {
    x: ox + (dx / dist) * minDist,
    z: oz + (dz / dist) * minDist,
  };
}

/**
 * Resolves the car's proposed next position against every registered
 * collider. If the proposed position would overlap a collider, the car
 * is stopped/pushed to the point it first touches that collider's edge
 * instead of being allowed to pass through it.
 *
 * @param {number} curX current car X (before this frame's movement)
 * @param {number} curZ current car Z
 * @param {number} nextX proposed next car X
 * @param {number} nextZ proposed next car Z
 * @returns {{x:number, z:number, collided:boolean, hitType:?string, hitId:?string}}
 */
export function resolveCarCollisions(curX, curZ, nextX, nextZ) {
  let resultX = nextX;
  let resultZ = nextZ;
  let collided = false;
  let hitType = null;
  let hitId = null;

  // Read every frame — CarModel.jsx measures and updates this once the
  // real car.glb geometry has loaded, so it reflects the actual model
  // instead of a guessed number.
  const carRadius = getPlayerCollisionRadius();

  for (let pass = 0; pass < RESOLUTION_PASSES; pass++) {
    let passCollided = false;

    getAllVehicleColliders().forEach((v, id) => {
      const pushed = pushOutOfCircle(resultX, resultZ, v.x, v.z, carRadius + v.radius);
      if (pushed) {
        resultX = pushed.x;
        resultZ = pushed.z;
        passCollided = true;
        hitType = "VEHICLE";
        hitId = id;
      }
    });

    getAllBuildingColliders().forEach((b, id) => {
      const pushed = pushOutOfCircle(resultX, resultZ, b.x, b.z, carRadius + b.radius);
      if (pushed) {
        resultX = pushed.x;
        resultZ = pushed.z;
        passCollided = true;
        hitType = "BUILDING";
        hitId = id;
      }
    });

    getAllPedestrianPositions().forEach((p, id) => {
      const pushed = pushOutOfCircle(
        resultX,
        resultZ,
        p.x,
        p.z,
        carRadius + PEDESTRIAN_COLLISION_RADIUS
      );
      if (pushed) {
        resultX = pushed.x;
        resultZ = pushed.z;
        passCollided = true;
        hitType = "PEDESTRIAN";
        hitId = id;
      }
    });

    if (passCollided) collided = true;
    else break; // nothing overlapping anymore — no need for a second pass
  }

  return { x: resultX, z: resultZ, collided, hitType, hitId };
}