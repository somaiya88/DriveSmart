import React, { memo } from "react";
import TreeModel from "./TreeModel";
import StopSignModel from "./StopSignModel";
import TrafficConeModel from "./TrafficConeModel";
import {
  StreetLight,
  SpeedLimitSign,
  ParkBench,
  DirectionArrow,
  YieldSign,
  NoEntrySign,
  OneWaySign,
  RoundaboutSign,
  PedestrianCrossingSign,
  HighwayMergeSign,
  WarningSign,
} from "./ProceduralProps";
import { isOnRoad } from "./utils";

function Obstacles() {
  // Generate tree clusters for central park and road verges (ONLY on grass/sidewalk areas)
  const parkTrees = [];
  for (let x = -650; x <= -100; x += 60) {
    for (let z = -50; z <= 450; z += 60) {
      const seed = (x * 11.3 + z * 19.7) % 1;
      const px = x + seed * 15;
      const pz = z + seed * 12;

      // Ensure tree is NOT on asphalt
      if (!isOnRoad(px, pz, 4.0) && Math.abs(seed) > 0.35) {
        parkTrees.push(
          <group key={`pt-${x}-${z}`} position={[px, 0, pz]}>
            <TreeModel scale={25 + Math.abs(seed) * 18} castShadow />
          </group>
        );
      }
    }
  }

  // Generate streetlights along main avenues
  const streetLights = [];
  for (let z = -900; z <= 900; z += 120) {
    streetLights.push(
      <StreetLight key={`sl-m-w-${z}`} position={[-9.5, 0, z]} rotationY={Math.PI / 2} />,
      <StreetLight key={`sl-m-e-${z}`} position={[9.5, 0, z]} rotationY={-Math.PI / 2} />
    );
  }
  for (let x = -800; x <= 800; x += 120) {
    if (x === 0) continue;
    streetLights.push(
      <StreetLight key={`sl-c-n-${x}`} position={[x, 0, 259.5]} rotationY={0} />,
      <StreetLight key={`sl-c-s-${x}`} position={[x, 0, 240.5]} rotationY={Math.PI} />
    );
  }

  // Generate traffic cone construction zones
  const trafficCones = [];
  const conePositions = [
    // Road work zone shoulder near commercial district
    [328, 0, 180], [328, 0, 184], [328, 0, 188], [328, 0, 192], [328, 0, 196],
    // Highway exit ramp taper
    [580, 0, -280], [582, 0, -276], [584, 0, -272], [586, 0, -268],
    // Roundabout maintenance zone verge
    [-26, 0, 680], [-23, 0, 684], [-20, 0, 688],
  ];

  conePositions.forEach((pos, idx) => {
    trafficCones.push(
      <TrafficConeModel key={`tc-${idx}`} position={pos} scale={1.0} />
    );
  });

  // Generate STOP signs at realistic roadside size (scaled to 0.38)
  const stopSigns = [
    <StopSignModel key="ss-1" position={[-8.2, 0, -108]} rotation={[0, 0, 0]} scale={0.38} />,
    <StopSignModel key="ss-2" position={[8.2, 0, 242]} rotation={[0, Math.PI, 0]} scale={0.38} />,
    <StopSignModel key="ss-3" position={[341.8, 0, 242]} rotation={[0, -Math.PI / 2, 0]} scale={0.38} />,
    <StopSignModel key="ss-4" position={[-341.8, 0, -108]} rotation={[0, Math.PI / 2, 0]} scale={0.38} />,
    <StopSignModel key="ss-5" position={[691.8, 0, -108]} rotation={[0, -Math.PI / 2, 0]} scale={0.38} />,
    <StopSignModel key="ss-6" position={[-691.8, 0, 242]} rotation={[0, Math.PI / 2, 0]} scale={0.38} />,
  ];

  // Speed limit signs along highway & avenues
  const speedSigns = [
    <SpeedLimitSign key="sls-1" position={[11, 0, 100]} rotationY={-Math.PI / 2} speed="30" />,
    <SpeedLimitSign key="sls-2" position={[-11, 0, -400]} rotationY={Math.PI / 2} speed="50" />,
    <SpeedLimitSign key="sls-3" position={[615, 0, -600]} rotationY={0} speed="80" />,
    <SpeedLimitSign key="sls-4" position={[-615, 0, 600]} rotationY={Math.PI} speed="80" />,
    <SpeedLimitSign key="sls-5" position={[712, 0, -420]} rotationY={-Math.PI / 2} speed="60" />,
    <SpeedLimitSign key="sls-6" position={[1014, 0, -700]} rotationY={0} speed="100" />,
  ];

  // Dedicated 3D Traffic Signs for All 9 Level/Session Routes
  const sessionSigns = [
    // Level 1 Session 1: Signal Ahead Warning
    <WarningSign key="ws-sig" position={[8.5, 0, 180]} rotationY={Math.PI} label="SIGNAL" />,

    // Level 1 Session 2: One Way & No Entry
    <OneWaySign key="ows-1" position={[-341.5, 0, 310]} rotationY={Math.PI} />,
    <NoEntrySign key="nes-1" position={[-341.5, 0, 120]} rotationY={0} />,

    // Level 1 Session 3: Parking Yield
    <YieldSign key="ys-park" position={[420, 0, 480]} rotationY={Math.PI / 2} />,

    // Level 2 Session 1: Pedestrian Crossings
    <PedestrianCrossingSign key="pcs-1" position={[341.5, 0, -250]} rotationY={Math.PI / 2} />,
    <PedestrianCrossingSign key="pcs-2" position={[358.5, 0, -250]} rotationY={-Math.PI / 2} />,

    // Level 2 Session 3: Roundabout & Steep Hill
    <YieldSign key="ys-rb-n" position={[0, 0, 770]} rotationY={0} />,
    <RoundaboutSign key="rbs-n" position={[8.5, 0, 750]} rotationY={Math.PI} />,
    <WarningSign key="ws-hill" position={[8.5, 0, 810]} rotationY={Math.PI} label="STEEP HILL" />,

    // Level 3 Session 1: Highway Merge
    <HighwayMergeSign key="hms-1" position={[590, 0, 720]} rotationY={-Math.PI / 4} />,

    // Level 3 Session 2: Emergency Route Warning
    <WarningSign key="ws-emerg" position={[8.5, 0, -60]} rotationY={Math.PI} label="EMERGENCY" />,
  ];

  // Park benches around central park
  const benches = [
    <ParkBench key="pb-1" position={[-200, 0, 100]} rotationY={0} />,
    <ParkBench key="pb-2" position={[-200, 0, 200]} rotationY={0} />,
    <ParkBench key="pb-3" position={[-300, 0, 300]} rotationY={Math.PI / 2} />,
    <ParkBench key="pb-4" position={[-400, 0, 300]} rotationY={Math.PI / 2} />,
  ];

  // Directional painted road arrows
  const arrows = [
    <DirectionArrow key="da-1" position={[3.5, 0.02, 50]} rotationY={0} />,
    <DirectionArrow key="da-2" position={[-3.5, 0.02, -50]} rotationY={Math.PI} />,
    <DirectionArrow key="da-3" position={[353.5, 0.02, 100]} rotationY={0} />,
    <DirectionArrow key="da-4" position={[-346.5, 0.02, -50]} rotationY={Math.PI} />,
    <DirectionArrow key="da-ow-1" position={[-350, 0.02, 280]} rotationY={Math.PI} />,
    <DirectionArrow key="da-ow-2" position={[-350, 0.02, 200]} rotationY={Math.PI} />,
  ];

  return (
    <>
      {/* Central Park Tree Grove */}
      {parkTrees}

      {/* Streetlights */}
      {streetLights}

      {/* Traffic Cones */}
      {trafficCones}

      {/* Stop Signs */}
      {stopSigns}

      {/* Speed Limit Signs */}
      {speedSigns}

      {/* Level / Session Specific 3D Signs */}
      {sessionSigns}

      {/* Park Benches */}
      {benches}

      {/* Direction Arrows */}
      {arrows}

      {/* Guard Rail Barriers on Highway Bridges */}
      <HighwayBarriers />
    </>
  );
}

function HighwayBarriers() {
  const rails = [];
  for (let z = -950; z <= 950; z += 12) {
    rails.push(
      <mesh key={`hwb-e-${z}`} position={[1013.5, 0.4, z]}>
        <boxGeometry args={[0.2, 0.5, 10]} />
        <meshStandardMaterial color="silver" metalness={0.8} roughness={0.3} />
      </mesh>,
      <mesh key={`hwb-w-${z}`} position={[-1013.5, 0.4, z]}>
        <boxGeometry args={[0.2, 0.5, 10]} />
        <meshStandardMaterial color="silver" metalness={0.8} roughness={0.3} />
      </mesh>
    );
  }
  return <>{rails}</>;
}

// Obstacles takes no props and lays out its (large) procedural tree/sign/
// streetlight arrays once from fixed seeds — memoize it so the HUD's ~20fps
// state ticks (which re-render the whole <Game/> tree) don't force these
// nested-loop layouts to be recomputed every frame.
export default memo(Obstacles);