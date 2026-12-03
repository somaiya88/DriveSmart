// src/simulator/SessionMarkers.jsx
import React, { useMemo, memo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getSessionSpawnConfig } from "./sessionConfig";

function SessionMarkers({ levelId = 1, sessionNumber = 1, sessionState }) {
  const spawnConfig = useMemo(() => getSessionSpawnConfig(levelId, sessionNumber), [levelId, sessionNumber]);
  const startPos = spawnConfig.spawnPoint;
  const finishPos = sessionState?.finishMarker || [0, 0, 0];
  const isTestMode = levelId === "test";

  return (
    <group>
      {/* ═══════════════ START MARKER ═══════════════ */}
      <StartArch position={[startPos[0], startPos[1], startPos[2] + 5]} />

      {/* ═══════════════ FINISH MARKER (practice sessions only) ═══════════════ */}
      {!isTestMode && <FinishArch position={finishPos} />}

      {/* ═══════════════ TEST MODE: 3D TRIGGER ZONE ARCH at Highway Endpoint ═══════════════ */}
      {isTestMode && <TriggerZoneArch position={[0, 0, 1000]} />}

      {/* ═══════════════ TEST MODE: Route direction arrows through entire map ═══════════════ */}
      {isTestMode && (
        <>
          {/* Level 1 zone — northbound along main spine */}
          <RouteArrow position={[3.5, 0.03, 140]} rotationY={0} />
          <RouteArrow position={[3.5, 0.03, 250]} rotationY={0} />
          <RouteArrow position={[3.5, 0.03, 360]} rotationY={0} />
          <RouteArrow position={[3.5, 0.03, 460]} rotationY={0} />
          {/* Level 1→2 transition */}
          <RouteArrow position={[0, 0.03, 510]} rotationY={0} />
          {/* Level 2 zone — north toward roundabout */}
          <RouteArrow position={[0, 0.03, 600]} rotationY={0} />
          <RouteArrow position={[0, 0.03, 700]} rotationY={0} />
          {/* Post-roundabout / hill approach */}
          <RouteArrow position={[0, 0.03, 840]} rotationY={0} />
          {/* Highway stretch to endpoint */}
          <RouteArrow position={[0, 0.03, 940]} rotationY={0} />
        </>
      )}

      {/* ═══════════════ LEVEL 1 SESSION 3 PARKING MARKERS ═══════════════ */}
      {levelId === 1 && sessionNumber === 3 && (
        <ParkingAreaGuidance position={[445, 0, 435]} />
      )}

      {/* ═══════════════ ROUTE DIRECTION ARROWS ═══════════════ */}
      {levelId === 1 && sessionNumber === 1 && (
        <>
          <RouteArrow position={[3.5, 0.03, 150]} rotationY={0} />
          <RouteArrow position={[3.5, 0.03, 260]} rotationY={0} />
          <RouteArrow position={[3.5, 0.03, 380]} rotationY={0} />
        </>
      )}

      {levelId === 1 && sessionNumber === 2 && (
        <>
          {/* Southbound through the one-way loop */}
          <RouteArrow position={[-350, 0.03, 270]} rotationY={Math.PI} />
          <RouteArrow position={[-350, 0.03, 190]} rotationY={Math.PI} />
          <RouteArrow position={[-350, 0.03, 140]} rotationY={Math.PI} />
          <RouteArrow position={[-350, 0.03, 60]} rotationY={Math.PI} />
          {/* Turn arrow at the resCentral intersection — the route bends
              east onto the boulevard here instead of continuing straight. */}
          <RouteArrow position={[-350, 0.03, 15]} rotationY={Math.PI / 2} />
          {/* Eastbound along the boulevard to the finish marker */}
          <RouteArrow position={[-290, 0.03, 0]} rotationY={Math.PI / 2} />
          <RouteArrow position={[-220, 0.03, 0]} rotationY={Math.PI / 2} />
        </>
      )}
    </group>
  );
}

// Only levelId/sessionNumber and the finish-marker position actually change
// what this renders — the rest of `sessionState` (score, notifications,
// etc.) updates ~20x/sec purely for the HUD. Without this comparator every
// one of those ticks would re-run all the marker/arrow JSX above for no
// visual difference. `finishMarker` is a stable array reference for the
// whole session (see sessionManager.initSession), so identity comparison
// is enough — it only actually changes when a new session starts.
function areSessionMarkersPropsEqual(prevProps, nextProps) {
  return (
    prevProps.levelId === nextProps.levelId &&
    prevProps.sessionNumber === nextProps.sessionNumber &&
    prevProps.sessionState?.finishMarker === nextProps.sessionState?.finishMarker
  );
}

export default memo(SessionMarkers, areSessionMarkersPropsEqual);

