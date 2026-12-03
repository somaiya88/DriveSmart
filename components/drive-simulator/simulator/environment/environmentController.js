// src/simulator/environment/environmentController.js
//
// Central, session-agnostic store for the driving simulator's
// environment / weather state. It mirrors the lightweight singleton
// pattern already used elsewhere in this simulator (see
// gameplay/carController.js and gameplay/sessionManager.js) so it feels
// familiar to anything that already imports those.
//
// This module owns ONLY the weather state — it does not touch routes,
// scoring, objectives, the HUD, or the minimap, and it never activates
// a weather mode on its own. The environment always starts (and stays)
// "clear" until something explicitly calls setEnvironment().
//
// Usage from anywhere (e.g. a future session):
//
//   import { setEnvironment } from "components/drive-simulator/simulator/environment/environmentController";
//   setEnvironment("rain");
//   setEnvironment("clear"); // back to normal
//
// Inside R3F components, subscribe reactively with the hook:
//
//   import { useEnvironmentState } from "./environmentController";
//   const { type, config } = useEnvironmentState();

import { useSyncExternalStore } from "react";

/** The full set of supported environment modes. "night-rain" is a
 * combined mode (used by Level 3 / Session 3's final phase) that keeps
 * both the rain effects and the night lighting/sky active at once —
 * every consumer below treats it as satisfying both its own "rain" and
 * "night" checks. */
export const ENVIRONMENT_TYPES = ["clear", "fog", "rain", "night", "night-rain"];

/** Default tuning values per environment. Callers may override a subset
 * of these per-call via setEnvironment(type, overrides). */
const DEFAULT_CONFIG = {
  clear: {},
  fog: {
    // three.js FogExp2 color + density. Higher density = thicker fog =
    // shorter visibility distance.
    color: "#c7d3dc",
    density: 0.012,
  },
  rain: {
    dropCount: 1400,
    speed: 22, // fall speed, units/sec
    wetness: 0.85, // 0..1, drives the wet-road overlay opacity
  },
  night: {
    ambientIntensity: 0.08,
    sunIntensity: 0.12,
    fillIntensity: 0.05,
    hemiIntensity: 0.08,
    skyColor: "#050912",
  },
  // No dedicated tuning of its own — rain/night consumers read straight
  // from the shared config.rain / config.night sub-objects above
  // (mergedConfig always carries every type's defaults, see
  // setEnvironment below), so this stays empty.
  "night-rain": {},
};

class EnvironmentController {
  constructor() {
    this._state = {
      type: "clear",
      config: DEFAULT_CONFIG,
    };
    this._listeners = new Set();
  }

  getEnvironment() {
    return this._state.type;
  }

  getState() {
    return this._state;
  }

  // Stable-reference snapshot getter for useSyncExternalStore.
  getSnapshot = () => this._state;

  subscribe = (listener) => {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  };

  /**
   * Switch the active environment / weather mode.
   * @param {"clear"|"fog"|"rain"|"night"} type
   * @param {object} [overrides] optional tuning values merged over the
   *   defaults for that type (e.g. { density: 0.02 } for fog).
   */
  setEnvironment(type, overrides = {}) {
    if (!ENVIRONMENT_TYPES.includes(type)) {
      console.warn(
        `[environmentController] Unknown environment "${type}" — ignoring. ` +
          `Valid types: ${ENVIRONMENT_TYPES.join(", ")}`
      );
      return;
    }

    const mergedConfig = {
      ...DEFAULT_CONFIG,
      [type]: { ...DEFAULT_CONFIG[type], ...overrides },
    };

    this._state = { type, config: mergedConfig };
    this._listeners.forEach((listener) => listener(this._state));
  }

  /** Convenience: back to no weather. */
  reset() {
    this.setEnvironment("clear");
  }
}

export const environmentController = new EnvironmentController();

// Free-function convenience wrappers, so callers don't have to reach
// into the singleton directly.
export const setEnvironment = (type, overrides) =>
  environmentController.setEnvironment(type, overrides);
export const getEnvironment = () => environmentController.getEnvironment();
export const resetEnvironment = () => environmentController.reset();

/**
 * React hook — re-renders the calling component whenever the active
 * environment changes. Returns { type, config }.
 */
export function useEnvironmentState() {
  return useSyncExternalStore(
    environmentController.subscribe,
    environmentController.getSnapshot,
    environmentController.getSnapshot
  );
}
