import type {
  AnyAgentTool,
  StanPluginApi,
  StanPluginToolFactory,
} from "stan/plugin-sdk/lobster";
import { createLobsterTool } from "./src/lobster-tool.js";

export default function register(api: StanPluginApi) {
  api.registerTool(
    ((ctx) => {
      if (ctx.sandboxed) {
        return null;
      }
      return createLobsterTool(api) as AnyAgentTool;
    }) as StanPluginToolFactory,
    { optional: true },
  );
}
