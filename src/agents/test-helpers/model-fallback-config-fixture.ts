import type { StanConfig } from "../../config/config.js";

export function makeModelFallbackCfg(overrides: Partial<StanConfig> = {}): StanConfig {
  return {
    agents: {
      defaults: {
        model: {
          primary: "openai/gpt-4.1-mini",
          fallbacks: ["anthropic/claude-haiku-3-5"],
        },
      },
    },
    ...overrides,
  } as StanConfig;
}
