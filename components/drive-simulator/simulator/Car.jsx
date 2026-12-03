import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { controls, updateControls } from "./Controls";
import CarModel from "./CarModel";
import CockpitModel from "./CockpitModel";
import { getSessionSpawnConfig } from "./sessionConfig";
import { carController } from "./gameplay/carController";
import { sessionManager } from "./gameplay/sessionManager";
import { basicControlLogic, getLevel1SpeedCapMs } from "./gameplay/basicControlLogic";
import { resetEnvironment } from "./environment/environmentController";
import { resolveCarCollisions } from "./gameplay/collisionLogic";

export default function Car({ carRef, levelId = 1, sessionNumber = 1 }) {
  const speed = useRef(0);
  const currentSteer = useRef(0);

  // Position/Teleport car to exact Session route starting point & initialize gameplay session
  useEffect(() => {
    if (!carRef || !carRef.current) return;
    const config = getSessionSpawnConfig(levelId, sessionNumber);
    const [x, y, z] = config.spawnPoint;
    carRef.current.position.set(x, y, z);
    carRef.current.rotation.set(0, config.rotationY, 0);
    speed.current = 0;
    currentSteer.current = 0;

    sessionManager.initSession(levelId, sessionNumber);

    // Safety net for Session 3-3's weather: if the player exits mid-run
    // (unmounts, or switches to a different session) before reaching
    // COMPLETED — sessionManager's own end-of-session reset never fires
    // in that case — this cleanup still resets the environment back to
    // "clear" so it can never carry over into whatever runs next. A
    // no-op for every other session, since none of them ever call
    // setEnvironment() in the first place.
    return () => {
      resetEnvironment();
    };
  }, [levelId, sessionNumber, carRef]);

  useFrame((state, delta) => {
    updateControls();

    if (!carRef || !carRef.current) return;

    // Reverse gear check (R key)
    const isReverseActive = controls.reverse;

    // Level 1 (Sessions 1, 2 & 3) requires the engine to be started via the
    // HUD button before the car can move. Levels 2 and 3 of the game are
    // completely unaffected — engineGateActive is false for them.
    const engineGateActive = levelId === 1;
    const engineBlocksThrottle = engineGateActive && !basicControlLogic.engineStarted;

    if (engineBlocksThrottle && controls.throttle) {
      const failure = basicControlLogic.registerThrottleBeforeStart();
      if (failure) sessionManager.addViolation(failure);
    }

    // Accelerate — scaled by actual pedal pressure (0..1), not just "pressed or not".
    // This is the fix for controllers where a light tap was jumping straight to full speed.
    if (controls.throttle > 0 && !engineBlocksThrottle) {
      const dir = isReverseActive ? -1 : 1;
      speed.current += 25 * delta * dir * controls.throttle;
    }

    // Brake — also scaled by pedal pressure
    if (controls.brake > 0) {
      const brakeDir = speed.current > 0 ? -1 : 1;
      speed.current += 20 * delta * brakeDir * controls.brake;
    }

    // Hand brake (Space)
    if (controls.handBrake) {
      speed.current *= Math.pow(0.85, delta * 60);
    }

    // Friction — frame-rate independent
    speed.current *= Math.pow(0.98, delta * 60);

    // Speed limit (-8 to +28 m/s), tighter for Level 1 (all 3 sessions) so
    // routes can't be blown through in seconds. Every other level keeps the
    // original -8/+28 range unchanged.
    if (engineGateActive) {
      const { maxSpeedMs, maxReverseSpeedMs } = getLevel1SpeedCapMs(sessionNumber);
      speed.current = Math.max(maxReverseSpeedMs, Math.min(maxSpeedMs, speed.current));
    } else {
      speed.current = Math.max(-8, Math.min(28, speed.current));
    }

    // Smooth steering input instead of instant snap
    currentSteer.current +=
      (controls.steering - currentSteer.current) * Math.min(1, delta * 8);

    if (currentSteer.current !== 0) {
      const steerModifier = speed.current < 0 ? -1 : 1;
      carRef.current.rotation.y -= currentSteer.current * 1.5 * delta * steerModifier;
    }

    // Move forward/backward — compute the proposed next position first,
    // then run it through collision resolution before actually moving
    // the car, so it can never end up overlapping another vehicle, a
    // pedestrian, or a building (see gameplay/collisionLogic.js).
    const curX = carRef.current.position.x;
    const curZ = carRef.current.position.z;
    const nextX = curX + Math.sin(carRef.current.rotation.y) * speed.current * delta;
    const nextZ = curZ + Math.cos(carRef.current.rotation.y) * speed.current * delta;

    const collision = resolveCarCollisions(curX, curZ, nextX, nextZ);
    carRef.current.position.x = collision.x;
    carRef.current.position.z = collision.z;

    if (collision.collided) {
      // Kill most of the forward momentum on impact instead of letting
      // the car keep "pushing" into whatever it hit frame after frame.
      speed.current *= 0.2;
    }

    // Update gameplay engine
    carController.update(carRef.current, speed.current, delta, currentSteer.current);
    sessionManager.update(delta);
  });

  return (
    <group ref={carRef}>
      {/* Exterior shell — also used to measure the player's collision
          radius (see CarModel.jsx), so keep it mounted even after you
          hide it below. Flip visible to false once CockpitModel looks
          right and you don't want the exterior shell showing through. */}
      <CarModel visible={false} />

      {/* Interior dashboard/steering wheel, visible in the first-person
          cockpit camera (see FollowCamera.jsx). Tune position/rotation/
          scale on this until it lines up with the eye position. */}
      <CockpitModel />
    </group>
  );
}