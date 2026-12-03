import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState, Suspense } from "react";

import Ground from "./Ground";
import Road from "./Road";

import Car from "./Car";
import Obstacles from "./Obstacles";
import Lights from "./Lights";
import SkyBox from "./Sky";
import FollowCamera from "./FollowCamera";
import SessionMarkers from "./SessionMarkers";
import DrivingHUD from "./DrivingHUD";
import Weather from "./environment/Weather";

import { sessionManager } from "./gameplay/sessionManager";
import { carController } from "./gameplay/carController";

function GameStateTracker({ onTick }) {
  const timer = useRef(0);
  useFrame((_, delta) => {
    timer.current += delta;
    if (timer.current >= 0.05) {
      // 20 fps UI update
      timer.current = 0;
      onTick({
        session: sessionManager.getState(),
        car: carController.getState(),
      });
    }
  });
  return null;
}

export default function Game({ height = "650px", levelId = 1, sessionNumber = 1, isTestMode = false, onFinish, active = true }) {
  const carRef = useRef();
  // In test mode override levelId to the "test" string so all sub-components
  // (Car, SessionMarkers) use the test-mode configs.
  const effectiveLevelId = isTestMode ? "test" : levelId;

  const [hudData, setHudData] = useState({
    session: sessionManager.getState(),
    car: carController.getState(),
  });

  return (
    <div className="relative w-full h-full min-h-[500px]">
      {/* HUD Overlay */}
      <DrivingHUD
        sessionState={hudData.session}
        carState={hudData.car}
        onFinishSession={() => {
          if (onFinish) onFinish();
        }}
      />

      {/* 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        // When the simulator is kept mounted in the background between
        // sessions (see practice-simulator.tsx) there's no need to keep
        // rendering frames for a hidden canvas — "never" fully pauses the
        // render loop until `active` flips back to true, so it costs
        // nothing while the person is on the level/session picker or
        // reviewing their score.
        frameloop={active ? "always" : "never"}
        gl={{
          powerPreference: "high-performance",
          logarithmicDepthBuffer: true,
          antialias: true,
        }}
        camera={{
          position: [0, 2, -6],
          fov: 55,
          near: 0.1,
          far: 3500,
        }}
        style={{
          width: "100%",
          height: height || "650px",
          minHeight: "500px",
        }}
      >
        <Suspense fallback={null}>
          <GameStateTracker onTick={setHudData} />

          {/* Sky */}
          <SkyBox />

          {/* Lights */}
          <Lights />

          {/* Ground */}
          <Ground />

          {/* Road Network */}
          <Road />

          {/* Trees, Barriers, Streetlights, Signs & Cones */}
          <Obstacles />

          {/* 3D Start/Finish Arch & Parking Guidance Markers */}
          <SessionMarkers levelId={effectiveLevelId} sessionNumber={sessionNumber} sessionState={hudData.session} />

          {/* Player Car */}
          <Car carRef={carRef} levelId={effectiveLevelId} sessionNumber={sessionNumber} />

          {/* Camera follows the player car */}
          <FollowCamera carRef={carRef} />

          {/* Weather / environment system — inert until a session calls
              setEnvironment("fog" | "rain" | "night"); does nothing in
              the default "clear" state. */}
          <Weather carRef={carRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}