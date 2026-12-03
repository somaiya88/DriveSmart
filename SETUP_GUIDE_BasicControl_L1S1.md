# Level 1 (Sessions 1, 2 & 3) + Pedestrians + Bug Fixes — Setup Guide

## New files
- `components/drive-simulator/simulator/gameplay/basicControlLogic.js`
  Rule engine: engine-start check, lane departure, sudden steering, timeout,
  and (Session 1 only) collision + wrong-way + overspeed-to-target-band.
  Also holds `LEVEL1_SESSION_CONFIG` (per-session speed cap & time limit).
- `components/drive-simulator/simulator/BasicControlReport.jsx`
  End-screen: rule checklist (checked/broken), final score, PASSED/FAILED.
  Used for all of Level 1 (Sessions 1, 2, 3).
- `components/drive-simulator/simulator/Pedestrian.jsx`
  Procedural low-poly pedestrian (no external model needed) with a walking
  animation; ping-pongs across a crosswalk and pauses at each curb.

## Modified files
- `gameplay/carController.js` — added optional `steeringInput` field (backward compatible).
- `gameplay/sessionManager.js` — Session 1 has its own dedicated rule branch
  (traffic lights/signs are visual-only, no scoring). Sessions 2 & 3 keep
  their original rules (one-way/no-entry, parking) and now ALSO get the
  engine-start/lane/steering/timeout layer on top. `getState()` now exposes
  `isLevel1` (Sessions 1-3) vs `isBasicControl` (Session 1 only) and builds
  a per-session rule checklist.
- `Car.jsx` — engine-start gate and per-session speed cap now apply to all
  of Level 1 (was Session 1 only). **Also fixes a real bug**: throttle/brake
  were being applied at full strength any time the pedal was pressed at all,
  ignoring how far it was pressed — now scaled properly by pedal position
  (`controls.throttle` / `controls.brake`, 0–1). This is very likely why your
  hardware pedal was jumping straight to 70–100+ km/h on a light tap.
- `DrivingHUD.jsx` — Start Engine button, target-speed badge, countdown timer
  and the new end-of-session report now apply across Sessions 1, 2 and 3.
- `TrafficLight.jsx` — **fixes a real bug**: the red/yellow/green bulbs were
  single-sided planes facing away from an approaching driver, so you'd only
  ever see the dark housing, never the lit color. Bulbs are now double-sided
  and larger, plus a small colored point light was added so the active color
  is visible from a distance too.
- `Road.jsx` — added 8 pedestrians (2 per existing crosswalk) crossing the
  four zebra crossings already in the map.

## Level 1 speed caps & time limits
| Session | Max speed | Max reverse | Time limit |
|---|---|---|---|
| 1 (Basic Control) | 40 km/h | 18 km/h | 3:30 |
| 2 (One-Way & Rules) | 40 km/h | 18 km/h | 4:00 |
| 3 (Parking) | 28 km/h | 15 km/h | 2:30 |

## Pedestrians
No download needed — built entirely from Three.js primitive shapes, so
there's nothing to source or license. They currently walk back and forth
across the 4 existing crosswalks and are visual only (not yet wired into
collision scoring — say the word if you want that added too, e.g. a "hit
a pedestrian" penalty).

## Known scope limits (please read)
- Collision detection is only implemented for Session 1, using a short list
  of known static object positions (streetlights, sign posts) as proxies —
  not full mesh-accurate collision. I deliberately did NOT add collision
  detection to Sessions 2/3 because I don't have verified obstacle
  coordinates there, and guessing could create unfair false penalties.
- Pedestrian-vehicle collision is not scored yet (visual only, see above).

## How to run
```bash
npm install       # node_modules was excluded from this zip to keep it small
npm run dev        # or: npm run build && npm start
```

## Verified
All touched files were parsed with @babel/parser (JS/JSX) — no syntax
errors. A full `next build` couldn't run in this sandbox (needs to
download the SWC binary, blocked by network policy here) — please run
`npm run build` once locally before submitting, just as a final check.
