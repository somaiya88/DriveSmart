// src/simulator/Road.jsx

import React, { memo } from "react";
import ZebraCrossing from "./road-pieces/ZebraCrossing";
import Intersection from "./road-pieces/Intersection";
import Crossroads from "./road-pieces/Crossroads";
import RoadTJunction from "./road-pieces/TJunction";
import RoadArm from "./road-pieces/RoadArm";
import Roundabout from "./road-pieces/Roundabout";
import CurvedRoad from "./road-pieces/CurvedRoad";
import Highway from "./road-pieces/Highway";
import ParkingLot from "./road-pieces/ParkingLot";
import MergeLane from "./road-pieces/MergeLane";
import UTurnSection from "./road-pieces/UTurnSection";
import OtherVehicle from "./OtherVehicle";
import Pedestrian from "./Pedestrian";
import TrafficLight from "./TrafficLight";
import BuildingModel from "./BuildingModel";
import BuildingRow from "./BuildingRow";
import TreeModel from "./TreeModel";
import { junctionEdge, armBetween } from "./road-pieces/roadUtils";
import { isOnRoad } from "./utils";

/* ─── 32 Intersections & Junction Coordinates [x, z] ─── */
const J = {
  // Main Central Spine (x = 0)
  main: [0, 250],
  central: [0, 0],
  south1: [0, -300],
  south2: [0, -550],
  north1: [0, 500],

  // Commercial District (x = 350)
  comCentral: [350, 0],
  comNorth: [350, 250],
  comSouth: [350, -300],
  comFarNorth: [350, 500],
  comFarSouth: [350, -550],

  // Industrial / Logistics Zone (x = 700)
  indCentral: [700, 0],
  indNorth: [700, 250],
  indSouth: [700, -300],
  indFarNorth: [700, 500],
  indFarSouth: [700, -550],

  // Residential Neighborhood (x = -350)
  resCentral: [-350, 0],
  resNorth: [-350, 250],
  resSouth: [-350, -300],
  resFarNorth: [-350, 500],
  resFarSouth: [-350, -550],

  // Outer Suburbs (x = -700)
  westCentral: [-700, 0],
  westNorth: [-700, 250],
  westSouth: [-700, -300],
  westFarNorth: [-700, 500],
  westFarSouth: [-700, -550],

  // Sub-district Connector Junctions (Corrected X coordinates to sit directly on their district avenues)
  sub1: [-350, 125],
  sub2: [-350, -150],
  sub3: [350, 125],
  sub4: [350, -150],
  sub5: [-350, 375],
  sub6: [350, 375],
  sub7: [-350, -425],
};

/* ─── Map-wide traffic-control coverage ───
   Previously every traffic light, zebra crossing, and pedestrian on
   the map was hand-placed along a single Level 1 / Session 1 corridor
   (main → comNorth → indNorth, plus the central/south1 spine), so
   every other district — the wider residential neighborhood, the
   west suburbs, the industrial south, and most of the commercial
   grid — had junctions with no signals or crossings at all.

   JUNCTION_DIRS records, for every one of the 32 junctions above,
   which compass directions actually have a connecting road (derived
   from the `arms` list below plus each RoadTJunction's stem). From
   that we generate one traffic light + one zebra crossing (with a
   pair of pedestrians) for the north-south road through each
   junction AND one set for the east-west road through each junction,
   so every junction — and therefore every road that feeds it — ends
   up with the same three elements, not just the roads on one route.
   The four slots that coincide with a hand-placed Level-1/Session-1
   signal (see LEGACY_LIGHT_SLOTS below) are skipped so we don't stack
   a duplicate light on top of an existing graded one. */
const JUNCTION_DIRS = {
  main: ["n", "s", "e", "w"],
  central: ["n", "s", "e", "w"],
  south1: ["n", "s", "e", "w"],
  south2: ["n", "s", "e", "w"],
  north1: ["n", "s", "e", "w"],

  comCentral: ["n", "s", "e", "w"],
  comNorth: ["n", "s", "e", "w"],
  comSouth: ["n", "s", "e", "w"],
  comFarNorth: ["e", "s", "w"],
  comFarSouth: ["e", "n", "w"],

  indCentral: ["n", "s", "e", "w"],
  indNorth: ["n", "s", "w"],
  indSouth: ["n", "s", "w"],
  indFarNorth: ["s", "w"],
  indFarSouth: ["e", "n", "w"],

  resCentral: ["n", "s", "e", "w"],
  resNorth: ["n", "s", "e", "w"],
  resSouth: ["n", "s", "e", "w"],
  resFarNorth: ["e", "s", "w"],
  resFarSouth: ["e", "n", "w"],

  westCentral: ["n", "s", "e"],
  westNorth: ["n", "s", "e"],
  westSouth: ["n", "s", "e"],
  westFarNorth: ["e", "s"],
  westFarSouth: ["e", "n"],

  // Sub-district T-junctions: the through avenue (n/s) plus the stem
  // arm recorded where each <RoadTJunction stem="..."/> is rendered.
  sub1: ["n", "s", "w"],
  sub2: ["n", "s", "w"],
  sub3: ["n", "s", "e"],
  sub4: ["n", "s", "e"],
  sub5: ["n", "s", "w"],
  sub6: ["n", "s", "e"],
  sub7: ["n", "s", "w"],
};

