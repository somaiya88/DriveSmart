// src/simulator/environment/FogEffect.jsx
//
// Scene fog. Mount once inside the <Canvas>; it stays inert (renders
// nothing) unless the environment controller is switched to "fog".

import { useEnvironmentState } from "./environmentController";

export default function FogEffect() {
  const { type, config } = useEnvironmentState();

  if (type !== "fog") return null;

  const { color, density } = config.fog;

  // FogExp2 gives a natural, distance-based falloff — visibility drops
  // off exponentially rather than with a hard near/far cutoff, which
  // reads much better for a "foggy day" look than three's linear Fog.
  return <fogExp2 attach="fog" args={[color, density]} />;
}
