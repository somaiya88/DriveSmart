import React from "react";
import BuildingModel from "./BuildingModel";
import { isOnRoad } from "./utils";

/**
 * BuildingRow component: Spawns structured rows/blocks of buildings along road vectors.
 * Fills residential and commercial street verges naturally without ever landing on asphalt/intersections.
 */
export default function BuildingRow({
  start = [0, 0],
  end = [0, 100],
  offset = 30, // Distance from road centerline
  spacing = 40,
  scale = 2.5,
  modelPath = "/models/house.glb",
  side = "both", // "left" | "right" | "both"
}) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const distance = Math.hypot(dx, dz);
  if (distance < 10) return null;

  const nx = dx / distance;
  const nz = dz / distance;

  // Perpendicular vector for offset (pointing right)
  const px = nz;
  const pz = -nx;

  const roadAngle = Math.atan2(dx, dz);
  const count = Math.floor(distance / spacing);

  const buildings = [];

  for (let i = 0; i <= count; i++) {
    const t = i * spacing;
    const bx = start[0] + nx * t;
    const bz = start[1] + nz * t;

    // Seeded pseudo-random scale variation — only ever scales UP from the
    // base size, so nothing in the map ends up looking smaller than intended.
    const seed = (bx * 17.3 + bz * 31.7) % 1;
    const varScale = scale * (1.0 + Math.abs(seed) * 0.15);

    // Bigger buildings need a bigger safety buffer from the road edge,
    // otherwise a large building's footprint can still overlap asphalt
    // even though its center point is technically clear.
    const roadMargin = Math.max(4, varScale * 2.2);

    if (side === "right" || side === "both") {
      const rx = bx + px * offset;
      const rz = bz + pz * offset;
      // Skip if this position falls on asphalt/intersections
      if (!isOnRoad(rx, rz, roadMargin)) {
        buildings.push(
          <BuildingModel
            key={`r-${i}-${rx.toFixed(1)}-${rz.toFixed(1)}`}
            modelPath={modelPath}
            position={[rx, 0, rz]}
            rotation={[0, roadAngle + Math.PI / 2, 0]}
            scale={varScale}
          />
        );
      }
    }

    if (side === "left" || side === "both") {
      const lx = bx - px * offset;
      const lz = bz - pz * offset;
      // Skip if this position falls on asphalt/intersections
      if (!isOnRoad(lx, lz, roadMargin)) {
        buildings.push(
          <BuildingModel
            key={`l-${i}-${lx.toFixed(1)}-${lz.toFixed(1)}`}
            modelPath={modelPath}
            position={[lx, 0, lz]}
            rotation={[0, roadAngle - Math.PI / 2, 0]}
            scale={varScale}
          />
        );
      }
    }
  }

  return <>{buildings}</>;
}