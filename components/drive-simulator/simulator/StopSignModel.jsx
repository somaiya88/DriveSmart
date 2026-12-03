import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

export default function StopSignModel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 0.38,
}) {
  const { scene } = useGLTF("/models/stop_sign.glb");

  const model = useMemo(() => {
    if (!scene) return null;
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  if (!model) return null;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={model} />
    </group>
  );
}

useGLTF.preload("/models/stop_sign.glb");