// (junction, axis) slots already served by a hand-placed Level 1 /
// Session 1 signal — skipped when generating so we don't double up.
//   main:NS     -> tl-main-1   [-8,0,240]  (main <-> central arm)
//   comNorth:EW -> tl-com-1    [343,0,240] (main <-> comNorth arm)
//   central:NS  -> tl-south-1  [-7,0,-107] (central <-> south1 arm)
//   indNorth:EW -> (unnamed)   [693,0,240] (comNorth <-> indNorth arm)
const LEGACY_LIGHT_SLOTS = new Set(["main:NS", "comNorth:EW", "central:NS", "indNorth:EW"]);

const GENERATED_ELEMENT_OFFSET = { light: 13, crossing: 9, walkHalfWidth: 8 };

// Cheap deterministic "hash" so generated pedestrians get varied but
// stable skin/shirt/pants/speed instead of every one looking identical.
function seededIndex(str, mod, salt = 0) {
  let h = salt;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % mod;
}

/** Builds one traffic light + one zebra crossing + a pedestrian pair
 * for a given junction/axis, offset toward whichever side of the
 * junction actually has a road (south/west preferred, matching the
 * pattern of the hand-placed signals above). */
function buildAxisElements(key, dirs) {
  const [cx, cz] = J[key];
  const out = { lights: [], crossings: [], pedestrians: [] };

  const hasNS = dirs.includes("n") || dirs.includes("s");
  const hasEW = dirs.includes("e") || dirs.includes("w");

  if (hasNS) {
    const sign = dirs.includes("s") ? -1 : 1; // prefer the south arm
    const lz = cz + sign * GENERATED_ELEMENT_OFFSET.light;
    const wz = cz + sign * GENERATED_ELEMENT_OFFSET.crossing;
    // Only the light is skipped when a hand-placed Level-1/Session-1
    // signal already sits on this arm — the crossing and its
    // pedestrians still get placed so this junction isn't left
    // without a marked crosswalk on that road.
    if (!LEGACY_LIGHT_SLOTS.has(`${key}:NS`)) {
      out.lights.push({ id: `${key}-ns`, position: [cx - 4, 0, lz], rotationY: 0 });
    }
    out.crossings.push({ id: `${key}-ns`, position: [cx, 0, wz], rotationY: 0 });
    out.pedestrians.push(
      { id: `gen-ped-${key}-ns-a`, axis: "x", fixedCoord: wz, loopStart: cx - GENERATED_ELEMENT_OFFSET.walkHalfWidth, loopEnd: cx + GENERATED_ELEMENT_OFFSET.walkHalfWidth, start: cx - GENERATED_ELEMENT_OFFSET.walkHalfWidth, speed: 1.2 + seededIndex(key, 5, 1) * 0.08, pauseSeconds: 3 + seededIndex(key, 3, 11), skinIndex: seededIndex(key, 4, 21), shirtIndex: seededIndex(key, 6, 31), pantsIndex: seededIndex(key, 4, 41) },
      { id: `gen-ped-${key}-ns-b`, axis: "x", fixedCoord: wz, loopStart: cx - GENERATED_ELEMENT_OFFSET.walkHalfWidth, loopEnd: cx + GENERATED_ELEMENT_OFFSET.walkHalfWidth, start: cx + GENERATED_ELEMENT_OFFSET.walkHalfWidth, speed: 1.25 + seededIndex(key, 5, 2) * 0.08, pauseSeconds: 3 + seededIndex(key, 3, 12), skinIndex: seededIndex(key, 4, 22), shirtIndex: seededIndex(key, 6, 32), pantsIndex: seededIndex(key, 4, 42) }
    );
  }

  if (hasEW) {
    const sign = dirs.includes("w") ? -1 : 1; // prefer the west arm
    const lx = cx + sign * GENERATED_ELEMENT_OFFSET.light;
    const wx = cx + sign * GENERATED_ELEMENT_OFFSET.crossing;
    if (!LEGACY_LIGHT_SLOTS.has(`${key}:EW`)) {
      out.lights.push({ id: `${key}-ew`, position: [lx, 0, cz - 4], rotationY: Math.PI / 2 });
    }
    out.crossings.push({ id: `${key}-ew`, position: [wx, 0, cz], rotationY: Math.PI / 2 });
    out.pedestrians.push(
      { id: `gen-ped-${key}-ew-a`, axis: "z", fixedCoord: wx, loopStart: cz - GENERATED_ELEMENT_OFFSET.walkHalfWidth, loopEnd: cz + GENERATED_ELEMENT_OFFSET.walkHalfWidth, start: cz - GENERATED_ELEMENT_OFFSET.walkHalfWidth, speed: 1.2 + seededIndex(key, 5, 3) * 0.08, pauseSeconds: 3 + seededIndex(key, 3, 13), skinIndex: seededIndex(key, 4, 23), shirtIndex: seededIndex(key, 6, 33), pantsIndex: seededIndex(key, 4, 43) },
      { id: `gen-ped-${key}-ew-b`, axis: "z", fixedCoord: wx, loopStart: cz - GENERATED_ELEMENT_OFFSET.walkHalfWidth, loopEnd: cz + GENERATED_ELEMENT_OFFSET.walkHalfWidth, start: cz + GENERATED_ELEMENT_OFFSET.walkHalfWidth, speed: 1.25 + seededIndex(key, 5, 4) * 0.08, pauseSeconds: 3 + seededIndex(key, 3, 14), skinIndex: seededIndex(key, 4, 24), shirtIndex: seededIndex(key, 6, 34), pantsIndex: seededIndex(key, 4, 44) }
    );
  }

  return out;
}

