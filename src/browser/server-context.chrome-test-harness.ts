import { vi } from "vitest";
import { installChromeUserDataDirHooks } from "./chrome-user-data-dir.test-harness.js";

const chromeUserDataDir = { dir: "/tmp/stan" };
installChromeUserDataDirHooks(chromeUserDataDir);

vi.mock("./chrome.js", () => ({
  isChromeCdpReady: vi.fn(async () => true),
  isChromeReachable: vi.fn(async () => true),
  launchStanChrome: vi.fn(async () => {
    throw new Error("unexpected launch");
  }),
  resolveStanUserDataDir: vi.fn(() => chromeUserDataDir.dir),
  stopStanChrome: vi.fn(async () => {}),
}));
