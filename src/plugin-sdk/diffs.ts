// Narrow plugin-sdk surface for the bundled diffs plugin.
// Keep this list additive and scoped to symbols used under extensions/diffs.

export type { StanConfig } from "../config/config.js";
export { resolvePreferredStanTmpDir } from "../infra/tmp-stan-dir.js";
export type {
  AnyAgentTool,
  StanPluginApi,
  StanPluginConfigSchema,
  PluginLogger,
} from "../plugins/types.js";
