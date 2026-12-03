import React, { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { controls } from "./Controls";
import { computeFootprintRadius } from "./utils";
import { setPlayerCollisionRadius } from "./gameplay/collisionRegistry";

const CAR_MODEL_SCALE = 0.001;

export default function CarModel({ visible = true }) {
  const { scene } = useGLTF("/models/car.glb");

  // Measure the REAL car model's footprint once it loads, and report it
  // to the collision system — instead of guessing a radius, this makes
  // sure the collision circle always matches how big the car actually
  // is on screen (see gameplay/collisionLogic.js).
  const measuredRadius = useMemo(
    () => (scene ? computeFootprintRadius(scene, CAR_MODEL_SCALE) : null),
    [scene]
  );

  useEffect(() => {
    if (measuredRadius) setPlayerCollisionRadius(measuredRadius);
  }, [measuredRadius]);

  useFrame(() => {
    const wheel = scene.getObjectByName("weel");
    if (wheel) {
      wheel.rotation.x = -controls.steering * 1.2;
    }
  });

  return (
    <primitive
      object={scene}
      scale={CAR_MODEL_SCALE}
      position={[0, 0, 0]}
      rotation={[0, Math.PI / 2, 0]}
      visible={visible}
    />
  );
}

useGLTF.preload("/models/car.glb");