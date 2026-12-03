// src/simulator/environment/Weather.jsx
//
// Single mount point for the whole weather/environment system. Drop
// this once inside the <Canvas> (alongside <Lights />, <SkyBox />,
// etc.) and every effect below self-manages its own visibility based
// on environmentController's current state — nothing here activates a
// mode by itself.
//
// carRef is optional and only used to attach headlights to the player
// vehicle for "night" mode; everything else (fog, rain, wet road) is
// independent of the car.

import FogEffect from "./FogEffect";
import RainEffect from "./RainEffect";
import WetRoadOverlay from "./WetRoadOverlay";
import VehicleHeadlights from "./VehicleHeadlights";

export default function Weather({ carRef }) {
  return (
    <>
      <FogEffect />
      <RainEffect />
      <WetRoadOverlay />
      <VehicleHeadlights carRef={carRef} />
    </>
  );
}
