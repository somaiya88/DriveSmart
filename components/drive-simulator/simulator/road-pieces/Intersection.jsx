// src/simulator/road-pieces/Intersection.jsx
import React from "react";

export default function Intersection({ position = [0, 0, 0], size = 14 }) {
  return (
    <group position={position}>
      {/* Hub surface — same width as your road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Stop line - south entry (facing north into hub) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-size / 4, 0.02, size / 2 - 0.5]}>
        <planeGeometry args={[size / 2, 0.4]} />
        <meshStandardMaterial color="white" />
      </mesh>
    </group>
  );
}