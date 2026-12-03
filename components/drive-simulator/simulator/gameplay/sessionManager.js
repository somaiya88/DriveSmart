// src/simulator/gameplay/sessionManager.js
import { getSessionSpawnConfig } from "../sessionConfig";
import { carController } from "./carController";
import { trafficSignalLogic } from "./trafficSignalLogic";
import { signLogic } from "./signLogic";
import { drivingRules } from "./drivingRules";
import { parkingLogic } from "./parkingLogic";
import { pedestrianLogic } from "./pedestrianLogic";
import { overtakingLogic } from "./overtakingLogic";
import { hillRoundaboutLogic } from "./hillRoundaboutLogic";
import { highwayMergeLogic } from "./highwayMergeLogic";
import { emergencyPulloverLogic } from "./emergencyPulloverLogic";
import { basicControlLogic, MAX_SESSION_SECONDS, LEVEL1_SESSION_CONFIG } from "./basicControlLogic";
import { setEnvironment, resetEnvironment } from "../environment/environmentController";
import { getAllPedestrianPositions } from "./pedestrianTracker";

// TEST mode scoring constants (per spec: start at 0, +5 per correctly
// followed rule/action, pass at 80+ when reaching the Highway Ending Point).
const TEST_MODE_PASS_SCORE = 80;
const TEST_MODE_REWARD_POINTS = 5;
const TEST_MODE_CLEAN_INTERVAL_SEC = 8; // how often sustained-compliance rules (lane/speed) can re-award

// Every Practice session AND the Test now complete purely by distance
// driven — the car must cover 1,500m (odometer, not straight-line distance
// to any fixed point) before the session ends and the feedback report
// shows. There is no more roadmap "ending point" to reach.
const SESSION_DISTANCE_METERS = 1500;

export class SessionManager {
  constructor() {
    this.levelId = 1;
    this.sessionNumber = 1;
    this.score = 100;
    this.status = "IN_PROGRESS"; // IN_PROGRESS | COMPLETED | FAILED
    this.violations = [];
    this.notifications = [];
    this.finishMarker = [0, 0, 0];
    this.finishRadius = 15;
    this.objectives = [];
    // Level 3 / Session 3 weather-phase tracking only — not scoring, not
    // an objective, just internal bookkeeping so update() only calls
    // setEnvironment() when the phase actually changes.
    this.env33Phase = null;
    // TEST mode only: zone/timer bookkeeping for the +5 positive-scoring
    // system and the "once you've crossed 80, don't fall back under it"
    // continuous threshold check. Unused (and harmless) for every other
    // level/session.
    this.testZoneState = this.buildFreshTestZoneState();
    // Stats tracking for backend history/progress reporting only —
    // does not affect scoring or gameplay in any way.
    this.startedAt = Date.now();
    this.maxSpeedKmh = 0;
    this.speedSampleSum = 0;
    this.speedSampleCount = 0;
    // Odometer: total distance actually driven this session (sum of
    // frame-to-frame movement, not straight-line distance to any point).
    // This — not any fixed finish point — is what ends the session.
    this.distanceDriven = 0;
    this.lastOdometerPos = null;
  }

  buildFreshTestZoneState() {
    return {
      stopSigns: new Map(), // zoneId -> { inside, violated }
      signals: new Map(), // lightId -> { inside, violated }
      oneWay: { inside: false, violated: false },
      pedestrian: { inside: false, violated: false },
      laneCleanTimer: 0,
      speedCleanTimer: 0,
      passedThreshold80: false,
    };
  }

