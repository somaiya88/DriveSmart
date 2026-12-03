import { useThree, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export default function FollowCamera({ carRef }) {
  const { camera } = useThree();

  const cockpitPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useFrame(() => {
    if (!carRef.current) return;

    // Force the car's world matrix to update NOW, using this frame's position
    carRef.current.updateMatrixWorld(true);

    // Driver eye position (local offset inside car) — same numbers the old
    // working build measured for this exact model (steering wheel hub/rim,
    // dash height, windshield-frame top), since it's the same car.glb file.
    cockpitPosition.current.set(0.18, 0.85, 0.20);
    cockpitPosition.current.applyMatrix4(carRef.current.matrixWorld);

    camera.position.copy(cockpitPosition.current);

    // Look straight through windshield
    lookTarget.current.set(0.18, 0.85, 50);
    lookTarget.current.applyMatrix4(carRef.current.matrixWorld);
    camera.lookAt(lookTarget.current);
  });

  return null;
}