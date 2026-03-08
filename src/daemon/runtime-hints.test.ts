import { describe, expect, it } from "vitest";
import { buildPlatformRuntimeLogHints, buildPlatformServiceStartHints } from "./runtime-hints.js";

describe("buildPlatformRuntimeLogHints", () => {
  it("renders launchd log hints on darwin", () => {
    expect(
      buildPlatformRuntimeLogHints({
        platform: "darwin",
        env: {
          STAN_STATE_DIR: "/tmp/stan-state",
          STAN_LOG_PREFIX: "gateway",
        },
        systemdServiceName: "stan-gateway",
        windowsTaskName: "Stan Gateway",
      }),
    ).toEqual([
      "Launchd stdout (if installed): /tmp/stan-state/logs/gateway.log",
      "Launchd stderr (if installed): /tmp/stan-state/logs/gateway.err.log",
    ]);
  });

  it("renders systemd and windows hints by platform", () => {
    expect(
      buildPlatformRuntimeLogHints({
        platform: "linux",
        systemdServiceName: "stan-gateway",
        windowsTaskName: "Stan Gateway",
      }),
    ).toEqual(["Logs: journalctl --user -u stan-gateway.service -n 200 --no-pager"]);
    expect(
      buildPlatformRuntimeLogHints({
        platform: "win32",
        systemdServiceName: "stan-gateway",
        windowsTaskName: "Stan Gateway",
      }),
    ).toEqual(['Logs: schtasks /Query /TN "Stan Gateway" /V /FO LIST']);
  });
});

describe("buildPlatformServiceStartHints", () => {
  it("builds platform-specific service start hints", () => {
    expect(
      buildPlatformServiceStartHints({
        platform: "darwin",
        installCommand: "stan gateway install",
        startCommand: "stan gateway",
        launchAgentPlistPath: "~/Library/LaunchAgents/com.stan.gateway.plist",
        systemdServiceName: "stan-gateway",
        windowsTaskName: "Stan Gateway",
      }),
    ).toEqual([
      "stan gateway install",
      "stan gateway",
      "launchctl bootstrap gui/$UID ~/Library/LaunchAgents/com.stan.gateway.plist",
    ]);
    expect(
      buildPlatformServiceStartHints({
        platform: "linux",
        installCommand: "stan gateway install",
        startCommand: "stan gateway",
        launchAgentPlistPath: "~/Library/LaunchAgents/com.stan.gateway.plist",
        systemdServiceName: "stan-gateway",
        windowsTaskName: "Stan Gateway",
      }),
    ).toEqual([
      "stan gateway install",
      "stan gateway",
      "systemctl --user start stan-gateway.service",
    ]);
  });
});
