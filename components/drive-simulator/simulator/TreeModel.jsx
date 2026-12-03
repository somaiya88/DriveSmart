import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

export default function TreeModel({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  castShadow = true,
  ...rest
}) {
  const { scene } = useGLTF("/models/oak_tree.glb");

  const model = useMemo(() => {
    if (!scene) return null;
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = castShadow;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene, castShadow]);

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

useGLTF.preload("/models/oak_tree.glb");