import { useGLTF } from "@react-three/drei";
import { useMemo, useEffect, useRef } from "react";
import * as THREE from "three";
import { registerBuildingCollider, unregisterBuildingCollider } from "./gameplay/collisionRegistry";

let autoIdCounter = 0;

export default function BuildingModel({
  modelPath = "/models/house.glb",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 2,
  collidable = true, // set false for any instance that should stay purely visual
}) {
  const { scene } = useGLTF(modelPath);
  const buildingId = useRef(`bld-auto-${++autoIdCounter}`).current;

  const model = useMemo(() => {
    if (!scene) return null;
    const clone = scene.clone(true);

    // Get model bounds
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);

    // Center only in X and Z
    clone.position.x = -center.x;
    clone.position.z = -center.z;

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // Bounding-circle radius for collision — half the diagonal of the
    // model's own (unscaled) footprint, scaled up to world size. Using
    // the real geometry here (rather than a guessed constant) means a
    // small parked car and a tall building each get an accurate,
    // proportionate collision size automatically.
    const size = new THREE.Vector3();
    box.getSize(size);
    const footprintRadius = 0.5 * Math.hypot(size.x, size.z) * scale;

    return { object: clone, footprintRadius };
  }, [scene, scale]);

  // Buildings/parked vehicles are static, so register the collider once
  // (not every frame like moving traffic) and clean it up on unmount.
  useEffect(() => {
    if (!model || !collidable) return;
    const [x, , z] = position;
    registerBuildingCollider(buildingId, x, z, model.footprintRadius);
    return () => unregisterBuildingCollider(buildingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, collidable, position[0], position[2]]);

  if (!model) return null;

  return (
    <group
      position={position}
      rotation={rotation}
      scale={[scale, scale, scale]}
    >
      <primitive object={model.object} />
    </group>
  );
}

useGLTF.preload("/models/house.glb");
useGLTF.preload("/models/vehicles.glb");
useGLTF.preload("/models/truck.glb");