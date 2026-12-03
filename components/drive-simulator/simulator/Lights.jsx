import React from "react";
import { useEnvironmentState } from "./environment/environmentController";

export default function Lights() {
  const { type, config } = useEnvironmentState();
  // "night-rain" (Level 3 / Session 3's final phase) keeps night
  // lighting active alongside rain.
  const isNight = type === "night" || type === "night-rain";

  // Every value below falls back to the original, pre-weather-system
  // numbers when not in a night mode, so fog/rain/clear look exactly
  // as they did before this system existed.
  const ambientIntensity = isNight ? config.night?.ambientIntensity ?? 0.08 : 0.35;
  const sunIntensity = isNight ? config.night?.sunIntensity ?? 0.12 : 1.2;
  const fillIntensity = isNight ? config.night?.fillIntensity ?? 0.05 : 0.3;
  const hemiIntensity = isNight ? config.night?.hemiIntensity ?? 0.08 : 0.35;
  const hemiSky = isNight ? "#0a1020" : "#87CEEB";
  const hemiGround = isNight ? "#03060a" : "#3b7d3b";

  return (
    <>
      {/* Ambient light - subtle fill only */}
      <ambientLight intensity={ambientIntensity} />

      {/* Main directional sun light with optimized shadow bounds */}
      <directionalLight
        position={[40, 60, 20]}
        intensity={sunIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={150}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0005}
      />

      {/* Soft fill light */}
      <directionalLight
        position={[-30, 20, -20]}
        intensity={fillIntensity}
      />

      {/* Soft ground reflection */}
      <hemisphereLight
        skyColor={hemiSky}
        groundColor={hemiGround}
        intensity={hemiIntensity}
      />
    </>
  );
}
