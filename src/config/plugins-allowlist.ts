import type { StanConfig } from "./config.js";

export function ensurePluginAllowlisted(cfg: StanConfig, pluginId: string): StanConfig {
  const allow = cfg.plugins?.allow;
  if (!Array.isArray(allow) || allow.includes(pluginId)) {
    return cfg;
  }
  return {
    ...cfg,
    plugins: {
      ...cfg.plugins,
      allow: [...allow, pluginId],
    },
  };
}
