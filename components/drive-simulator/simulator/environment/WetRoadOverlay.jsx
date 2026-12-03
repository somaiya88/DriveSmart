// src/simulator/environment/WetRoadOverlay.jsx
//
// Simple "wet road" look for rain mode: a single large, mostly
// transparent, low-roughness/slightly-metallic dark plane laid just
// above the road surface (and ground) so pavement reads as darker and
// glossier without needing to touch every road-piece material
// individually. Renders nothing outside of "rain" mode.

import { useEnvironmentState } from "./environmentController";

// Sized generously to cover the full road/district grid (roughly
// x: -700..700, z: -550..500) with margin, plus the surrounding ground.
const WIDTH = 6000;
const DEPTH = 6000;

export default function WetRoadOverlay() {
  const { type, config } = useEnvironmentState();

  // "night-rain" (Level 3 / Session 3's final phase) keeps the wet-road
  // look active alongside night lighting.
  if (type !== "rain" && type !== "night-rain") return null;

  const wetness = config.rain?.wetness ?? 0.85;

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.016, 0]}
      receiveShadow={false}
    >
      <planeGeometry args={[WIDTH, DEPTH]} />
      <meshStandardMaterial
        color="#0c1116"
        transparent
        opacity={0.16 * wetness}
        roughness={0.15}
        metalness={0.35}
        depthWrite={false}
      />
    </mesh>
  );
}
