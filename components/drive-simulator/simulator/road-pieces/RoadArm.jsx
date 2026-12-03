import React, { useMemo } from "react";
import {
  sharedAsphaltMaterial,
  sharedYellowLineMaterial,
  sharedWhiteLineMaterial,
  sharedDashedLineGeo,
} from "../utils";

function RoadArm({
  position = [0, 0, 0],
  rotationY = 0,
  length = 100,
  width = 14,
}) {
  const laneLines = useMemo(() => {
    const lines = [];
    for (let i = 6; i < length - 6; i += 12) {
      lines.push(
        <mesh
          key={i}
          geometry={sharedDashedLineGeo}
          material={sharedWhiteLineMaterial}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.05, i]}
        />
      );
    }
    return lines;
  }, [length]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Road surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, length / 2]}
        material={sharedAsphaltMaterial}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
      </mesh>

      {/* Left edge line */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-width / 2 + 0.1, 0.015, length / 2]}
        material={sharedYellowLineMaterial}
      >
        <planeGeometry args={[0.2, length]} />
      </mesh>

      {/* Right edge line */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[width / 2 - 0.1, 0.015, length / 2]}
        material={sharedYellowLineMaterial}
      >
        <planeGeometry args={[0.2, length]} />
      </mesh>

      {/* Center dashed lane markings */}
      {laneLines}
    </group>
  );
}

export default React.memo(RoadArm);