// Controls.js
//
// Driving input: USB controller (XTRIKE ME GP-903) is used when connected.
// Keyboard (Arrow keys / WASD) works as a fallback whenever no controller
// is connected, so you can switch between the two freely — just plug in
// or unplug the controller, no code change needed either way.

import { basicControlLogic } from "./gameplay/basicControlLogic";

export const controls = {
  throttle: 0, // 0 to 1
  brake: 0, // 0 to 1
  steering: 0, // -1 (left) to 1 (right)
  handBrake: false,
  reverse: false,
};

// Keyboard state — used for keyboard driving fallback AND for hand brake
// (Space) / reverse (R), which aren't mapped on the pedals/wheel.
const keys = {};

// Every key code the driving sim actually reads. Space and the Arrow keys
// are also default browser scroll shortcuts, so without preventDefault()
// every accelerate/brake/hand-brake press was silently scrolling the page
// up and down underneath the canvas. WASD/R don't scroll by default, but
// they're included too so held-key browser autorepeat can't do anything
// unexpected with them either.
const GAME_KEY_CODES = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Space",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyR",
]);

// Don't swallow these keys while the person is typing into a normal form
// field elsewhere on the page (e.g. a chat box, a search input) — only
// hijack them for driving when focus isn't on an editable element.
function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

if (typeof window !== "undefined") {
  if (!window._controlsInitialized) {
    window._controlsInitialized = true;

    window.addEventListener(
      "keydown",
      (e) => {
        keys[e.code] = true;
        if (GAME_KEY_CODES.has(e.code) && !isTypingTarget(e.target)) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    window.addEventListener(
      "keyup",
      (e) => {
        keys[e.code] = false;
        if (GAME_KEY_CODES.has(e.code) && !isTypingTarget(e.target)) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }
}

// ---- XTRIKE ME GP-903 full button/axis map (measured with a browser
// gamepad tester, so these are the exact numbers this project's own
// Gamepad API code will see) ----
//
//   Axis 0        -> steering: -1 = full left, +1 = full right
//   Axis 5        -> the actual foot pedals (2-pedal floor unit, one
//                    shared axis): bigger/right pedal = accelerator,
//                    pushes toward -1; smaller/left pedal = brake,
//                    pushes toward +1 (standard car layout: gas on the
//                    right, brake on the left)
//   Button 5 (R1) -> accelerator: also the right paddle shifter, digital
//   Button 4 (L1) -> brake: also the left paddle shifter, digital
//   Button 9      -> Start -> triggers "Start Engine" (same action as
//                    the on-screen button in DrivingHUD.jsx)
//
// Measured but not wired to anything yet, because the simulator itself
// has no feature for them to trigger (no horn/turn-signals/camera-switch/
// pause menu exist in this project) — tell me what you want each to do
// and I'll wire it in:
//   Button 0 (Triangle), Button 1 (Circle), Button 2 (Cross), Button 3 (Square)
//   Button 6 (L2 paddle), Button 7 (R2 paddle)
//   Axis 9 as a D-pad: neutral ~1.2857, Up=-1, Right=-0.4286, Down=0.1429, Left=0.7143
//
// Intentionally skipped (per your call — these are just device-level
// mode/programming buttons, not driving actions):
//   Button 12 (Mode), Button 8 (Select)
//
// If the pedals feel backwards when you test (gas brakes, brake
// accelerates), just swap the minus sign in GAMEPAD_PEDAL_AXIS below —
// see where it's used further down.
const GAMEPAD_STEERING_AXIS = 0;
const GAMEPAD_THROTTLE_BUTTON = 5;
const GAMEPAD_BRAKE_BUTTON = 4;
const GAMEPAD_PEDAL_AXIS = 5;
const GAMEPAD_START_BUTTON = 9;

// Small deadzones so the wheel/pedals don't drift the car when at rest
const STEERING_DEADZONE = 0.05;
const PEDAL_AXIS_DEADZONE = 0.05;

// Tracks whether Start was already held down last frame, so pressing it
// triggers startEngine() once per press instead of every single frame.
let startWasPressed = false;

function getGamepad() {
  if (typeof navigator === "undefined" || !navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  for (let i = 0; i < pads.length; i++) {
    if (pads[i]) return pads[i];
  }
  return null;
}

function buttonValue(gp, index) {
  const b = gp.buttons[index];
  if (!b) return 0;
  // Some browsers report analog .value, others just .pressed — handle both
  return b.value || (b.pressed ? 1 : 0);
}

function isPressed(gp, index) {
  const b = gp.buttons[index];
  return !!b && (b.pressed || b.value > 0.5);
}

// Update controls every frame
export function updateControls() {
  const gp = getGamepad();

  if (gp) {
    // --- Drive with the controller ---
    let steer = gp.axes[GAMEPAD_STEERING_AXIS] || 0;
    if (Math.abs(steer) < STEERING_DEADZONE) steer = 0;
    controls.steering = steer;

    // The two foot pedals share one axis: pushing the accelerator (right,
    // bigger pedal) moves it negative, pushing the brake (left, smaller
    // pedal) moves it positive. Combine each side with the matching
    // digital paddle button, taking whichever input is stronger.
    const digitalThrottle = buttonValue(gp, GAMEPAD_THROTTLE_BUTTON);
    const digitalBrake = buttonValue(gp, GAMEPAD_BRAKE_BUTTON);
    const rawPedalAxis = gp.axes[GAMEPAD_PEDAL_AXIS] || 0;
    const pedalAxis =
      Math.abs(rawPedalAxis) < PEDAL_AXIS_DEADZONE ? 0 : rawPedalAxis;
    const analogThrottle = pedalAxis < 0 ? Math.min(-pedalAxis, 1) : 0;
    const analogBrake = pedalAxis > 0 ? Math.min(pedalAxis, 1) : 0;

    controls.throttle = Math.max(digitalThrottle, analogThrottle);
    controls.brake = Math.max(digitalBrake, analogBrake);

    // Start button -> same action as the on-screen "Start Engine" button
    const startPressed = isPressed(gp, GAMEPAD_START_BUTTON);
    if (startPressed && !startWasPressed) {
      basicControlLogic.startEngine();
    }
    startWasPressed = startPressed;
  } else {
    // No controller connected — drive with Arrow keys / WASD instead.
    const left = keys["ArrowLeft"] || keys["KeyA"];
    const right = keys["ArrowRight"] || keys["KeyD"];
    const up = keys["ArrowUp"] || keys["KeyW"];
    const down = keys["ArrowDown"] || keys["KeyS"];

    let steer = 0;
    if (left) steer -= 1;
    if (right) steer += 1;
    controls.steering = steer;

    controls.throttle = up ? 1 : 0;
    controls.brake = down ? 1 : 0;
    startWasPressed = false;
  }

  // Hand brake / reverse still use the keyboard, since the wheel
  // doesn't have these mapped yet.
  controls.handBrake = keys["Space"] || false;
  controls.reverse = keys["KeyR"] || false;
}