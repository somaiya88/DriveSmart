// src/simulator/environment/VehicleHeadlights.jsx
//
// Simple forward-facing headlights for the player vehicle, used in
// "night" mode. The project currently has no headlights anywhere, so
// these are created from scratch as two standalone spotlights that are
// synced to the car's world transform every frame — the same
// read-only technique FollowCamera.jsx already uses to follow the car
// (car.matrixWorld -> applyMatrix4), so Car.jsx itself never needs to
// be touched or know this exists.
//
// Renders nothing outside of "night" mode.

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useEnvironmentState } from "./environmentController";

// Local-space offsets (relative to the car group's origin/rotation).
const OFFSET_LEFT = new THREE.Vector3(-0.6, 0.7, 2.0);
const OFFSET_RIGHT = new THREE.Vector3(0.6, 0.7, 2.0);
const AIM_TARGET = new THREE.Vector3(0, 0.3, 40);

export default function VehicleHeadlights({ carRef }) {
  const { type } = useEnvironmentState();
  // "night-rain" (Level 3 / Session 3's final phase) keeps headlights on
  // alongside rain, same as plain "night".
  const isNight = type === "night" || type === "night-rain";

  const leftRef = useRef();
  const rightRef = useRef();
  const leftTargetRef = useRef();
  const rightTargetRef = useRef();
  const tmp = useRef(new THREE.Vector3()).current;

  useFrame(() => {
    if (!isNight) return;
    if (!carRef?.current) return;

    carRef.current.updateMatrixWorld(true);

    if (leftRef.current) {
      tmp.copy(OFFSET_LEFT).applyMatrix4(carRef.current.matrixWorld);
      leftRef.current.position.copy(tmp);
    }
    if (rightRef.current) {
      tmp.copy(OFFSET_RIGHT).applyMatrix4(carRef.current.matrixWorld);
      rightRef.current.position.copy(tmp);
    }
    if (leftTargetRef.current && leftRef.current) {
      tmp.copy(AIM_TARGET).applyMatrix4(carRef.current.matrixWorld);
      leftTargetRef.current.position.copy(tmp);
      leftRef.current.target = leftTargetRef.current;
      leftRef.current.target.updateMatrixWorld();
    }
    if (rightTargetRef.current && rightRef.current) {
      tmp.copy(AIM_TARGET).applyMatrix4(carRef.current.matrixWorld);
      rightTargetRef.current.position.copy(tmp);
      rightRef.current.target = rightTargetRef.current;
      rightRef.current.target.updateMatrixWorld();
    }
  });

  if (!isNight) return null;

  return (
    <>
      <spotLight
        ref={leftRef}
        color="#fff6d8"
        intensity={18}
        distance={45}
        angle={0.45}
        penumbra={0.5}
        decay={2}
      />
      <object3D ref={leftTargetRef} />

      <spotLight
        ref={rightRef}
        color="#fff6d8"
        intensity={18}
        distance={45}
        angle={0.45}
        penumbra={0.5}
        decay={2}
      />
      <object3D ref={rightTargetRef} />
    </>
  );
}
