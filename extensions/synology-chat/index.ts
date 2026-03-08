import type { StanPluginApi } from "stan/plugin-sdk/synology-chat";
import { emptyPluginConfigSchema } from "stan/plugin-sdk/synology-chat";
import { createSynologyChatPlugin } from "./src/channel.js";
import { setSynologyRuntime } from "./src/runtime.js";

const plugin = {
  id: "synology-chat",
  name: "Synology Chat",
  description: "Native Synology Chat channel plugin for Stan",
  configSchema: emptyPluginConfigSchema(),
  register(api: StanPluginApi) {
    setSynologyRuntime(api.runtime);
    api.registerChannel({ plugin: createSynologyChatPlugin() });
  },
};

export default plugin;
