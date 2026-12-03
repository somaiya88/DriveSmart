import React from "react";

/**
 * MergeLane component: Tapered acceleration / merge lane.
 * Connects highway on-ramps or lane merges.
 */
export default function MergeLane({
  position = [0, 0, 0],
  rotationY = 0,
  length = 60,
  startWidth = 20,
  endWidth = 14,
}) {
  const halfLen = length / 2;

  // Diagonal hash mark lines along the taper
  const hashMarks = [];
  const markCount = 6;
  for (let i = 0; i < markCount; i++) {
    const t = (i + 1) / (markCount + 1);
    const z = -halfLen + t * length;
    const currentW = startWidth + (endWidth - startWidth) * t;
    const offsetRight = currentW / 2 - 1.5;
    hashMarks.push(
      <mesh
        key={i}
        rotation={[-Math.PI / 2, 0, Math.PI / 4]}
        position={[offsetRight, 0.02, z]}
      >
        <planeGeometry args={[0.3, 2.5]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main asphalt taper surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[endWidth, length]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Taper shoulder strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(startWidth - endWidth) / 4, 0.009, 0]} receiveShadow>
        <planeGeometry args={[(startWidth - endWidth) / 2, length]} />
        <meshStandardMaterial color="#353535" roughness={0.9} />
      </mesh>

      {/* Solid white outer shoulder line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-endWidth / 2 + 0.15, 0.015, 0]}>
        <planeGeometry args={[0.25, length]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>

      {/* Dashed merge dividing line */}
      {hashMarks}
    </group>
  );
}
