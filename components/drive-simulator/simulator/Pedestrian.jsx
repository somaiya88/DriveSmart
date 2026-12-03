// src/simulator/Pedestrian.jsx
//
// A pedestrian rendered from one of 5 real character models (randomly
// picked per instance), walking back and forth along one axis (matching
// a crosswalk), pausing briefly at each curb before crossing again.
//
// The 5 source models are static (unrigged) scans/poses — there's no
// skeleton to drive a walk cycle — so instead of leg/arm swinging we
// use a subtle bob + side-to-side sway while moving, which reads as
// "walking" at gameplay distances without needing bones.
import React, { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { registerPedestrianPosition, unregisterPedestrian } from "./gameplay/pedestrianTracker";

// The 5 pedestrian character models to pick from at random.
const PEDESTRIAN_MODELS = [
  "/models/pedestrians/modern-gentleman.glb",
  "/models/pedestrians/timeless-plaid-gentleman.glb",
  "/models/pedestrians/scan-man.glb",
  "/models/pedestrians/casual-confidence.glb",
  "/models/pedestrians/midnight-casual.glb",
];

// Height (world units) the model is normalized to at scale=1 — matches
// the height of the old primitive stick-figure so the existing `scale`
// prop (default 2, used everywhere pedestrians are placed in Road.jsx)
// keeps producing the same on-screen size as before.
const TARGET_HEIGHT = 1.68;

let autoIdCounter = 0;

/** Loads + clones a pedestrian model, then measures its real bounding
 * box so it can be rescaled to TARGET_HEIGHT and dropped so its feet
 * sit exactly on y=0, regardless of how each source model was
 * originally modeled/centered. */
function useNormalizedPedestrianModel(modelPath) {
  const { scene } = useGLTF(modelPath);

  return useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);

    const rawHeight = size.y || 1;
    const normalizedScale = TARGET_HEIGHT / rawHeight;
    const feetOffset = -box.min.y * normalizedScale;

    return { object: clone, normalizedScale, feetOffset };
  }, [scene]);
}

