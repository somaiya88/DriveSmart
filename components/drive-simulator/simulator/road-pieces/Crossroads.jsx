import React from "react";

export default function Crossroads({ position = [0, 0, 0], size = 14 }) {
  const half = size / 2;

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Stop lines on each approach */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-half / 2, 0.02, half - 0.4]}>
        <planeGeometry args={[half, 0.35]} />
        <meshStandardMaterial color="white" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[half / 2, 0.02, -half + 0.4]}>
        <planeGeometry args={[half, 0.35]} />
        <meshStandardMaterial color="white" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[half - 0.4, 0.02, half / 2]}>
        <planeGeometry args={[0.35, half]} />
        <meshStandardMaterial color="white" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-half + 0.4, 0.02, -half / 2]}>
        <planeGeometry args={[0.35, half]} />
        <meshStandardMaterial color="white" />
      </mesh>
    </group>
  );
}