function StartArch({ position }) {
  const ringRef = React.useRef();

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.8;
    }
  });

  return (
    <group position={position}>
      {/* Ground Start Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[3.5, 4.2, 32]} />
        <meshStandardMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={2} transparent opacity={0.7} />
      </mesh>

      {/* Arch Posts */}
      <mesh position={[-4, 3, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 6, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[4, 3, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 6, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {/* Crossbar */}
      <mesh position={[0, 5.8, 0]}>
        <boxGeometry args={[8.4, 0.6, 0.4]} />
        <meshStandardMaterial color="#00ffcc" emissive="#00cc99" emissiveIntensity={1} />
      </mesh>

      {/* Floating Animated Start Ring */}
      <mesh ref={ringRef} position={[0, 4.2, 0]}>
        <torusGeometry args={[1.5, 0.1, 16, 32]} />
        <meshStandardMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function FinishArch({ position }) {
  const beaconRef = React.useRef();

  useFrame((_, delta) => {
    if (beaconRef.current) {
      beaconRef.current.rotation.y += delta * 1.5;
    }
  });

  return (
    <group position={position}>
      {/* Ground Finish Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[4.0, 4.8, 32]} />
        <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>

      {/* Arch Posts */}
      <mesh position={[-4.5, 3.5, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 7, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[4.5, 3.5, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 7, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {/* Checkered Banner */}
      <mesh position={[0, 6.8, 0]}>
        <boxGeometry args={[9.4, 0.8, 0.4]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffbb00" emissiveIntensity={0.8} />
      </mesh>

      {/* Rotating Finish Diamond */}
      <mesh ref={beaconRef} position={[0, 4.8, 0]}>
        <octahedronGeometry args={[1.4]} />
        <meshStandardMaterial color="#ffaa00" emissive="#ff8800" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function TriggerZoneArch({ position }) {
  const outerRingRef = React.useRef();
  const innerRingRef = React.useRef();
  const beaconRef2   = React.useRef();

  useFrame((_, delta) => {
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.6;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 1.2;
    if (beaconRef2.current)   beaconRef2.current.rotation.y   += delta * 2.0;
  });

  return (
    <group position={position}>
      {/* Outer pulsing ground ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[10, 12, 48]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={1.8} transparent opacity={0.55} />
      </mesh>

      {/* Inner stop-zone ring */}
      <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[5, 6.5, 48]} />
        <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={2.2} transparent opacity={0.75} />
      </mesh>

      {/* Left post */}
      <mesh position={[-6, 4.5, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 9, 12]} />
        <meshStandardMaterial color="#ff2200" emissive="#cc1100" emissiveIntensity={0.6} />
      </mesh>
      {/* Right post */}
      <mesh position={[6, 4.5, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 9, 12]} />
        <meshStandardMaterial color="#ff2200" emissive="#cc1100" emissiveIntensity={0.6} />
      </mesh>

      {/* Crossbar */}
      <mesh position={[0, 8.8, 0]}>
        <boxGeometry args={[12.8, 0.9, 0.5]} />
        <meshStandardMaterial color="#ff2200" emissive="#ff2200" emissiveIntensity={1.0} />
      </mesh>

      {/* Spinning beacon octahedron */}
      <mesh ref={beaconRef2} position={[0, 6.5, 0]}>
        <octahedronGeometry args={[1.8]} />
        <meshStandardMaterial color="#ff4400" emissive="#ff2200" emissiveIntensity={2.5} />
      </mesh>

      {/* Corner warning pylons */}
      {[-5.5, 5.5].map((dx) => (
        <mesh key={dx} position={[dx, 0.5, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 1.0, 8]} />
          <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}


function RouteArrow({ position, rotationY }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[1.5, 4]} />
        <meshStandardMaterial color="#00ffcc" roughness={0.4} emissive="#009977" emissiveIntensity={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]}>
        <circleGeometry args={[2.0, 3]} />
        <meshStandardMaterial color="#00ffcc" roughness={0.4} emissive="#009977" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function ParkingAreaGuidance({ position }) {
  const pSymbolTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0055ff";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 160px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P", 128, 180);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position}>
      {/* 1. Ground Parking Stall Box Outline */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <planeGeometry args={[10, 16]} />
        <meshStandardMaterial color="#00e5ff" roughness={0.4} emissive="#0088cc" emissiveIntensity={0.6} transparent opacity={0.3} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <ringGeometry args={[4.8, 5.0, 4]} rotation={[0, 0, Math.PI / 4]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* 2. Painted Ground 'P' Symbol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[4, 4]} />
        <meshStandardMaterial map={pSymbolTexture} />
      </mesh>

      {/* 3. Roadside PARKING AREA Label Board */}
      <group position={[-7, 0, -8]} rotation={[0, Math.PI / 2, 0]}>
        {/* Post */}
        <mesh position={[0, 1.8, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 3.6, 12]} />
          <meshStandardMaterial color="#444" />
        </mesh>
        {/* Sign Board */}
        <mesh position={[0, 2.8, 0.05]}>
          <boxGeometry args={[2.4, 1.2, 0.08]} />
          <meshStandardMaterial map={pSymbolTexture} />
        </mesh>
      </group>
    </group>
  );
}
