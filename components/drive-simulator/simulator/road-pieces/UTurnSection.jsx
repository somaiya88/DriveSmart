import React from "react";

/**
 * UTurnSection component: Median cutout and 180-degree turnaround bay.
 */
export default function UTurnSection({
  position = [0, 0, 0],
  rotationY = 0,
  length = 30,
  width = 18,
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Asphalt Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Median Island Divider */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.2, 0.2, length * 0.6]} />
        <meshStandardMaterial color="#777" roughness={0.7} />
      </mesh>

      {/* U-Turn Arrow Line marking (curved white arc) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.02, 0]}>
        <ringGeometry args={[1.5, 2.2, 32, 1, 0, Math.PI]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>

      {/* Outer yellow border lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-width / 2 + 0.15, 0.015, 0]}>
        <planeGeometry args={[0.2, length]} />
        <meshStandardMaterial color="#FFD700" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2 - 0.15, 0.015, 0]}>
        <planeGeometry args={[0.2, length]} />
        <meshStandardMaterial color="#FFD700" roughness={0.6} />
      </mesh>
    </group>
  );
}
