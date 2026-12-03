// src/simulator/environment/RainEffect.jsx
//
// Lightweight rain particle effect. Renders nothing unless the
// environment controller is switched to "rain".
//
// Performance approach: a single THREE.Points cloud (one draw call) of
// a few thousand points at most, recycled in place around the camera
// each frame instead of spawning/destroying particles. This keeps rain
// visible everywhere the player drives without ever needing a huge
// world-space particle field.

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEnvironmentState } from "./environmentController";

// Horizontal spread of the rain field around the camera, and the
// vertical band drops fall through before recycling back to the top.
const AREA = 70;
const HEIGHT = 34;

export default function RainEffect() {
  const { type, config } = useEnvironmentState();
  const { camera } = useThree();

  const groupRef = useRef();
  const pointsRef = useRef();

  const count = config.rain?.dropCount ?? 1400;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * AREA;
      arr[i * 3 + 1] = Math.random() * HEIGHT;
      arr[i * 3 + 2] = (Math.random() - 0.5) * AREA;
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // "night-rain" (Level 3 / Session 3's final phase) keeps rain active
  // alongside night lighting, so it satisfies this check too.
  const isRainy = type === "rain" || type === "night-rain";

  useFrame((_, delta) => {
    if (!isRainy) return;

    // Keep the rain field centered on the camera so it's always
    // visible around the player, no matter where they are on the map.
    if (groupRef.current) {
      groupRef.current.position.x = camera.position.x;
      groupRef.current.position.z = camera.position.z;
    }

    const posAttr = pointsRef.current?.geometry?.attributes?.position;
    if (!posAttr) return;

    const speed = config.rain?.speed ?? 22;
    const arr = posAttr.array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3 + 1;
      let y = arr[idx] - speed * delta;
      if (y < 0) y = HEIGHT;
      arr[idx] = y;
    }
    posAttr.needsUpdate = true;
  });

  if (!isRainy) return null;

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#9fb8c8"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
