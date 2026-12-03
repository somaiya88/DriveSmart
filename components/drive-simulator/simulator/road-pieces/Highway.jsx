import React, { useMemo } from "react";
import {
  sharedHighwayAsphaltMaterial,
  sharedWhiteLineMaterial,
  sharedYellowLineMaterial,
} from "../utils";

function Highway({
  position = [0, 0, 0],
  rotationY = 0,
  length = 200,
  width = 22,
}) {
  const dashes = useMemo(() => {
    const dashCount = Math.floor(length / 18);
    const list = [];
    for (let i = 0; i < dashCount; i++) {
      list.push(
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.05, 9 + i * 18]}
          material={sharedWhiteLineMaterial}
        >
          <planeGeometry args={[0.4, 7]} />
        </mesh>
      );
    }
    return list;
  }, [length]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, length / 2]}
        material={sharedHighwayAsphaltMaterial}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
      </mesh>

      {/* Shoulder lines */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-width / 2 + 0.15, 0.016, length / 2]}
        material={sharedWhiteLineMaterial}
      >
        <planeGeometry args={[0.25, length]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[width / 2 - 0.15, 0.016, length / 2]}
        material={sharedWhiteLineMaterial}
      >
        <planeGeometry args={[0.25, length]} />
      </mesh>

      {/* Double yellow center divider */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-0.25, 0.017, length / 2]}
        material={sharedYellowLineMaterial}
      >
        <planeGeometry args={[0.18, length]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.25, 0.017, length / 2]}
        material={sharedYellowLineMaterial}
      >
        <planeGeometry args={[0.18, length]} />
      </mesh>

      {dashes}
    </group>
  );
}

export default React.memo(Highway);
