import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// cockpit.glb was modeled in millimeters, so it needs to be scaled down
// by 0.001 to match the rest of the scene, which is all ~1 unit = 1 meter
// (car.glb, roads, buildings, etc).
const COCKPIT_SCALE = 0.001;

export default function CockpitModel({
  // Same model file as the old working build's car.glb (verified identical
  // by checksum), so these are that build's own measured numbers, not a
  // guess: wheels-on-ground offset (+0.455 on Y) and no extra rotation.
  position = [0, 0.455, 0],
  rotation = [0, 0, 0],
  scale = COCKPIT_SCALE,
}) {
  const { scene } = useGLTF("/models/cockpit.glb");

  const model = useMemo(() => {
    if (!scene) return null;
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false;
        child.receiveShadow = true;
        // Interior models are sometimes authored to be seen from OUTSIDE
        // the cabin (through the windows), so faces can be single-sided
        // and vanish once the camera sits inside the cabin, like our
        // first-person view does. Force both sides to render so nothing
        // disappears from the driver's seat.
        if (child.material) {
          child.material.side = THREE.DoubleSide;
        }
      }
    });

    return clone;
  }, [scene]);

  if (!model) return null;

  return (
    <primitive
      object={model}
      position={position}
      rotation={rotation}
      scale={[scale, scale, scale]}
    />
  );
}

useGLTF.preload("/models/cockpit.glb");