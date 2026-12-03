// src/simulator/environment/index.js
//
// Convenience barrel export for the weather/environment system.
//
// Typical usage from a session or any other caller:
//
//   import { setEnvironment } from "components/drive-simulator/simulator/environment";
//   setEnvironment("rain");

export { default as Weather } from "./Weather";
export {
  environmentController,
  setEnvironment,
  getEnvironment,
  resetEnvironment,
  useEnvironmentState,
  ENVIRONMENT_TYPES,
} from "./environmentController";
