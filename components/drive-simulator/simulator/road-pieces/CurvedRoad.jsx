import React from "react";

/**
 * Arc road segment in the XZ plane.
 * Angles: 0 = +X, increase CCW (toward +Z).
 * Group position = arc center on the ground.
 */
export default function CurvedRoad({
  center = [0, 0],
  radius = 25,
  width = 14,
  startAngle = 0,
  sweepAngle = Math.PI / 2,
  segments = 20,
}) {
  const inner = Math.max(radius - width / 2, 1);
  const outer = radius + width / 2;

  return (
    <group position={[center[0], 0, center[1]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[inner, outer, segments, 1, startAngle, sweepAngle]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
      </mesh>

      {/* Outer edge line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[outer - 0.15, outer, segments, 1, startAngle, sweepAngle]} />
        <meshStandardMaterial color="yellow" roughness={0.6} />
      </mesh>

      {/* Inner edge line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[inner, inner + 0.15, segments, 1, startAngle, sweepAngle]} />
        <meshStandardMaterial color="yellow" roughness={0.6} />
      </mesh>
    </group>
  );
}
