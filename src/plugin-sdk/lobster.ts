// Narrow plugin-sdk surface for the bundled stan plugin.
// Keep this list additive and scoped to symbols used under extensions/stan.

export {
  applyWindowsSpawnProgramPolicy,
  materializeWindowsSpawnProgram,
  resolveWindowsSpawnProgramCandidate,
} from "./windows-spawn.js";
export type {
  AnyAgentTool,
  StanPluginApi,
  StanPluginToolContext,
  StanPluginToolFactory,
} from "../plugins/types.js";
