import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

export default function VehicleModel({
  modelPath = "/models/vehicles.glb",
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  ...rest
}) {
  const { scene } = useGLTF(modelPath);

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
    <primitive
      object={model}
      scale={scale}
      position={position}
      rotation={rotation}
      {...rest}
    />
  );
}

useGLTF.preload("/models/vehicles.glb");
useGLTF.preload("/models/truck.glb");