export default function Pedestrian({
  id,                  // unique id used to report this pedestrian's live position
  // for collision/violation checks (see gameplay/pedestrianLogic.js).
  // Auto-generated if not passed, so this stays optional everywhere.
  axis = "x",         // "x" = walks along X (crossing a road that runs along Z), "z" = walks along Z
  fixedCoord = 0,      // the coordinate on the OTHER axis (stays constant while crossing)
  start = -6,
  loopStart = -6,
  loopEnd = 6,
  speed = 1.4,         // walking speed, units/sec (~4-5 km/h realistic pace)
  pauseSeconds = 4,    // how long to wait at each curb (side of the road) before crossing again
  modelIndex,          // optional: force a specific model (0-4); random if omitted
  scale = 2,           // 3D human size multiplier (2x the original model scale)
  // Legacy coloring props from the old primitive-shape pedestrian.
  // Kept (and ignored) so every existing call site in Road.jsx keeps
  // working unchanged — the real character models bring their own look.
  skinIndex,
  shirtIndex,
  pantsIndex,
}) {
  const pedId = useRef(id || `ped-auto-${++autoIdCounter}`).current;

  // Pick one of the 5 models once per mount and stick with it.
  const chosenModelPath = useRef(
    PEDESTRIAN_MODELS[
      modelIndex !== undefined
        ? ((modelIndex % PEDESTRIAN_MODELS.length) + PEDESTRIAN_MODELS.length) % PEDESTRIAN_MODELS.length
        : Math.floor(Math.random() * PEDESTRIAN_MODELS.length)
    ]
  ).current;

  const { object, normalizedScale, feetOffset } = useNormalizedPedestrianModel(chosenModelPath);

  // Stop reporting this pedestrian's position once it unmounts (e.g. leaving the scene).
  useEffect(() => {
    return () => unregisterPedestrian(pedId);
  }, [pedId]);

  const groupRef = useRef();
  const modelRef = useRef();

  const pos = useRef(start);
  const dir = useRef(1);
  const pauseTimer = useRef(0);
  // Gait phase, in radians — advanced by DISTANCE walked (speed * delta),
  // not raw time. That's what makes the cadence actually look like
  // footsteps: a pedestrian with speed=1.5 visibly takes faster, shorter
  // steps than one with speed=1.2, instead of every pedestrian bobbing at
  // the same fixed rate regardless of how fast it's actually moving.
  const stepPhase = useRef(0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Pause at the curb before crossing again
    if (pauseTimer.current > 0) {
      pauseTimer.current -= delta;
    } else {
      pos.current += speed * dir.current * delta;

      if (dir.current > 0 && pos.current >= loopEnd) {
        pos.current = loopEnd;
        dir.current = -1;
        pauseTimer.current = pauseSeconds;
      } else if (dir.current < 0 && pos.current <= loopStart) {
        pos.current = loopStart;
        dir.current = 1;
        pauseTimer.current = pauseSeconds;
      }
    }

    const currentX = axis === "x" ? pos.current : fixedCoord;
    const currentZ = axis === "x" ? fixedCoord : pos.current;

    // Report this pedestrian's live world position so the gameplay rule
    // engine (pedestrianLogic.js) can detect the car hitting it.
    registerPedestrianPosition(pedId, currentX, currentZ);

    // Distance-based culling, same pattern as OtherVehicle
    const camPos = state.camera.position;
    const dx = currentX - camPos.x;
    const dz = currentZ - camPos.z;
    const distSq = dx * dx + dz * dz;
    if (distSq > 300 * 300) {
      if (groupRef.current.visible) groupRef.current.visible = false;
      return;
    } else {
      if (!groupRef.current.visible) groupRef.current.visible = true;
    }

    groupRef.current.position.set(currentX, 0, currentZ);

    // Face the direction of travel
    const facing = axis === "x" ? (dir.current > 0 ? Math.PI / 2 : -Math.PI / 2) : dir.current > 0 ? 0 : Math.PI;
    groupRef.current.rotation.y = facing;

    // Walking cue: these are static (unrigged) models with no skeleton to
    // drive a real leg/arm animation, so a single "gait phase" is used to
    // layer several small full-body motions that TOGETHER read as walking
    // instead of gliding — a body that only bobs while translating at a
    // perfectly constant velocity looks like it's floating on a conveyor
    // belt, no matter how good the bob looks in isolation.
    const isWalking = pauseTimer.current <= 0;
    const STEP_RATE = 5.5; // gait-phase radians per meter walked
    if (isWalking) {
      stepPhase.current += speed * delta * STEP_RATE;
    }
    const phase = stepPhase.current;

    // 1) Double-bounce vertical bob (feet-strike): body dips lowest right
    //    as each foot plants, peaks between steps.
    const bob = isWalking ? Math.abs(Math.sin(phase)) * 0.06 : 0;
    groupRef.current.position.y = bob;

    if (modelRef.current) {
      // 2) Hip/shoulder roll — leaning slightly toward whichever foot is
      //    currently taking the weight.
      const hipRoll = isWalking ? Math.sin(phase) * 0.06 : 0;
      // 3) Torso twist — the upper body counter-rotates a little with
      //    each stride, same as a real walk cycle.
      const torsoTwist = isWalking ? Math.sin(phase) * 0.16 : 0;
      // 4) Constant slight forward lean while moving (a standing person
      //    leans in a bit to start/keep walking), plus a small second
      //    harmonic so the lean itself pulses with each step.
      const forwardLean = isWalking ? 0.07 + Math.sin(phase * 2) * 0.025 : 0;
      // 5) Lateral hip sway — weight visibly shifting side to side between
      //    strides, instead of the whole body tracking a dead-straight line.
      const lateralShift = isWalking ? Math.sin(phase) * 0.035 : 0;

      modelRef.current.rotation.z = hipRoll;
      modelRef.current.rotation.y = torsoTwist;
      modelRef.current.rotation.x = forwardLean;
      modelRef.current.position.x = lateralShift;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      <primitive ref={modelRef} object={object} scale={normalizedScale} position={[0, feetOffset, 0]} />
    </group>
  );
}

PEDESTRIAN_MODELS.forEach((path) => useGLTF.preload(path));
