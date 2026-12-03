// src/simulator/TrafficLight.jsx
import React, { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { trafficSignalLogic } from "./gameplay/trafficSignalLogic";

// withPointLight: the two dynamic pointLights below give the nicest
// glow but are the most expensive part of this component. Map-wide
// traffic lights (Road.jsx's generated coverage across every
// district) pass withPointLight={false} so dozens of signals can be
// placed across the whole roadmap without stacking up real-time
// lights scene-wide; the emissive bulb faces still read clearly.
// Signals on the original graded corridors keep the default (true)
// so their look is unchanged.
export default function TrafficLight({ position = [0, 0, 0], rotationY = 0, withPointLight = true }) {
  const [state, setState] = useState("red"); // red | green | yellow
  const timer = useRef(0);
  const lightId = useRef(`tl-${position[0]}-${position[2]}`);

  // Simple fixed-duration cycle
  const durations = { red: 5, green: 4, yellow: 1.5 };

  useEffect(() => {
    // Which world coordinate the stop-line check compares against
    // depends on which way the road runs, not on whether the light
    // happens to sit at x=0 — the old `position[0] === 0` heuristic
    // only ever worked for the main spine and silently mis-registered
    // every light placed anywhere else on the map (compliance checks
    // compared the wrong coordinate). rotationY tells us the true
    // road orientation instead: 0/π faces a north-south road (compare
    // z), ±π/2 faces an east-west road (compare x).
    const axis = Math.abs(Math.cos(rotationY)) < 0.5 ? "x" : "z";
    const stopLineCoord = axis === "z" ? position[2] : position[0];
    trafficSignalLogic.registerSignal(lightId.current, position, stopLineCoord, axis);
  }, [position, rotationY]);

  useFrame((_, delta) => {
    timer.current += delta;
    if (timer.current >= durations[state]) {
      timer.current = 0;
      const nextState = state === "red" ? "green" : state === "green" ? "yellow" : "red";
      setState(nextState);
      trafficSignalLogic.updateSignalState(lightId.current, nextState);
    }
  });

  const colors = {
    red: state === "red" ? "#ff1111" : "#3a0000",
    yellow: state === "yellow" ? "#ffcc00" : "#3a2f00",
    green: state === "green" ? "#00ff33" : "#003a0d",
  };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Pole */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 3, 12]} />
        <meshStandardMaterial color="#333" />
      </mesh>

      {/* Light housing */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[0.5, 1.3, 0.4]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* Red — front face */}
      <mesh position={[0, 3.6, 0.21]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.red} emissive={colors.red} emissiveIntensity={state === "red" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Yellow — front face */}
      <mesh position={[0, 3.2, 0.21]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.yellow} emissive={colors.yellow} emissiveIntensity={state === "yellow" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Green — front face */}
      <mesh position={[0, 2.8, 0.21]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.green} emissive={colors.green} emissiveIntensity={state === "green" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Back face lamps: the housing box is solid, so a car approaching
          from behind would otherwise see a blank box instead of the signal.
          Mirroring the three lamps on the -Z side guarantees the light is
          always readable, no matter which direction traffic approaches from. ── */}
      <mesh position={[0, 3.6, -0.21]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.red} emissive={colors.red} emissiveIntensity={state === "red" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.2, -0.21]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.yellow} emissive={colors.yellow} emissiveIntensity={state === "yellow" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.8, -0.21]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color={colors.green} emissive={colors.green} emissiveIntensity={state === "green" ? 2.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Point lights on both faces so the active color reads from a distance too */}
      {withPointLight && (
        <>
          <pointLight
            position={[0, 3.2, 0.6]}
            intensity={2.2}
            distance={14}
            color={state === "red" ? "#ff2222" : state === "yellow" ? "#ffcc00" : "#22ff55"}
          />
          <pointLight
            position={[0, 3.2, -0.6]}
            intensity={2.2}
            distance={14}
            color={state === "red" ? "#ff2222" : state === "yellow" ? "#ffcc00" : "#22ff55"}
          />
        </>
      )}
    </group>
  );
}