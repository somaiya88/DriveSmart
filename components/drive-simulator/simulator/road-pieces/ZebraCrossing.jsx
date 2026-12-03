// src/simulator/road-pieces/ZebraCrossing.jsx
import React from "react";

// rotationY: 0 (default) orients the crossing for a road that runs
// along Z (a north-south avenue — pedestrians step across along X).
// Pass Math.PI / 2 to orient it for a road that runs along X (an
// east-west boulevard — pedestrians step across along Z instead).
export default function ZebraCrossing({ position = [0, 0, 0], rotationY = 0 }) {
  const stripes = [];
  const stripeCount = 10;
  const stripeWidth = 1;
  const gap = 0.6;
  const roadWidth = 13; // slightly less than your 14-wide road

  for (let i = 0; i < stripeCount; i++) {
    const x = -roadWidth / 2 + i * (stripeWidth + gap);
    stripes.push(
      <mesh
        key={i}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[x, 0.02, 0]}
      >
        <planeGeometry args={[stripeWidth, 7]} />
        <meshStandardMaterial color="white" roughness={0.6} metalness={0} />
      </mesh>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {stripes}
    </group>
  );
}