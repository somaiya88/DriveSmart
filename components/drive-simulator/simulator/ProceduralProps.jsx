import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Procedural Street Light with light fixture and soft illumination
 */
export function StreetLight({ position = [0, 0, 0], rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vertical pole */}
      <mesh position={[0, 4, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 8, 12]} />
        <meshStandardMaterial color="#2c3539" roughness={0.5} metalness={0.8} />
      </mesh>

      {/* Horizontal lamp arm */}
      <mesh position={[0.6, 7.8, 0]} rotation={[0, 0, -Math.PI / 12]}>
        <cylinderGeometry args={[0.07, 0.07, 1.4, 8]} />
        <meshStandardMaterial color="#2c3539" metalness={0.8} />
      </mesh>

      {/* Light fixture box */}
      <mesh position={[1.2, 7.6, 0]}>
        <boxGeometry args={[0.6, 0.2, 0.3]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* Emissive bulb */}
      <mesh position={[1.2, 7.48, 0]}>
        <boxGeometry args={[0.5, 0.05, 0.25]} />
        <meshStandardMaterial color="#ffffcc" emissive="#ffea88" emissiveIntensity={3} />
      </mesh>

      {/* Soft spotlight cast on road */}
      <pointLight position={[1.2, 7.3, 0]} intensity={15} distance={25} color="#fff4cc" decay={2} />
    </group>
  );
}

/**
 * Procedural Speed Limit Sign
 */
export function SpeedLimitSign({ position = [0, 0, 0], rotationY = 0, speed = "50" }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 320);

    ctx.lineWidth = 12;
    ctx.strokeStyle = "#000000";
    ctx.strokeRect(10, 10, 236, 300);

    ctx.fillStyle = "#000000";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SPEED", 128, 60);
    ctx.fillText("LIMIT", 128, 100);

    ctx.font = "bold 130px sans-serif";
    ctx.fillText(speed, 128, 240);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [speed]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Pole */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.6, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      {/* Sign Board */}
      <mesh position={[0, 2.8, 0.05]} castShadow>
        <boxGeometry args={[0.8, 1.0, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Yield / Give Way Sign
 */
export function YieldSign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 256);

    ctx.beginPath();
    ctx.moveTo(10, 15);
    ctx.lineTo(246, 15);
    ctx.lineTo(128, 240);
    ctx.closePath();
    ctx.fillStyle = "#cc0000";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(45, 32);
    ctx.lineTo(211, 32);
    ctx.lineTo(128, 195);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.fillStyle = "#cc0000";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("YIELD", 128, 90);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.7, 0.04]} castShadow>
        <boxGeometry args={[0.9, 0.9, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural No Entry Sign
 */
export function NoEntrySign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#cc0000";
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(35, 105, 186, 46);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.7, 0.04]} castShadow rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.04, 32]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural One Way Sign
 */
export function OneWaySign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0055ff";
    ctx.fillRect(0, 0, 256, 320);

    ctx.lineWidth = 8;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(8, 8, 240, 304);

    // White Arrow pointing UP
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(128, 35);
    ctx.lineTo(190, 110);
    ctx.lineTo(150, 110);
    ctx.lineTo(150, 210);
    ctx.lineTo(106, 210);
    ctx.lineTo(106, 110);
    ctx.lineTo(66, 110);
    ctx.closePath();
    ctx.fill();

    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ONE WAY", 128, 270);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.6, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.8, 0.04]} castShadow>
        <boxGeometry args={[0.8, 1.0, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Roundabout Sign
 */
export function RoundaboutSign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0055ff";
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 14;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(128, 128, 65, 0, Math.PI * 1.8);
    ctx.stroke();

    // Arrow heads
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ROUNDABOUT", 128, 215);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.7, 0.04]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.04, 32]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Pedestrian Crossing Sign
 */
export function PedestrianCrossingSign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0055ff";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(128, 20);
    ctx.lineTo(240, 236);
    ctx.lineTo(16, 236);
    ctx.closePath();
    ctx.fill();

    // Pedestrian icon
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(128, 85, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 10;
    ctx.strokeStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(128, 105);
    ctx.lineTo(128, 160);
    ctx.lineTo(100, 210);
    ctx.moveTo(128, 160);
    ctx.lineTo(156, 210);
    ctx.moveTo(100, 130);
    ctx.lineTo(156, 130);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.7, 0.04]} castShadow>
        <boxGeometry args={[0.9, 0.9, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Highway Merge Sign (Yellow Diamond Warning)
 */
export function HighwayMergeSign({ position = [0, 0, 0], rotationY = 0 }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(0, 0, 256, 256);

    ctx.lineWidth = 10;
    ctx.strokeStyle = "#000000";
    ctx.strokeRect(10, 10, 236, 236);

    // Main Lane (Thick vertical line) & Merging Lane
    ctx.fillStyle = "#000000";
    ctx.fillRect(100, 50, 24, 160);

    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(180, 190);
    ctx.quadraticCurveTo(140, 140, 124, 110);
    ctx.stroke();

    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MERGE", 128, 235);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.6, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.8, 0.04]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.75, 0.75, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Warning Sign (Signal Ahead / Steep Hill / Warning)
 */
export function WarningSign({ position = [0, 0, 0], rotationY = 0, label = "WARNING" }) {
  const canvasTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffbb00";
    ctx.fillRect(0, 0, 256, 256);

    ctx.lineWidth = 10;
    ctx.strokeStyle = "#000000";
    ctx.strokeRect(10, 10, 236, 236);

    ctx.fillStyle = "#000000";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AHEAD", 128, 160);
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(label, 128, 110);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [label]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 3.6, 12]} />
        <meshStandardMaterial color="#777777" metalness={0.7} />
      </mesh>
      <mesh position={[0, 2.8, 0.04]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[0.75, 0.75, 0.04]} />
        <meshStandardMaterial map={canvasTexture} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Road Direction Arrow painted on asphalt
 */
export function DirectionArrow({ position = [0, 0.02, 0], rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Arrow stem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
        <planeGeometry args={[0.5, 2.5]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
      {/* Arrow head */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.2]}>
        <circleGeometry args={[0.8, 3]} />
        <meshStandardMaterial color="white" roughness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Procedural Park Bench
 */
export function ParkBench({ position = [0, 0, 0], rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <mesh position={[-0.7, 0.3, 0]}>
        <boxGeometry args={[0.1, 0.6, 0.5]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.7, 0.3, 0]}>
        <boxGeometry args={[0.1, 0.6, 0.5]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* Wooden slats */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.6, 0.08, 0.5]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, -0.22]}>
        <boxGeometry args={[1.6, 0.5, 0.08]} />
        <meshStandardMaterial color="#8B4513" roughness={0.8} />
      </mesh>
    </group>
  );
}