  initSession(levelId, sessionNumber) {
    this.levelId = levelId;
    this.sessionNumber = sessionNumber;
    // TEST mode ("Full Driving Assessment") starts from 0 and is built up
    // entirely through +5 rewards for correctly followed rules/actions.
    // Every other level/session keeps the existing "start at 100, lose
    // points on violations" model, unchanged.
    this.score = levelId === "test" ? 0 : 100;
    this.status = "IN_PROGRESS";
    this.violations = [];
    this.notifications = [];
    this.testZoneState = this.buildFreshTestZoneState();
    this.startedAt = Date.now();
    this.maxSpeedKmh = 0;
    this.speedSampleSum = 0;
    this.speedSampleCount = 0;
    this.distanceDriven = 0;
    this.lastOdometerPos = null;
    parkingLogic.reset();
    basicControlLogic.reset();
    pedestrianLogic.reset();
    overtakingLogic.reset();
    hillRoundaboutLogic.reset();
    highwayMergeLogic.reset();
    emergencyPulloverLogic.reset();
    // Test mode has no "Start Engine" gate in the UI (see DrivingHUD.jsx),
    // so basicControlLogic's engine-gated checks would otherwise never run.
    // Not currently relied on for lane discipline (that's handled by our
    // own dedicated timer below), but keeps the flag consistent/truthy.
    if (levelId === "test") basicControlLogic.engineStarted = true;

    const config = getSessionSpawnConfig(levelId, sessionNumber);

    // Setup Session Objectives & Finish Markers
    if (levelId === 1 && sessionNumber === 1) {
      // "Basic Control" — traffic lights/signs are visual-only here (no scoring).
      this.finishMarker = [3.5, 0, 480];
      this.objectives = [
        { id: "obj-engine", text: "Start the engine correctly", done: false },
        { id: "obj-lane", text: "Stay within your lane", done: false },
        { id: "obj-collision", text: "Avoid collisions", done: false },
        { id: "obj-speed", text: "Maintain the target speed of 80 km/h", done: false },
        { id: "obj-direction", text: "Drive in the correct direction", done: false },
        { id: "obj-steering", text: "Steer smoothly, no sudden jerks", done: false },
        { id: "obj-signal", text: "Obey traffic signals (no red-light running)", done: false },
        { id: "obj-finish", text: "Drive 1500m within the time limit", done: false },
      ];
    } else if (levelId === 1 && sessionNumber === 2) {
      // Route: south through the one-way loop, past the no-entry checkpoint,
      // then a real turn east onto the boulevard at the resCentral
      // intersection (x=-350, z=0) to reach the finish — not a straight
      // shot down the same avenue. Total ~440m (320m south + 120m east)
      // for a ~1 minute drive at the 20-30 km/h target speed.
      this.finishMarker = [-230, 0, 0];
      this.objectives = [
        { id: "obj-engine", text: "Start the engine correctly", done: false },
        { id: "obj-lane", text: "Stay within your lane", done: false },
        { id: "obj-steering", text: "Steer smoothly, no sudden jerks", done: false },
        { id: "obj-oneway", text: "Follow One-Way Loop direction", done: false },
        { id: "obj-noentry", text: "Avoid No-Entry exit lanes", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 1 && sessionNumber === 3) {
      this.finishMarker = [445, 0, 435];
      this.objectives = [
        { id: "obj-engine", text: "Start the engine correctly", done: false },
        { id: "obj-lane", text: "Stay within your lane", done: false },
        { id: "obj-steering", text: "Steer smoothly, no sudden jerks", done: false },
        { id: "obj-rules", text: "Obey Level 1 road & Yield rules", done: false },
        { id: "obj-stall", text: "Enter designated Parking Stall", done: false },
        { id: "obj-hold", text: "Hold stationary aligned park for 1.5s", done: false },
      ];
    } else if (levelId === 2 && sessionNumber === 1) {
      // Route: north along the comCentral avenue (x~350) past the zebra
      // crossing at [350,-250], then a real turn east onto the comCentral
      // intersection's arm (real pavement runs comCentral[350,0] ->
      // indCentral[700,0]) to a fixed finish. The old formula
      // (spawnZ + 400 => z=50) wasn't on any real road — fixed here.
      // ~350m north + ~97m east = ~447m, ~1 min at 20-30 km/h.
      this.finishMarker = [450, 0, 0];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-pedestrian", text: "Do not hit any pedestrians", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 2 && sessionNumber === 2) {
      // overtakingLogic.js hardcodes its overtake zone (z=-370 to -200) and
      // expects the finish near z=-50, matching spawn z=-450 + 400. But the
      // old formula's "+50" x-offset (753.5) is NOT on the real road — the
      // avenue here is centered at x=700-703.5 (see ROAD_CENTER_X in
      // overtakingLogic.js). Fixed to stay on the real pavement centerline.
      this.finishMarker = [700, 0, -50];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-overtake", text: "Safely overtake the slow vehicle ahead", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 2 && sessionNumber === 3) {
      // Fixed finish point on the highway pavement past the roundabout,
      // not the generic spawn+offset formula — that formula landed off any
      // real road here. z=1000 is dead-center of the north highway strip
      // (Road.jsx Highway leg at [-800,0,1000]). See MiniMap.jsx "2-3" for
      // the route. (The hill/incline that previously sat between the
      // roundabout and this finish has been removed from the roadmap —
      // Road.jsx — so the run from roundabout to finish is flat.)
      this.finishMarker = [0, 0, 1000];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-lane", text: "Stay within your lane (combined review)", done: false },
        { id: "obj-roundabout", text: "Yield and navigate the roundabout safely", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 3 && sessionNumber === 1) {
      // Route: merge-lane spawn (sessionConfig.js "3-1", [600,0,750]) along
      // the tapered acceleration lane, then a diagonal lead-in and a real
      // turn onto an east-west highway stretch carrying higher-speed
      // traffic (Road.jsx: MergeLane + two Highway pieces + OtherVehicle
      // axis="x" pairs). Fixed finish on that highway stretch. ~450m total
      // (40m remaining merge lane + 80m lead-in + up to 330m highway),
      // matching the ~400-450m target used by every other session — though
      // the highway's target merge speed (highwayMergeLogic.js,
      // HIGHWAY_MERGE_TARGET_KMH=55) is well above Level 1/2's 20-30 km/h
      // target, so a clean run covers it in well under a minute. See
      // MiniMap.jsx "3-1" for the exact waypoints.
      this.finishMarker = [995, 0, 835];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-merge", text: "Merge onto the highway at highway speed (55+ km/h)", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 3 && sessionNumber === 2) {
      // Route: north from the 3-2 spawn (sessionConfig.js, [3.5,0,-80])
      // along the central spine, through the marked emergency shoulder
      // bay (Road.jsx "EMERGENCY PULL-OVER ROUTE", z -70 to -40), then
      // through the widened complex intersection at J.central [0,0]
      // (Road.jsx turning-lane pavement + arrow markings), turning east
      // onto the real paved arm toward comCentral [350,0,0], ending at a
      // fixed finish just short of that junction. ~420m total, matching
      // the ~400-450m / ~1 min-at-target-speed target used by every other
      // session. See MiniMap.jsx "3-2" for the exact waypoints.
      this.finishMarker = [345, 0, 0];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-pullover", text: "Pull over into the emergency shoulder and hold", done: false },
        { id: "obj-intersection", text: "Clear the complex intersection's turning lanes safely", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === 3 && sessionNumber === 3) {
      // ... (existing 3-3 block above)
      this.finishMarker = [-1000, 0, -180];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-lane", text: "Stay within your lane (combined review)", done: false },
        { id: "obj-rules", text: "Obey all traffic signals, signs & road rules", done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    } else if (levelId === "test") {
      // ── TEST MODE ──────────────────────────────────────────────────────────
      // Finish Trigger Zone: Level 3 Highway north end / rest-stop area.
      // The North Highway Leg (Road.jsx) runs at z=1000; the ParkingLot at
      // [0,920] and the roundabout arm connects at z=988/1000. We place the
      // trigger at [0, 0, 1000] (same as L2S3 finish) — deep enough into the
      // highway that the car must actually drive through the entire map.
      this.finishMarker = [0, 0, 1000];
      // Larger trigger radius for the test so a near-stop in the toll-plaza
      // area is caught reliably even if the car doesn't thread dead-center.
      this.finishRadius = 25;
      this.objectives = [
        { id: "obj-traffic", text: "Obey all traffic signals & stop signs", done: false },
        { id: "obj-lane",    text: "Stay within your lane throughout", done: false },
        { id: "obj-speed",   text: "Respect posted speed limits", done: false },
        { id: "obj-ped",     text: "Do not hit any pedestrians", done: false },
        { id: "obj-wrongway",text: "Drive in the correct direction", done: false },
        { id: "obj-finish",  text: "Complete the 1500m test drive", done: false },
      ];
    } else {
      // Level 2 & 3 default finish markers
      this.finishMarker = [config.spawnPoint[0] + 50, 0, config.spawnPoint[2] + 400];
      this.objectives = [
        { id: "obj-drive", text: `Complete ${config.name}`, done: false },
        { id: "obj-finish", text: "Drive 1500m to complete the session", done: false },
      ];
    }

    // Level 3 / Session 3 weather: reset phase tracking every time a
    // session starts. For 3-3 itself, capture the straight-line
    // spawn-to-finish distance so update() (section 3h below) can turn
    // live progress into a 0..1 fraction driving the Fog -> Rain ->
    // Night+Rain phases. For every other session, force the environment
    // back to "clear" so weather from a previous 3-3 run can never leak
    // in — this is on top of the reset already fired when 3-3 itself
    // ends (see the end of update() below) and when Car.jsx tears down
    // the previous session on unmount, so it holds even if a session
    // starts through some other path.
    this.env33Phase = null;
    if (levelId !== 3 || sessionNumber !== 3) {
      resetEnvironment();
    }
  }

  update(delta) {
    if (this.status !== "IN_PROGRESS") return;

    const carState = carController.getState();
    const [cx, cy, cz] = carState.position;

    // Odometer: accumulate actual distance driven since last frame. Guarded
    // against a one-frame teleport (e.g. session just spawned/reset) so a
    // single huge jump can't fast-forward the 1,500m target.
    if (this.lastOdometerPos) {
      const stepDist = Math.hypot(cx - this.lastOdometerPos[0], cz - this.lastOdometerPos[2]);
      if (stepDist < 50) this.distanceDriven += stepDist;
    }
    this.lastOdometerPos = [cx, cy, cz];

    // Stats tracking for backend history/progress reporting only.
    if (typeof carState.speedKmh === "number") {
      if (carState.speedKmh > this.maxSpeedKmh) this.maxSpeedKmh = carState.speedKmh;
      this.speedSampleSum += carState.speedKmh;
      this.speedSampleCount += 1;
    }

    // --- Level 1 / Session 1 ("Basic Control") uses its own dedicated rule
    // engine. Traffic lights/signs stay visual-only (no scoring) for this
    // session, so trafficSignalLogic/signLogic/drivingRules are skipped here
    // on purpose — they still run normally for every other session below.
    if (this.levelId === 1 && this.sessionNumber === 1) {
      const violations = basicControlLogic.checkCompliance(carState, delta);
      violations.forEach((v) => this.addViolation(v));

      if (violations.some((v) => v.type === "TIMEOUT")) {
        this.status = "FAILED";
        this.addNotification("Session Failed", "Time ran out before reaching the finish line.", "danger");
      }

      this.setObjectiveDone("obj-engine", basicControlLogic.engineStarted);
      if (!this.violations.some((v) => v.type === "OFF_LANE")) this.setObjectiveDone("obj-lane", true);
      if (!this.violations.some((v) => v.type === "COLLISION")) this.setObjectiveDone("obj-collision", true);
      if (!this.violations.some((v) => v.type === "OVERSPEED")) this.setObjectiveDone("obj-speed", true);
      if (!this.violations.some((v) => v.type === "WRONG_WAY")) this.setObjectiveDone("obj-direction", true);
      if (!this.violations.some((v) => v.type === "SUDDEN_STEER")) this.setObjectiveDone("obj-steering", true);
      if (!this.violations.some((v) => v.type === "RED_LIGHT")) this.setObjectiveDone("obj-signal", true);

      if (this.distanceDriven >= SESSION_DISTANCE_METERS && this.status === "IN_PROGRESS") {
        this.setObjectiveDone("obj-finish", true);
        this.status = "COMPLETED";
        this.addNotification("Session Completed!", "You have driven 1500m — session complete!", "success");
      }

      // Age notifications, then stop — the shared logic below is for other sessions only.
      this.notifications = this.notifications.filter((n) => {
        n.timer -= delta;
        return n.timer > 0;
      });
      return;
    }

    // 1. Evaluate Traffic Signal Violations
    const signalViolations = trafficSignalLogic.checkCompliance(carState, delta);
    signalViolations.forEach((v) => this.addViolation(v));

    // 2. Evaluate Sign & Speed Limit Violations
    const signViolations = signLogic.checkCompliance(carState, delta);
    signViolations.forEach((v) => this.addViolation(v));

    // 3. Evaluate One-Way & Driving Rules
    const ruleViolations = drivingRules.checkCompliance(carState, delta);
    ruleViolations.forEach((v) => this.addViolation(v));

    // 3a. Evaluate Pedestrian Hits (Level 2 / Session 1's zebra crossings,
    // and anywhere else pedestrians are present, since this is driven by
    // live pedestrian positions rather than hardcoded per-session zones)
    const pedestrianViolations = pedestrianLogic.checkCompliance(carState, delta);
    pedestrianViolations.forEach((v) => this.addViolation(v));

    if (this.levelId === 2 && this.sessionNumber === 1) {
      if (!this.violations.some((v) => v.type === "PEDESTRIAN_HIT")) {
        this.setObjectiveDone("obj-pedestrian", true);
      }
      // Game-over: hitting a pedestrian ONE time fails the session
      // immediately, same pattern as the TIMEOUT fail above. The point
      // penalty from pedestrianLogic still applies via addViolation() above
      // — this just also ends the session on top of that.
      if (pedestrianViolations.length > 0) {
        this.status = "FAILED";
        this.addNotification("Session Failed", "You hit a pedestrian.", "danger");
      }
    }

    // 3b-TEST. TEST mode: update ALL cross-level objectives from the shared
    // engines that already ran above (signal/sign/rules/ped), then check the
    // dedicated speed=0 stop condition at the highway trigger zone.
    if (this.levelId === "test") {
      if (!this.violations.some((v) => v.type === "RED_LIGHT" || v.type === "STOP_SIGN"))
        this.setObjectiveDone("obj-traffic", true);
      if (!this.violations.some((v) => v.type === "OFF_LANE"))
        this.setObjectiveDone("obj-lane", true);
      if (!this.violations.some((v) => v.type === "OVERSPEED"))
        this.setObjectiveDone("obj-speed", true);
      if (!this.violations.some((v) => v.type === "PEDESTRIAN_HIT"))
        this.setObjectiveDone("obj-ped", true);
      if (!this.violations.some((v) => v.type === "WRONG_WAY" || v.type === "NO_ENTRY"))
        this.setObjectiveDone("obj-wrongway", true);

      // ── +5 POSITIVE SCORING: reward every correctly followed traffic
      // rule/action (stop signs, red lights, one-way direction, lane
      // discipline, zebra crossings, speed limits), on top of the
      // violation detectors that already ran above. ──
      this.evaluateTestPositiveScoring(carState, delta, {
        signalViolations,
        signViolations,
        ruleViolations,
        pedestrianViolations,
      });

      // Fail on pedestrian hit (same policy as L2S1)
      if (pedestrianViolations.length > 0) {
        this.status = "FAILED";
        this.addNotification("Test Failed", "You hit a pedestrian. Test terminated.", "danger");
      }

      // ── Continuous 80-point threshold: once the score has reached the
      // pass mark, dropping back below it (via a violation) fails the
      // test immediately rather than waiting for the finish line. ──
      if (this.status === "IN_PROGRESS") {
        if (this.score >= TEST_MODE_PASS_SCORE) {
          this.testZoneState.passedThreshold80 = true;
        } else if (this.testZoneState.passedThreshold80) {
          this.status = "FAILED";
          this.addNotification(
            "Test Failed",
            `Your score dropped below the ${TEST_MODE_PASS_SCORE}-point passing threshold. Final score: ${this.score}.`,
            "danger"
          );
        }
      }

      // Test completes once 1,500m has been driven — no fixed endpoint or
      // full-stop requirement anymore.
      if (this.distanceDriven >= SESSION_DISTANCE_METERS && this.status === "IN_PROGRESS") {
        this.setObjectiveDone("obj-finish", true);
        if (this.score >= TEST_MODE_PASS_SCORE) {
          this.status = "COMPLETED";
          this.addNotification(
            "Test Complete — PASSED!",
            `You completed the 1500m test drive with a score of ${this.score}. Test finished!`,
            "success"
          );
        } else {
          this.status = "FAILED";
          this.addNotification(
            "Test Complete — FAILED",
            `You completed the 1500m test drive, but your score (${this.score}) is below the ${TEST_MODE_PASS_SCORE}-point passing threshold.`,
            "danger"
          );
        }
      }
    }

    // 3c. Level 2 / Session 2 ("Safe Overtaking Route"): lane-change based
    // overtake check on the slow-traffic straight avenue. Scoped to this
    // session only so it can't affect any other route that happens to
    // cross similar coordinates.
    if (this.levelId === 2 && this.sessionNumber === 2) {
      const overtakingViolations = overtakingLogic.checkCompliance(carState, delta);
      overtakingViolations.forEach((v) => this.addViolation(v));

      if (overtakingLogic.getOvertakeCompleted()) {
        this.setObjectiveDone("obj-overtake", true);
      }
    }

    // 3d. Level 2 / Session 3 ("Roundabout Route"): yield-on-entry +
    // no-island-cutting at the roundabout. Scoped to this session only.
    if (this.levelId === 2 && this.sessionNumber === 3) {
      const hillRoundaboutViolations = hillRoundaboutLogic.checkCompliance(carState, delta);
      hillRoundaboutViolations.forEach((v) => this.addViolation(v));

      if (hillRoundaboutLogic.getRoundaboutCleared()) {
        this.setObjectiveDone("obj-roundabout", true);
      }
      if (!this.violations.some((v) => v.type === "OFF_LANE")) {
        this.setObjectiveDone("obj-lane", true);
      }
    }

    // 3e. Level 3 / Session 1 ("Highway & Merging Route"): checks the car's
    // speed as it crosses from the accel lead-in onto the highway stretch —
    // merging too slowly is penalized. Scoped to this session only.
    if (this.levelId === 3 && this.sessionNumber === 1) {
      const mergeViolations = highwayMergeLogic.checkCompliance(carState, delta);
      mergeViolations.forEach((v) => this.addViolation(v));

      if (highwayMergeLogic.getMergeCompleted()) {
        this.setObjectiveDone("obj-merge", true);
      }
    }

    // 3f. Level 3 / Session 2 ("Emergency & Complex Driving"): checks the
    // emergency shoulder pull-over hold and marks the complex central
    // intersection cleared once the car has driven past it. Scoped to
    // this session only.
    if (this.levelId === 3 && this.sessionNumber === 2) {
      emergencyPulloverLogic.checkCompliance(carState, delta);

      if (emergencyPulloverLogic.getPulloverCompleted()) {
        this.setObjectiveDone("obj-pullover", true);
      }
      if (emergencyPulloverLogic.getIntersectionCleared()) {
        this.setObjectiveDone("obj-intersection", true);
      }
    }

    // 3g. Level 3 / Session 3 ("Combined Advanced Route"): the capstone
    // review session — no dedicated mechanic of its own, it just marks the
    // combined-skill objectives once no lane or rule violations have
    // occurred yet this run, using the same shared-engine violations
    // (trafficSignalLogic/signLogic/drivingRules, sections 1-3 above) that
    // already run for every session here. Scoped to this session only.
    if (this.levelId === 3 && this.sessionNumber === 3) {
      if (!this.violations.some((v) => v.type === "OFF_LANE")) {
        this.setObjectiveDone("obj-lane", true);
      }
      if (
        !this.violations.some(
          (v) =>
            v.type === "RED_LIGHT" ||
            v.type === "STOP_SIGN" ||
            v.type === "WRONG_WAY" ||
            v.type === "NO_ENTRY" ||
            v.type === "OVERSPEED"
        )
      ) {
        this.setObjectiveDone("obj-rules", true);
      }

      // 3h. Weather: three automatic phases keyed to how far the player
      // has progressed through the 1,500m session (not scoring, not an
      // objective — purely cosmetic environment state). Fog for the first
      // third, Rain for the middle third, Night + Rain for the final
      // third. Only calls setEnvironment() when the phase actually
      // changes, so this isn't re-triggering a state update (and the
      // re-renders it causes in Lights/Sky/the rain & fog effects) every frame.
      const progress = Math.min(1, Math.max(0, this.distanceDriven / SESSION_DISTANCE_METERS));
      let phase;
      if (progress < 1 / 3) phase = "fog";
      else if (progress < 2 / 3) phase = "rain";
      else phase = "night-rain";

      if (phase !== this.env33Phase) {
        this.env33Phase = phase;
        setEnvironment(phase);
      }
    }

    // 3b. Level 1 / Sessions 2 & 3: same engine-start / lane / sudden-steering
    // / timeout treatment as Session 1, layered on top of each session's own
    // existing rules above (one-way/no-entry for S2, parking for S3 below).
    if (this.levelId === 1 && (this.sessionNumber === 2 || this.sessionNumber === 3)) {
      const maxSeconds = (LEVEL1_SESSION_CONFIG[this.sessionNumber] || LEVEL1_SESSION_CONFIG[1]).maxSeconds;
      const qualityViolations = basicControlLogic.checkGenericQuality(carState, delta, maxSeconds);
      qualityViolations.forEach((v) => this.addViolation(v));

      if (qualityViolations.some((v) => v.type === "TIMEOUT")) {
        this.status = "FAILED";
        this.addNotification("Session Failed", "Time ran out before completing the session.", "danger");
      }

      this.setObjectiveDone("obj-engine", basicControlLogic.engineStarted);
      if (!this.violations.some((v) => v.type === "OFF_LANE")) this.setObjectiveDone("obj-lane", true);
      if (!this.violations.some((v) => v.type === "SUDDEN_STEER")) this.setObjectiveDone("obj-steering", true);
    }

    // Update Level 1 Objectives & Progress
    if (this.levelId === 1 && this.sessionNumber === 2) {
      // S2 Objectives
      if (cz < 280 && !this.violations.some((v) => v.type === "WRONG_WAY")) {
        this.setObjectiveDone("obj-oneway", true);
      }
      if (cz < 200 && !this.violations.some((v) => v.type === "NO_ENTRY")) {
        this.setObjectiveDone("obj-noentry", true);
      }
    } else if (this.levelId === 1 && this.sessionNumber === 3) {
      // S3 Parking + Combined Level 1 Objectives
      const parkingResult = parkingLogic.checkCompliance(carState, delta);

      if (parkingResult.insideStall) {
        this.setObjectiveDone("obj-stall", true);
      }
      // "Obey Level 1 road & Yield rules" — mixed session, so this checks the
      // same signal/sign/one-way violation types already evaluated above
      // (tl-l1s3-1 traffic signal included) rather than auto-passing on park,
      // matching how S1's obj-signal and S2's obj-oneway/obj-noentry work.
      if (
        !this.violations.some(
          (v) => v.type === "RED_LIGHT" || v.type === "STOP_SIGN" || v.type === "WRONG_WAY" || v.type === "NO_ENTRY"
        )
      ) {
        this.setObjectiveDone("obj-rules", true);
      }
      if (parkingResult.isCompleted) {
        this.setObjectiveDone("obj-hold", true);
      }

      parkingResult.feedbackEvents.forEach((ev) => {
        if (ev.reward) this.score = Math.min(100, this.score + ev.reward);
        this.addNotification(ev.title, ev.message, "success");
      });
    }

    // 4. Check session distance — every Practice session (including
    // Level 1 / Session 3's parking session) completes once 1,500m has
    // been driven. TEST mode is handled separately above.
    if (this.distanceDriven >= SESSION_DISTANCE_METERS && this.levelId !== "test" && this.status === "IN_PROGRESS") {
      this.setObjectiveDone("obj-finish", true);
      this.status = "COMPLETED";
      this.addNotification("Session Completed!", "You have driven 1500m — session complete!", "success");
    }

    // Level 3 / Session 3 weather cleanup: the moment this session
    // leaves IN_PROGRESS (i.e. it just completed above), reset the
    // environment back to "clear" so the next session — whatever it is
    // — never inherits fog/rain/night. Guarded on env33Phase so this
    // only fires once, on the frame the transition actually happens
    // (every later frame short-circuits at the top of update() instead).
    if (this.levelId === 3 && this.sessionNumber === 3 && this.status !== "IN_PROGRESS" && this.env33Phase !== null) {
      this.env33Phase = null;
      resetEnvironment();
    }

    // Age notifications
    this.notifications = this.notifications.filter((n) => {
      n.timer -= delta;
      return n.timer > 0;
    });
  }

  // Called by practice-simulator.tsx / final-test.tsx when a session ends,
  // to build the payload sent to the backend for history/progress tracking.
  getSessionStats() {
    const timeSpentSeconds = Math.max(0, Math.round((Date.now() - this.startedAt) / 1000));
    const avgSpeedKmh = this.speedSampleCount > 0
      ? Math.round((this.speedSampleSum / this.speedSampleCount) * 10) / 10
      : 0;

    return {
      timeSpentSeconds,
      maxSpeedKmh: Math.round(this.maxSpeedKmh * 10) / 10,
      avgSpeedKmh,
      violationsCount: this.violations.length,
      violationTypes: this.violations.map((v) => v.type),
    };
  }

  addViolation(violation) {
    this.violations.push(violation);
    this.score = Math.max(0, this.score - violation.penalty);
    this.addNotification(violation.title, violation.message, "danger");
  }

  // TEST mode only: award +5 points for a correctly followed rule/action.
  // No-op outside TEST mode so it can never affect the existing
  // start-at-100 scoring model used by every other level/session.
  awardTestPoints(title, message) {
    if (this.levelId !== "test") return;
    this.score = Math.min(100, this.score + TEST_MODE_REWARD_POINTS);
    this.addNotification(title, message, "success");
  }

  // TEST mode only: detects correctly-followed traffic rules/actions each
  // frame and awards +5 points per action, using the same zone/violation
  // data the detectors above already computed this frame. Each detector
  // below tracks "entered a zone" -> "exited a zone" transitions so a
  // single clean pass through a stop sign / signal / one-way segment /
  // pedestrian crossing only ever awards once per pass (mirrors the
  // cooldown pattern the violation detectors already use). Lane
  // discipline and speed-limit compliance are continuous rules, so those
  // two are rewarded on a fixed interval of sustained clean driving
  // instead of a single zone transit.
  evaluateTestPositiveScoring(carState, delta, frameViolations) {
    const [cx, , cz] = carState.position;
    const speed = carState.speedKmh;
    const zs = this.testZoneState;
    const { signalViolations, signViolations, ruleViolations, pedestrianViolations } = frameViolations;

    // 1. STOP SIGNS — reward a complete stop-and-go at each stop sign zone.
    signLogic.stopSignZones.forEach((zone) => {
      const dist = Math.hypot(cx - zone.position[0], cz - zone.position[2]);
      const state = zs.stopSigns.get(zone.id) || { inside: false, violated: false };
      if (dist <= zone.radius) {
        state.inside = true;
        if (signViolations.some((v) => v.type === "STOP_SIGN")) state.violated = true;
      } else if (state.inside) {
        if (!state.violated && zone.stopped) {
          this.awardTestPoints("Rule Followed: Stop Sign", "Came to a complete stop at the STOP sign. +5 Pts");
        }
        state.inside = false;
        state.violated = false;
      }
      zs.stopSigns.set(zone.id, state);
    });

    // 2. RED LIGHTS — reward a clean pass through each monitored signal zone.
    trafficSignalLogic.lights.forEach((light, id) => {
      if (!light.position) return;
      const [lx, , lz] = light.position;
      const dist = Math.hypot(cx - lx, cz - lz);
      const state = zs.signals.get(id) || { inside: false, violated: false };
      if (dist < 35) {
        state.inside = true;
        if (signalViolations.some((v) => v.type === "RED_LIGHT")) state.violated = true;
      } else if (state.inside) {
        if (!state.violated) {
          this.awardTestPoints("Rule Followed: Traffic Signal", "Obeyed the traffic signal correctly. +5 Pts");
        }
        state.inside = false;
        state.violated = false;
      }
      zs.signals.set(id, state);
    });

    // 3. ONE-WAY DIRECTION — reward a clean transit of the one-way segment.
    const oneWay = drivingRules.oneWaySegments[0];
    if (oneWay) {
      const insideZone = cx >= oneWay.minX && cx <= oneWay.maxX && cz >= oneWay.minZ && cz <= oneWay.maxZ;
      if (insideZone) {
        zs.oneWay.inside = true;
        if (ruleViolations.some((v) => v.type === "WRONG_WAY")) zs.oneWay.violated = true;
      } else if (zs.oneWay.inside) {
        if (!zs.oneWay.violated) {
          this.awardTestPoints(
            "Rule Followed: One-Way Direction",
            "Followed the one-way traffic direction correctly. +5 Pts"
          );
        }
        zs.oneWay.inside = false;
        zs.oneWay.violated = false;
      }
    }

    // 4. LANE DISCIPLINE — reward sustained clean lane-keeping.
    if (!carState.isOffRoad && speed > 2) {
      zs.laneCleanTimer += delta;
      if (zs.laneCleanTimer >= TEST_MODE_CLEAN_INTERVAL_SEC) {
        zs.laneCleanTimer = 0;
        this.awardTestPoints("Rule Followed: Lane Discipline", "Maintained proper lane discipline. +5 Pts");
      }
    } else if (carState.isOffRoad) {
      zs.laneCleanTimer = 0;
    }

    // 5. ZEBRA CROSSINGS — reward a clean pass near a pedestrian/crossing.
    const pedestrians = getAllPedestrianPositions();
    let nearPedestrian = false;
    pedestrians.forEach((pos) => {
      if (Math.hypot(cx - pos.x, cz - pos.z) <= 8) nearPedestrian = true;
    });
    if (nearPedestrian) {
      zs.pedestrian.inside = true;
      if (pedestrianViolations.length > 0) zs.pedestrian.violated = true;
    } else if (zs.pedestrian.inside) {
      if (!zs.pedestrian.violated) {
        this.awardTestPoints("Rule Followed: Zebra Crossing", "Safely yielded near a pedestrian crossing. +5 Pts");
      }
      zs.pedestrian.inside = false;
      zs.pedestrian.violated = false;
    }

    // 6. SPEED LIMITS — reward sustained compliant speed within the posted limit.
    if (speed > 2 && speed <= signLogic.activeSpeedLimit) {
      zs.speedCleanTimer += delta;
      if (zs.speedCleanTimer >= TEST_MODE_CLEAN_INTERVAL_SEC) {
        zs.speedCleanTimer = 0;
        this.awardTestPoints("Rule Followed: Speed Limit", "Maintained a safe, legal speed. +5 Pts");
      }
    } else if (speed > signLogic.activeSpeedLimit) {
      zs.speedCleanTimer = 0;
    }
  }

  addNotification(title, message, type = "info") {
    // TEST mode: no on-screen alarms, text warnings, or pop-ups — ever.
    // Violations still deduct points and +5 rewards still add them (see
    // addViolation/awardTestPoints), but that happens silently in the
    // background; only the numerical score display should change.
    if (this.levelId === "test") return;
    this.notifications.push({
      id: `notif-${Date.now()}-${Math.random()}`,
      title,
      message,
      type,
      timer: 3.5,
    });
  }

  setObjectiveDone(id, done = true) {
    const obj = this.objectives.find((o) => o.id === id);
    if (obj) obj.done = done;
  }

  getState() {
    // Distance remaining to the 1,500m session target (odometer-based —
    // there is no fixed finish point anymore).
    const distToFinish = Math.max(0, Math.round(SESSION_DISTANCE_METERS - this.distanceDriven));

    const isBasicControl = this.levelId === 1 && this.sessionNumber === 1; // Session 1 only: target-speed badge, traffic-light-free scoring
    const isLevel1 = this.levelId === 1; // Sessions 1, 2 & 3: engine gate, speed cap, timer, end-of-session report
    const isTestMode = this.levelId === "test"; // Full-map assessment mode
    const sessionConfig = LEVEL1_SESSION_CONFIG[this.sessionNumber] || LEVEL1_SESSION_CONFIG[1];

    return {
      levelId: this.levelId,
      sessionNumber: this.sessionNumber,
      score: this.score,
      status: this.status,
      objectives: this.objectives,
      notifications: this.notifications,
      violations: this.violations,
      finishMarker: this.finishMarker,
      distanceDriven: Math.round(this.distanceDriven),
      sessionDistanceTarget: SESSION_DISTANCE_METERS,
      distToFinish,
      activeSpeedLimit: signLogic.activeSpeedLimit,
      isTestMode,
      isBasicControl,
      isLevel1,
      engineStarted: isLevel1 ? basicControlLogic.engineStarted : true,
      elapsedSeconds: isLevel1 ? Math.round(basicControlLogic.elapsed) : 0,
      maxSeconds: isLevel1 ? sessionConfig.maxSeconds : MAX_SESSION_SECONDS,
      passed: this.score >= 60 && this.status === "COMPLETED",
      ruleChecklist: isLevel1 ? this.buildRuleChecklist() : [],
    };
  }

  buildRuleChecklist() {
    const has = (type) => this.violations.some((v) => v.type === type);
    const engineOk = basicControlLogic.engineStarted && !has("ENGINE_FAIL");
    const laneOk = { id: "lane", label: "Stayed within the lane", passed: !has("OFF_LANE") };
    const steerOk = { id: "steering", label: "Steered smoothly", passed: !has("SUDDEN_STEER") };
    const engineItem = { id: "engine", label: "Started the engine correctly", passed: engineOk };

    if (this.sessionNumber === 1) {
      return [
        engineItem,
        laneOk,
        { id: "collision", label: "Avoided collisions", passed: !has("COLLISION") },
        { id: "speed", label: "Maintained the target speed of 80 km/h", passed: !has("OVERSPEED") },
        { id: "direction", label: "Drove in the correct direction", passed: !has("WRONG_WAY") },
        steerOk,
        { id: "signal", label: "Obeyed traffic signals", passed: !has("RED_LIGHT") },
        { id: "finish", label: "Drove 1500m to complete the session", passed: this.status === "COMPLETED" },
      ];
    }
    if (this.sessionNumber === 2) {
      return [
        engineItem,
        laneOk,
        steerOk,
        { id: "oneway", label: "Followed the one-way loop direction", passed: !has("WRONG_WAY") },
        { id: "noentry", label: "Avoided No-Entry lanes", passed: !has("NO_ENTRY") },
        { id: "finish", label: "Drove 1500m to complete the session", passed: this.status === "COMPLETED" },
      ];
    }
    // Session 3 (parking + combined Level 1 rules)
    return [
      engineItem,
      laneOk,
      steerOk,
      {
        id: "rules",
        label: "Obeyed Level 1 road & signal rules",
        passed: !has("RED_LIGHT") && !has("STOP_SIGN") && !has("WRONG_WAY") && !has("NO_ENTRY"),
      },
      { id: "park", label: "Parked correctly and held position", passed: this.status === "COMPLETED" },
      { id: "time", label: "Completed within the time limit", passed: !has("TIMEOUT") },
    ];
  }
}

export const sessionManager = new SessionManager();