const GENERATED_TRAFFIC_ELEMENTS = Object.entries(JUNCTION_DIRS).reduce(
  (acc, [key, dirs]) => {
    const { lights, crossings, pedestrians } = buildAxisElements(key, dirs);
    acc.lights.push(...lights);
    acc.crossings.push(...crossings);
    acc.pedestrians.push(...pedestrians);
    return acc;
  },
  { lights: [], crossings: [], pedestrians: [] }
);

// Simple painted turn-lane arrow (shaft + triangular head), used to mark
// the Level 3 / Session 2 turning lanes at the complex J.central
// intersection. rotationY=0 points toward +Z (straight ahead / north);
// rotate ±45° for a diagonal turn-ahead arrow.
function TurnLaneArrow({ x, z, rotationY = 0, color = "white" }) {
  return (
    <group position={[x, 0.03, z]} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.1]}>
        <planeGeometry args={[0.5, 2.4]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={3}
            array={new Float32Array([-0.8, 0.8, 0, 0.8, 0.8, 0, 0, -0.8, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <meshStandardMaterial color={color} side={2} />
      </mesh>
    </group>
  );
}

function VergeTree({ x, z, scale = 25 }) {
  if (isOnRoad(x, z, 4.0)) return null;
  const seed = (x * 13.7 + z * 7.3) % 1;
  const s = scale * (0.85 + Math.abs(seed) * 0.3);
  const rot = seed * Math.PI * 2;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <TreeModel scale={s} castShadow />
    </group>
  );
}

function Road() {
  /* ─── Roundabouts (4 total) ─── */
  const roundabouts = [
    { pos: [0, 800], key: "rb-north" },
    { pos: [0, -800], key: "rb-south" },
    { pos: [600, 250], key: "rb-east" },
    { pos: [-525, -300], key: "rb-west" },
  ];

  /* ─── Connecting Arms between Junctions ─── */
  const arms = [
    // Main Spine (x = 0)
    [junctionEdge(J.north1, "s"), junctionEdge(J.main, "n")],
    [junctionEdge(J.main, "s"), junctionEdge(J.central, "n")],
    [junctionEdge(J.central, "s"), junctionEdge(J.south1, "n")],
    [junctionEdge(J.south1, "s"), junctionEdge(J.south2, "n")],

    // East Boulevards (z = 0, 250, -300, 500, -550)
    [junctionEdge(J.central, "e"), junctionEdge(J.comCentral, "w")],
    [junctionEdge(J.comCentral, "e"), junctionEdge(J.indCentral, "w")],
    [junctionEdge(J.main, "e"), junctionEdge(J.comNorth, "w")],
    [junctionEdge(J.comNorth, "e"), junctionEdge(J.indNorth, "w")],
    [junctionEdge(J.south1, "e"), junctionEdge(J.comSouth, "w")],
    [junctionEdge(J.comSouth, "e"), junctionEdge(J.indSouth, "w")],
    [junctionEdge(J.north1, "e"), junctionEdge(J.comFarNorth, "w")],
    [junctionEdge(J.comFarNorth, "e"), junctionEdge(J.indFarNorth, "w")],
    [junctionEdge(J.south2, "e"), junctionEdge(J.comFarSouth, "w")],
    [junctionEdge(J.comFarSouth, "e"), junctionEdge(J.indFarSouth, "w")],

    // Commercial & Industrial North-South Avenues
    [junctionEdge(J.comFarNorth, "s"), junctionEdge(J.sub6, "n")],
    [junctionEdge(J.sub6, "s"), junctionEdge(J.comNorth, "n")],
    [junctionEdge(J.comNorth, "s"), junctionEdge(J.sub3, "n")],
    [junctionEdge(J.sub3, "s"), junctionEdge(J.comCentral, "n")],
    [junctionEdge(J.comCentral, "s"), junctionEdge(J.sub4, "n")],
    [junctionEdge(J.sub4, "s"), junctionEdge(J.comSouth, "n")],
    [junctionEdge(J.comSouth, "s"), junctionEdge(J.comFarSouth, "n")],

    [junctionEdge(J.indFarNorth, "s"), junctionEdge(J.indNorth, "n")],
    [junctionEdge(J.indNorth, "s"), junctionEdge(J.indCentral, "n")],
    [junctionEdge(J.indCentral, "s"), junctionEdge(J.indSouth, "n")],
    [junctionEdge(J.indSouth, "s"), junctionEdge(J.indFarSouth, "n")],

    // West Boulevards (x = -350, x = -700)
    [junctionEdge(J.central, "w"), junctionEdge(J.resCentral, "e")],
    [junctionEdge(J.resCentral, "w"), junctionEdge(J.westCentral, "e")],
    [junctionEdge(J.main, "w"), junctionEdge(J.resNorth, "e")],
    [junctionEdge(J.resNorth, "w"), junctionEdge(J.westNorth, "e")],
    [junctionEdge(J.south1, "w"), junctionEdge(J.resSouth, "e")],
    [junctionEdge(J.resSouth, "w"), junctionEdge(J.westSouth, "e")],
    [junctionEdge(J.north1, "w"), junctionEdge(J.resFarNorth, "e")],
    [junctionEdge(J.resFarNorth, "w"), junctionEdge(J.westFarNorth, "e")],
    [junctionEdge(J.south2, "w"), junctionEdge(J.resFarSouth, "e")],
    [junctionEdge(J.resFarSouth, "w"), junctionEdge(J.westFarSouth, "e")],

    // Residential & West North-South Avenues
    [junctionEdge(J.resFarNorth, "s"), junctionEdge(J.sub5, "n")],
    [junctionEdge(J.sub5, "s"), junctionEdge(J.resNorth, "n")],
    [junctionEdge(J.resNorth, "s"), junctionEdge(J.sub1, "n")],
    [junctionEdge(J.sub1, "s"), junctionEdge(J.resCentral, "n")],
    [junctionEdge(J.resCentral, "s"), junctionEdge(J.sub2, "n")],
    [junctionEdge(J.sub2, "s"), junctionEdge(J.resSouth, "n")],
    [junctionEdge(J.resSouth, "s"), junctionEdge(J.sub7, "n")],
    [junctionEdge(J.sub7, "s"), junctionEdge(J.resFarSouth, "n")],

    [junctionEdge(J.westFarNorth, "s"), junctionEdge(J.westNorth, "n")],
    [junctionEdge(J.westNorth, "s"), junctionEdge(J.westCentral, "n")],
    [junctionEdge(J.westCentral, "s"), junctionEdge(J.westSouth, "n")],
    [junctionEdge(J.westSouth, "s"), junctionEdge(J.westFarSouth, "n")],

    // Seamless Roundabout connector arms
    [[0, 778], junctionEdge(J.north1, "n")],            // North RB south edge -> North1 junction
    [[0, 822], [0, 988]],                                 // North RB north edge -> Highway
    [[0, -778], junctionEdge(J.south2, "s")],           // South RB north edge -> South2 junction
    [[0, -822], [0, -988]],                               // South RB south edge -> Highway
    [[578, 250], junctionEdge(J.comNorth, "e")],        // East RB west edge -> ComNorth
    [[622, 250], junctionEdge(J.indNorth, "w")],        // East RB east edge -> IndNorth
    [[-503, -300], junctionEdge(J.resSouth, "w")],       // West RB east edge -> ResSouth
    [[-547, -300], junctionEdge(J.westSouth, "e")],      // West RB west edge -> WestSouth

    // Driveways for all 10 Parking Lots
    [[430, 450], [357, 450]],
    [[430, -450], [357, -450]],
    [[-430, -250], [-357, -250]],
    [[-430, 450], [-357, 450]],
    [[825, -200], junctionEdge(J.indCentral, "e")],
    [[825, -600], junctionEdge(J.indFarSouth, "e")],
    [[0, -905], [0, -822]],
    [[0, 905], [0, 822]],
    [[-735, 200], [-707, 200]],
    [[-265, -20], [-343, -20]],
  ];

  return (
    <>
      {/* ═══════════════ 32 INTERSECTIONS & JUNCTIONS ═══════════════ */}
      <Crossroads position={J.main} />
      <Crossroads position={J.central} />
      <Crossroads position={J.south1} />
      <Crossroads position={J.south2} />
      <Crossroads position={J.north1} />

      <Crossroads position={J.comCentral} />
      <Crossroads position={J.comNorth} />
      <Crossroads position={J.comSouth} />
      <Crossroads position={J.comFarNorth} />
      <Crossroads position={J.comFarSouth} />

      <Crossroads position={J.indCentral} />
      <Crossroads position={J.indNorth} />
      <Crossroads position={J.indSouth} />
      <Crossroads position={J.indFarNorth} />
      <Crossroads position={J.indFarSouth} />

      <Crossroads position={J.resCentral} />
      <Crossroads position={J.resNorth} />
      <Crossroads position={J.resSouth} />
      <Crossroads position={J.resFarNorth} />
      <Crossroads position={J.resFarSouth} />

      <Crossroads position={J.westCentral} />
      <Crossroads position={J.westNorth} />
      <Crossroads position={J.westSouth} />
      <Crossroads position={J.westFarNorth} />
      <Crossroads position={J.westFarSouth} />

      <RoadTJunction position={J.sub1} stem="w" />
      <RoadTJunction position={J.sub2} stem="w" />
      <RoadTJunction position={J.sub3} stem="e" />
      <RoadTJunction position={J.sub4} stem="e" />
      <RoadTJunction position={J.sub5} stem="w" />
      <RoadTJunction position={J.sub6} stem="e" />
      <RoadTJunction position={J.sub7} stem="w" />

      {/* ═══════════════ CONNECTING ROAD ARMS ═══════════════ */}
      {arms.map(([from, to], i) => {
        const props = armBetween(from, to);
        if (!props) return null;
        return <RoadArm key={`arm-${i}`} {...props} />;
      })}

      {/* ═══════════════ 4 ROUNDABOUTS ═══════════════ */}
      {roundabouts.map((rb) => (
        <Roundabout key={rb.key} position={rb.pos} outerRadius={22} innerRadius={8} />
      ))}

      {/* ═══════════════ 1 COMPLETE OUTER HIGHWAY LOOP ═══════════════ */}
      {/* North Highway Leg */}
      <Highway position={[-800, 0, 1000]} rotationY={Math.PI / 2} length={1600} width={24} />
      {/* South Highway Leg */}
      <Highway position={[-800, 0, -1000]} rotationY={Math.PI / 2} length={1600} width={24} />
      {/* East Highway Leg */}
      <Highway position={[1000, 0, -800]} rotationY={0} length={1600} width={24} />
      {/* West Highway Leg */}
      <Highway position={[-1000, 0, -800]} rotationY={0} length={1600} width={24} />

      {/* Curved Corners connecting the Highway Outer Ring */}
      <CurvedRoad center={[800, 800]} radius={200} startAngle={0} sweepAngle={Math.PI / 2} width={24} />
      <CurvedRoad center={[800, -800]} radius={200} startAngle={-Math.PI / 2} sweepAngle={Math.PI / 2} width={24} />
      <CurvedRoad center={[-800, -800]} radius={200} startAngle={Math.PI} sweepAngle={Math.PI / 2} width={24} />
      <CurvedRoad center={[-800, 800]} radius={200} startAngle={Math.PI / 2} sweepAngle={Math.PI / 2} width={24} />

      {/* Hill/incline road removed — the north roundabout now connects to
          the highway via the existing flat connector arm at [0,822]-[0,988]
          (see "arms" above), so the route stays fully paved with no gap. */}

      {/* ═══════════════ ZEBRA CROSSINGS ═══════════════ */}
      <ZebraCrossing position={[350, 0, -250]} />
      <ZebraCrossing position={[350, 0, 100]} />
      <ZebraCrossing position={[0, 0, 150]} />
      <ZebraCrossing position={[-350, 0, 0]} />

      {/* Map-wide zebra crossings: one for the north-south road and one
          for the east-west road through every one of the 32 junctions
          (see JUNCTION_DIRS), so every district — not just the Level 1
          / Session 1 corridor above — has crosswalks on its roads. */}
      {GENERATED_TRAFFIC_ELEMENTS.crossings.map((c) => (
        <ZebraCrossing key={`zc-gen-${c.id}`} position={c.position} rotationY={c.rotationY} />
      ))}

      {/* ═══════════════ PEDESTRIANS (crossing at each crosswalk above) ═══════════════ */}
      <Pedestrian id="ped-1" axis="x" fixedCoord={-250} loopStart={342} loopEnd={358} start={342} speed={1.3} pauseSeconds={4} skinIndex={0} shirtIndex={0} pantsIndex={0} />
      <Pedestrian id="ped-2" axis="x" fixedCoord={-250} loopStart={342} loopEnd={358} start={358} speed={1.5} pauseSeconds={4} skinIndex={1} shirtIndex={1} pantsIndex={1} />

      <Pedestrian id="ped-3" axis="x" fixedCoord={100} loopStart={342} loopEnd={358} start={350} speed={1.4} pauseSeconds={4} skinIndex={2} shirtIndex={2} pantsIndex={2} />
      <Pedestrian id="ped-4" axis="x" fixedCoord={100} loopStart={342} loopEnd={358} start={342} speed={1.2} pauseSeconds={4} skinIndex={3} shirtIndex={3} pantsIndex={0} />

      <Pedestrian id="ped-5" axis="x" fixedCoord={150} loopStart={-8} loopEnd={8} start={-8} speed={1.35} pauseSeconds={4} skinIndex={0} shirtIndex={4} pantsIndex={1} />
      <Pedestrian id="ped-6" axis="x" fixedCoord={150} loopStart={-8} loopEnd={8} start={8} speed={1.5} pauseSeconds={4} skinIndex={1} shirtIndex={5} pantsIndex={2} />

      <Pedestrian id="ped-7" axis="x" fixedCoord={0} loopStart={-358} loopEnd={-342} start={-358} speed={1.25} pauseSeconds={4} skinIndex={2} shirtIndex={0} pantsIndex={3} />
      <Pedestrian id="ped-8" axis="x" fixedCoord={0} loopStart={-358} loopEnd={-342} start={-342} speed={1.4} pauseSeconds={4} skinIndex={3} shirtIndex={2} pantsIndex={1} />

      {/* Map-wide pedestrians: a crossing pair at every generated zebra
          crossing above, so every district has people using its
          crosswalks instead of just the one original corridor. */}
      {GENERATED_TRAFFIC_ELEMENTS.pedestrians.map((p) => (
        <Pedestrian
          key={p.id}
          id={p.id}
          axis={p.axis}
          fixedCoord={p.fixedCoord}
          loopStart={p.loopStart}
          loopEnd={p.loopEnd}
          start={p.start}
          speed={p.speed}
          pauseSeconds={p.pauseSeconds}
          skinIndex={p.skinIndex}
          shirtIndex={p.shirtIndex}
          pantsIndex={p.pantsIndex}
        />
      ))}

      {/* ═══════════════ LEVEL 3 / SESSION 2 — "Emergency & Complex Driving" ═══════════════ */}
      {/* The 3-2 spawn (sessionConfig.js, [3.5,0,-80]) drives north toward
          the J.central complex intersection [0,0]. Route, in order:
          1) the emergency shoulder pull-over bay (below), 2) a widened
          turning-lane approach into the central Crossroads, 3) a real
          turn east onto the paved arm toward comCentral. Coordinates here
          must stay in sync with emergencyPulloverLogic.js,
          MiniMap.jsx "3-2", and the finish marker in sessionManager.js. */}

      {/* Emergency shoulder pull-over bay — shortened from the original
          60m strip (z -70 to -10, which overlapped the turning-lane
          widening below) to z -70 to -40, leaving clear separation before
          the intersection approach. */}
      <mesh position={[12, 0.015, -55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 30]} />
        <meshStandardMaterial color="#8b0000" roughness={0.7} />
      </mesh>
      <mesh position={[-12, 0.015, -55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 30]} />
        <meshStandardMaterial color="#8b0000" roughness={0.7} />
      </mesh>

      {/* Dedicated turning-lane pavement widening the approach into the
          complex J.central intersection — kept within isOnRoad's default
          on-road margin (utils.js, HALF_ROAD 7 + margin 2.5 = 9.5) so it
          doesn't trigger a false "OFF ROAD" HUD warning. Right-turn lane
          (east, toward comCentral — the lane this session's route
          actually uses) and a mirrored left-turn lane (west, toward
          resCentral) so the intersection reads as genuinely multi-lane
          rather than just the single-lane-each-way default RoadArm. */}
      <mesh position={[8.2, 0.012, -22.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 31]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} />
      </mesh>
      <mesh position={[-8.2, 0.012, -22.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 31]} />
        <meshStandardMaterial color="#2E2E2E" roughness={0.9} />
      </mesh>
      {/* White dashed lane divider between the through lane and each new
          turn lane (same dashed-segment spacing style as RoadArm.jsx). */}
      {[-32, -20, -8].map((z) => (
        <React.Fragment key={`turnlane-divider-e-${z}`}>
          <mesh position={[7, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.2, 6]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[-7, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.2, 6]} />
            <meshStandardMaterial color="white" />
          </mesh>
        </React.Fragment>
      ))}
      {/* Turn-lane arrow markings — right-turn arrow (this session's
          route) and a mirrored left-turn arrow, painted on the new lanes
          just before the stop line. */}
      <TurnLaneArrow x={8.2} z={-14} rotationY={Math.PI / 4} />
      <TurnLaneArrow x={-8.2} z={-14} rotationY={-Math.PI / 4} />

      {/* ═══════════════ MERGE LANES & U-TURNS ═══════════════ */}
      <MergeLane position={[600, 0, 750]} rotationY={Math.PI / 4} length={80} />
      <MergeLane position={[-600, 0, 750]} rotationY={-Math.PI / 4} length={80} />
      <MergeLane position={[600, 0, -750]} rotationY={(3 * Math.PI) / 4} length={80} />
      <MergeLane position={[-600, 0, -750]} rotationY={(-3 * Math.PI) / 4} length={80} />

      {/* ═══════════════ LEVEL 3 / SESSION 1 — "Highway & Merging Route" spur ═══════════════ */}
      {/* The 3-1 spawn (sessionConfig.js, [600,0,750] rotY=45°) sits at the
          center of the MergeLane above, which only physically extends 40m
          ahead. Previously nothing continued past that point toward any
          highway, leaving the merge lane a dead end. This adds the actual
          highway the player merges onto: a short diagonal lead-in
          continuing the merge heading (finishes the acceleration out of
          the taper), then a real turn onto an east-west highway stretch
          that carries higher-speed traffic (OtherVehicle pairs below).
          Coordinates matter for isOnRoad's L3S1 checks in utils.js,
          MiniMap.jsx "3-1", and the finish marker in sessionManager.js —
          keep all four in sync if this geometry changes. */}
      <Highway position={[628.28, 0, 778.28]} rotationY={Math.PI / 4} length={80} width={24} />
      <Highway position={[684.85, 0, 834.85]} rotationY={Math.PI / 2} length={330} width={24} />

      {/* Higher-speed highway traffic on the 3-1 stretch — same fixed-lane
          OtherVehicle pattern used elsewhere in this file, just faster
          (matches signLogic.js's "Outer Highway Ring" 130 km/h zone,
          which covers this whole area). */}
      <OtherVehicle axis="x" fixedCoord={840.85} start={720} loopStart={680} loopEnd={1020} speed={24} rotationY={Math.PI / 2} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="x" fixedCoord={840.85} start={950} loopStart={680} loopEnd={1020} speed={20} rotationY={Math.PI / 2} modelPath="/models/truck.glb" scale={0.02} />
      <OtherVehicle axis="x" fixedCoord={828.85} start={980} loopStart={1020} loopEnd={680} speed={-22} rotationY={-Math.PI / 2} modelPath="/models/vehicles.glb" scale={0.02} />

      <UTurnSection position={[0, 0, -420]} rotationY={0} />
      <UTurnSection position={[350, 0, 380]} rotationY={Math.PI / 2} />
      <UTurnSection position={[-350, 0, -420]} rotationY={-Math.PI / 2} />

      {/* ═══════════════ 10 PARKING AREAS ═══════════════ */}
      <ParkingLot position={[450, 0, 450]} rotationY={0} rows={4} cols={8} />
      <ParkingLot position={[450, 0, -450]} rotationY={Math.PI / 2} rows={3} cols={7} />
      <ParkingLot position={[-450, 0, -250]} rotationY={0} rows={3} cols={6} />
      <ParkingLot position={[-450, 0, 450]} rotationY={Math.PI / 2} rows={4} cols={6} />
      <ParkingLot position={[850, 0, -200]} rotationY={0} rows={5} cols={10} />
      <ParkingLot position={[850, 0, -600]} rotationY={Math.PI / 2} rows={4} cols={8} />
      <ParkingLot position={[0, 0, -920]} rotationY={0} rows={3} cols={8} />
      <ParkingLot position={[0, 0, 920]} rotationY={Math.PI} rows={3} cols={8} />
      <ParkingLot position={[-750, 0, 200]} rotationY={Math.PI / 2} rows={3} cols={5} />
      <ParkingLot position={[-250, 0, -20]} rotationY={0} rows={3} cols={6} />

      {/* ═══════════════ TRAFFIC LIGHTS ═══════════════ */}
      {/* tl-main-1 (Level 1 / Session 1 corridor): car spawns at z=80 and
          drives toward +Z, so the lamp face must point back toward -Z
          (toward the approaching car) rather than away from it. */}
      <TrafficLight position={[-8, 0, 240]} rotationY={Math.PI} />
      <TrafficLight position={[343, 0, 240]} rotationY={Math.PI / 2} />
      <TrafficLight position={[-7, 0, -107]} rotationY={0} />
      <TrafficLight position={[693, 0, 240]} rotationY={Math.PI / 2} />
      <TrafficLight position={[-343, 0, 240]} rotationY={-Math.PI / 2} />
      <TrafficLight position={[343, 0, -290]} rotationY={Math.PI / 2} />
      {/* tl-l1s3-1 (Level 1 / Session 3 "Parking & Combined Route"): car
          spawns at z=480 and drives toward -Z into the parking lot aisle,
          so — same rule as tl-main-1 — the lamp face must point back toward
          +Z (toward the approaching car / cockpit) rather than away from it. */}
      <TrafficLight position={[430, 0, 460]} rotationY={0} />

      {/* Map-wide traffic lights: one for the north-south road and one
          for the east-west road through every one of the 32 junctions
          (see JUNCTION_DIRS), so every district gets signal coverage
          instead of just the corridor above. These render without the
          dynamic point lights (withPointLight=false) — the emissive
          bulb faces still read the current color clearly — so adding
          dozens of signals across the map doesn't stack up real-time
          lights scene-wide. */}
      {GENERATED_TRAFFIC_ELEMENTS.lights.map((l) => (
        <TrafficLight key={`tl-gen-${l.id}`} position={l.position} rotationY={l.rotationY} withPointLight={false} />
      ))}

      {/* ═══════════════ BUILDING ROWS Populating Every District ═══════════════ */}
      {/* Commercial Downtown District (x = 350) */}
      <BuildingRow start={[350, -500]} end={[350, 450]} offset={192} spacing={240} scale={26} side="both" />
      <BuildingRow start={[700, -500]} end={[700, 450]} offset={208} spacing={260} scale={30} side="both" />

      {/* Central Spine Avenue (x = 0) */}
      <BuildingRow start={[0, -500]} end={[0, 450]} offset={170} spacing={200} scale={18} side="both" />

      {/* Residential Neighborhood District (x = -350) */}
      <BuildingRow start={[-350, -500]} end={[-350, 450]} offset={168} spacing={200} scale={16} side="both" />
      <BuildingRow start={[-700, -500]} end={[-700, 450]} offset={168} spacing={200} scale={14.4} side="both" />

      {/* East-West Cross Boulevards */}
      <BuildingRow start={[-700, 250]} end={[700, 250]} offset={160} spacing={220} scale={20} side="right" />
      <BuildingRow start={[-700, -300]} end={[700, -300]} offset={160} spacing={220} scale={20} side="left" />
      <BuildingRow start={[-700, 500]} end={[700, 500]} offset={168} spacing={240} scale={22} side="right" />
      <BuildingRow start={[-700, -550]} end={[700, -550]} offset={168} spacing={240} scale={22} side="left" />
      <BuildingRow start={[-700, 0]} end={[700, 0]} offset={160} spacing={220} scale={20} side="both" />

      {/* Outer Highway Loop — buildings on the outside edge, all the way around */}
      <BuildingRow start={[-800, 1000]} end={[800, 1000]} offset={90} spacing={200} scale={20} side="left" />
      <BuildingRow start={[-800, -1000]} end={[800, -1000]} offset={90} spacing={200} scale={20} side="right" />
      <BuildingRow start={[1000, -800]} end={[1000, 800]} offset={90} spacing={200} scale={20} side="right" />
      <BuildingRow start={[-1000, -800]} end={[-1000, 800]} offset={90} spacing={200} scale={20} side="left" />
      {[-650, -550, -450, -250, -150, 150, 250, 450, 550, 650].map((x) =>
        [-400, -200, 200, 400].map((z) => (
          <VergeTree key={`vt-${x}-${z}`} x={x} z={z} scale={28} />
        ))
      )}

      {/* ═══════════════ PARKED & NPC TRAFFIC ═══════════════ */}
      {/* Main Spine Vehicles */}
      <OtherVehicle axis="z" fixedCoord={3.5} start={-150} loopStart={-400} loopEnd={400} speed={14} rotationY={0} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={3.5} start={30} loopStart={-400} loopEnd={400} speed={8} rotationY={0} modelPath="/models/truck.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={-3.5} start={200} loopStart={400} loopEnd={-400} speed={-12} rotationY={Math.PI} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={-3.5} start={-50} loopStart={400} loopEnd={-400} speed={-7} rotationY={Math.PI} modelPath="/models/truck.glb" scale={0.02} />

      {/* Commercial Avenue NPC Vehicles */}
      <OtherVehicle axis="z" fixedCoord={353.5} start={-200} loopStart={-500} loopEnd={500} speed={15} rotationY={0} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={346.5} start={100} loopStart={500} loopEnd={-500} speed={-14} rotationY={Math.PI} modelPath="/models/vehicles.glb" scale={0.02} />

      {/* Industrial Freight Trucks */}
      <OtherVehicle axis="z" fixedCoord={703.5} start={-300} loopStart={-550} loopEnd={550} speed={10} rotationY={0} modelPath="/models/truck.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={696.5} start={250} loopStart={550} loopEnd={-550} speed={-10} rotationY={Math.PI} modelPath="/models/truck.glb" scale={0.02} />

      {/* Residential Neighborhood Cars */}
      <OtherVehicle axis="z" fixedCoord={-346.5} start={-100} loopStart={-450} loopEnd={450} speed={10} rotationY={0} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="z" fixedCoord={-353.5} start={150} loopStart={450} loopEnd={-450} speed={-9} rotationY={Math.PI} modelPath="/models/vehicles.glb" scale={0.02} />

      {/* East-West Cross Boulevard Traffic */}
      <OtherVehicle axis="x" fixedCoord={253.5} start={50} loopStart={-650} loopEnd={650} speed={13} rotationY={Math.PI / 2} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="x" fixedCoord={246.5} start={-50} loopStart={650} loopEnd={-650} speed={-11} rotationY={-Math.PI / 2} modelPath="/models/truck.glb" scale={0.02} />
      <OtherVehicle axis="x" fixedCoord={-296.5} start={-200} loopStart={-650} loopEnd={650} speed={12} rotationY={Math.PI / 2} modelPath="/models/vehicles.glb" scale={0.02} />
      <OtherVehicle axis="x" fixedCoord={-303.5} start={300} loopStart={650} loopEnd={-650} speed={-10} rotationY={-Math.PI / 2} modelPath="/models/vehicles.glb" scale={0.02} />

      {/* Parked Vehicles in Parking Lots */}
      <BuildingModel modelPath="/models/vehicles.glb" position={[435, 0, 430]} rotation={[0, Math.PI / 2, 0]} scale={0.025} />
      <BuildingModel modelPath="/models/truck.glb" position={[465, 0, 430]} rotation={[0, Math.PI / 2, 0]} scale={0.025} />
      <BuildingModel modelPath="/models/vehicles.glb" position={[835, 0, -220]} rotation={[0, 0, 0]} scale={0.025} />
      <BuildingModel modelPath="/models/truck.glb" position={[865, 0, -220]} rotation={[0, 0, 0]} scale={0.025} />
      <BuildingModel modelPath="/models/vehicles.glb" position={[-435, 0, -270]} rotation={[0, Math.PI, 0]} scale={0.025} />
    </>
  );
}

// Road takes no props and its entire layout is static — memoize it so the
// HUD's ~20fps state ticks (which re-render the whole <Game/> tree) don't
// force this very large static piece of geometry to re-render every frame.
export default memo(Road);
