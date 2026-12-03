// src/simulator/road-pieces/HillRoad.jsx
import React from "react";
import {
  sharedAsphaltMaterial,
  sharedYellowLineMaterial,
  sharedWhiteLineMaterial,
} from "../utils";

/**
 * Elevated Hill/Incline Road Segment.
 * Ramps up smoothly from y=0 to maxElevation over length, with solid base embankments
 * to prevent grass gaps and floating mesh clipping.
 */
export default function HillRoad({
  position = [0, 0, 0],
  rotationY = 0,
  length = 160,
  width = 14,
  maxElevation = 12,
}) {
  const steps = 16;
  const stepLength = length / steps;
  const segments = [];

  for (let i = 0; i < steps; i++) {
    const progressStart = i / steps;
    const progressEnd = (i + 1) / steps;

    // Smooth sinusoidal incline curve
    const yStart = (1 - Math.cos(progressStart * Math.PI)) * 0.5 * maxElevation;
    const yEnd = (1 - Math.cos(progressEnd * Math.PI)) * 0.5 * maxElevation;

    const zStart = i * stepLength;
    const zEnd = (i + 1) * stepLength;
    const zCenter = (zStart + zEnd) / 2;
    const yCenter = (yStart + yEnd) / 2;
    const inclineAngle = Math.atan2(yEnd - yStart, stepLength);

    segments.push(
      <group key={`hill-seg-${i}`} position={[0, yCenter, zCenter]} rotation={[inclineAngle, 0, 0]}>
        {/* Asphalt Road surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
          <planeGeometry args={[width, stepLength * 1.02]} />
          <meshStandardMaterial color="#2E2E2E" roughness={0.9} metalness={0} />
        </mesh>

        {/* Double Center Yellow Line */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.01, 0]}>
          <planeGeometry args={[0.15, stepLength * 1.02]} />
          <meshStandardMaterial color="#FFD700" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.01, 0]}>
          <planeGeometry args={[0.15, stepLength * 1.02]} />
          <meshStandardMaterial color="#FFD700" roughness={0.6} />
        </mesh>

        {/* Outer White Edge Lines */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-width / 2 + 0.3, 0.01, 0]}>
          <planeGeometry args={[0.2, stepLength * 1.02]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2 - 0.3, 0.01, 0]}>
          <planeGeometry args={[0.2, stepLength * 1.02]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>

        {/* Solid Embankment Base Filling beneath elevated road */}
        {yCenter > 0.2 && (
          <mesh position={[0, -yCenter / 2 - 0.05, 0]}>
            <boxGeometry args={[width + 1.5, yCenter + 0.2, stepLength * 1.02]} />
            <meshStandardMaterial color="#3a5f3a" roughness={0.95} />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {segments}
    </group>
  );
}
