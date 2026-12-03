import React, { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import VehicleModel from "./VehicleModel";
import { computeFootprintRadius } from "./utils";
import { registerVehicleCollider, unregisterVehicleCollider } from "./gameplay/collisionRegistry";

let autoIdCounter = 0;

export default function OtherVehicle({
  id,                   // unique id used to report this vehicle's live collider
  // to the physical collision system (see gameplay/collisionLogic.js).
  // Auto-generated if not passed, so this stays optional everywhere.
  axis = "z",          // "z" for straight roads/north arm, "x" for east/west arms
  fixedCoord = 3.5,    // lane offset on the axis NOT being driven
  start = 0,
  loopStart = -240,
  loopEnd = 240,
  speed = 6,
  rotationY = 0,
  modelPath = "/models/vehicles.glb",
  scale = 1,
  collisionRadius,      // optional manual override, if you ever need to tune one instance
}) {
  const ref = useRef();
  const pos = useRef(start);
  const vehicleId = useRef(id || `veh-auto-${++autoIdCounter}`).current;

  // Measure the REAL footprint of this vehicle's model (drei caches
  // useGLTF by URL, so this doesn't trigger an extra network load —
  // VehicleModel below loads the exact same cached asset) instead of
  // guessing a radius from the file name. Falls back to a rough guess
  // only in the unlikely case the model hasn't resolved yet.
  const { scene } = useGLTF(modelPath);
  const measuredRadius = useMemo(
    () => (scene ? computeFootprintRadius(scene, scale) : null),
    [scene, scale]
  );
  const radius = collisionRadius ?? measuredRadius ?? (modelPath.includes("truck") ? 3.2 : 2.2);

  // Stop reporting this vehicle's collider once it unmounts.
  useEffect(() => {
    return () => unregisterVehicleCollider(vehicleId);
  }, [vehicleId]);

  useFrame((state, delta) => {
    if (!ref.current) return;

    pos.current += speed * delta;

    if (speed > 0 && pos.current > loopEnd) pos.current = loopStart;
    if (speed < 0 && pos.current < loopEnd) pos.current = loopStart;

    const currentX = axis === "z" ? fixedCoord : pos.current;
    const currentZ = axis === "z" ? pos.current : fixedCoord;

    // Report this vehicle's live world position/radius so the player
    // car physically can't drive through it.
    registerVehicleCollider(vehicleId, currentX, currentZ, radius);

    // Distance-based culling check against camera
    const camPos = state.camera.position;
    const dx = currentX - camPos.x;
    const dz = currentZ - camPos.z;
    const distSq = dx * dx + dz * dz;

    // Hide vehicle if further than 450 units away from player camera
    if (distSq > 450 * 450) {
      if (ref.current.visible) ref.current.visible = false;
      return;
    } else {
      if (!ref.current.visible) ref.current.visible = true;
    }

    ref.current.position.set(currentX, 0, currentZ);
  });

  return (
    <group ref={ref} rotation={[0, rotationY, 0]}>
      <VehicleModel modelPath={modelPath} scale={scale} />
    </group>
  );
}