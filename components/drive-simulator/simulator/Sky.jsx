import { Sky, Stars } from "@react-three/drei";
import { useEnvironmentState } from "./environment/environmentController";

export default function SkyBox() {
  const { type, config } = useEnvironmentState();

  // Night mode swaps the daytime sky dome for a dark background + stars.
  // "night-rain" (Level 3 / Session 3's final phase) keeps that same
  // night sky while rain is also active. Every other mode (including
  // "clear") keeps the original sky exactly as it was before the
  // weather system existed.
  if (type === "night" || type === "night-rain") {
    const skyColor = config.night?.skyColor ?? "#050912";
    return (
      <>
        <color attach="background" args={[skyColor]} />
        <Stars radius={300} depth={60} count={2500} factor={4} saturation={0} fade speed={0.5} />
      </>
    );
  }

  return (
    <Sky
      distance={450000}
      sunPosition={[100, 40, 100]}
      inclination={0}
      azimuth={0.25}
      turbidity={8}
      rayleigh={2}
      mieCoefficient={0.005}
      mieDirectionalG={0.8}
    />
  );
}
