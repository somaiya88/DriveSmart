// src/simulator/road-pieces/Roundabout.jsx
import React from "react";

export default function Roundabout({
  position = [0, 0, 0],
  outerRadius = 20,
  innerRadius = 8,
}) {
  return (
    <group position={position}>
      {/* Drivable ring surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[innerRadius, outerRadius, 64]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Center island (grass) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[innerRadius, 64]} />
        <meshStandardMaterial color="#3a5f3a" roughness={1} />
      </mesh>

      {/* Outer edge line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[outerRadius - 0.2, outerRadius, 64]} />
        <meshStandardMaterial color="yellow" roughness={0.6} />
      </mesh>

      {/* Inner edge line (around island) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[innerRadius, innerRadius + 0.2, 64]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
    </group>
  );
}