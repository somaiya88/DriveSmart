import React from "react";

export default function ParkingLot({
  position = [0, 0, 0],
  rotationY = 0,
  rows = 3,
  cols = 6,
  spaceWidth = 4,
  spaceDepth = 7,
}) {
  const lotWidth = cols * spaceWidth;
  const lotDepth = rows * spaceDepth + 4;
  const lines = [];

  for (let c = 0; c <= cols; c++) {
    const x = -lotWidth / 2 + c * spaceWidth;
    lines.push(
      <mesh key={`v-${c}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, 0]}>
        <planeGeometry args={[0.12, lotDepth - 2]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
    );
  }

  for (let r = 0; r <= rows; r++) {
    const z = -lotDepth / 2 + 2 + r * spaceDepth;
    lines.push(
      <mesh key={`h-${r}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, z]}>
        <planeGeometry args={[lotWidth, 0.12]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[lotWidth + 4, lotDepth + 2]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.95} metalness={0} />
      </mesh>

      {/* Drive aisle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, -lotDepth / 2 + 1]}>
        <planeGeometry args={[lotWidth + 4, 2.5]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} />
      </mesh>

      {lines}

      {/* Handicap symbol area (first space) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-lotWidth / 2 + spaceWidth / 2, 0.03, lotDepth / 2 - spaceDepth / 2 - 1]}>
        <planeGeometry args={[spaceWidth - 0.4, spaceDepth - 0.4]} />
        <meshStandardMaterial color="#1a4480" roughness={0.7} />
      </mesh>
    </group>
  );
}
