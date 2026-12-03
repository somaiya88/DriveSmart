import React from "react";

/**
 * T-junction — through road runs east-west, stem connects from south.
 * `facing`: which direction the stem points ('n' | 's' | 'e' | 'w')
 */
export default function TJunction({ position = [0, 0, 0], size = 14, stem = "n" }) {
  const half = size / 2;

  const stemRotation = {
    n: 0,
    s: Math.PI,
    e: Math.PI / 2,
    w: -Math.PI / 2,
  }[stem];

  const stemOffset = {
    n: [0, 0, half / 2],
    s: [0, 0, -half / 2],
    e: [half / 2, 0, 0],
    w: [-half / 2, 0, 0],
  }[stem];

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Stop line on stem approach */}
      <group rotation={[0, stemRotation, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[stemOffset[0], 0.02, stemOffset[2] - half / 2 + 0.4]}>
          <planeGeometry args={[half, 0.35]} />
          <meshStandardMaterial color="white" />
        </mesh>
      </group>
    </group>
  );
}
