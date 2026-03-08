import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatCliCommand } from "./command-format.js";
import { applyCliProfileEnv, parseCliProfileArgs } from "./profile.js";

describe("parseCliProfileArgs", () => {
  it("leaves gateway --dev for subcommands", () => {
    const res = parseCliProfileArgs([
      "node",
      "stan",
      "gateway",
      "--dev",
      "--allow-unconfigured",
    ]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBeNull();
    expect(res.argv).toEqual(["node", "stan", "gateway", "--dev", "--allow-unconfigured"]);
  });

  it("still accepts global --dev before subcommand", () => {
    const res = parseCliProfileArgs(["node", "stan", "--dev", "gateway"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("dev");
    expect(res.argv).toEqual(["node", "stan", "gateway"]);
  });

  it("parses --profile value and strips it", () => {
    const res = parseCliProfileArgs(["node", "stan", "--profile", "work", "status"]);
    if (!res.ok) {
      throw new Error(res.error);
    }
    expect(res.profile).toBe("work");
    expect(res.argv).toEqual(["node", "stan", "status"]);
  });

  it("rejects missing profile value", () => {
    const res = parseCliProfileArgs(["node", "stan", "--profile"]);
    expect(res.ok).toBe(false);
  });

  it.each([
    ["--dev first", ["node", "stan", "--dev", "--profile", "work", "status"]],
    ["--profile first", ["node", "stan", "--profile", "work", "--dev", "status"]],
  ])("rejects combining --dev with --profile (%s)", (_name, argv) => {
    const res = parseCliProfileArgs(argv);
    expect(res.ok).toBe(false);
  });
});

describe("applyCliProfileEnv", () => {
  it("fills env defaults for dev profile", () => {
    const env: Record<string, string | undefined> = {};
    applyCliProfileEnv({
      profile: "dev",
      env,
      homedir: () => "/home/peter",
    });
    const expectedStateDir = path.join(path.resolve("/home/peter"), ".stan-dev");
    expect(env.STAN_PROFILE).toBe("dev");
    expect(env.STAN_STATE_DIR).toBe(expectedStateDir);
    expect(env.STAN_CONFIG_PATH).toBe(path.join(expectedStateDir, "stan.json"));
    expect(env.STAN_GATEWAY_PORT).toBe("19001");
  });

  it("does not override explicit env values", () => {
    const env: Record<string, string | undefined> = {
      STAN_STATE_DIR: "/custom",
      STAN_GATEWAY_PORT: "19099",
    };
    applyCliProfileEnv({
      profile: "dev",
      env,
      homedir: () => "/home/peter",
    });
    expect(env.STAN_STATE_DIR).toBe("/custom");
    expect(env.STAN_GATEWAY_PORT).toBe("19099");
    expect(env.STAN_CONFIG_PATH).toBe(path.join("/custom", "stan.json"));
  });

  it("uses STAN_HOME when deriving profile state dir", () => {
    const env: Record<string, string | undefined> = {
      STAN_HOME: "/srv/stan-home",
      HOME: "/home/other",
    };
    applyCliProfileEnv({
      profile: "work",
      env,
      homedir: () => "/home/fallback",
    });

    const resolvedHome = path.resolve("/srv/stan-home");
    expect(env.STAN_STATE_DIR).toBe(path.join(resolvedHome, ".stan-work"));
    expect(env.STAN_CONFIG_PATH).toBe(
      path.join(resolvedHome, ".stan-work", "stan.json"),
    );
  });
});

describe("formatCliCommand", () => {
  it.each([
    {
      name: "no profile is set",
      cmd: "stan doctor --fix",
      env: {},
      expected: "stan doctor --fix",
    },
    {
      name: "profile is default",
      cmd: "stan doctor --fix",
      env: { STAN_PROFILE: "default" },
      expected: "stan doctor --fix",
    },
    {
      name: "profile is Default (case-insensitive)",
      cmd: "stan doctor --fix",
      env: { STAN_PROFILE: "Default" },
      expected: "stan doctor --fix",
    },
    {
      name: "profile is invalid",
      cmd: "stan doctor --fix",
      env: { STAN_PROFILE: "bad profile" },
      expected: "stan doctor --fix",
    },
    {
      name: "--profile is already present",
      cmd: "stan --profile work doctor --fix",
      env: { STAN_PROFILE: "work" },
      expected: "stan --profile work doctor --fix",
    },
    {
      name: "--dev is already present",
      cmd: "stan --dev doctor",
      env: { STAN_PROFILE: "dev" },
      expected: "stan --dev doctor",
    },
  ])("returns command unchanged when $name", ({ cmd, env, expected }) => {
    expect(formatCliCommand(cmd, env)).toBe(expected);
  });

  it("inserts --profile flag when profile is set", () => {
    expect(formatCliCommand("stan doctor --fix", { STAN_PROFILE: "work" })).toBe(
      "stan --profile work doctor --fix",
    );
  });

  it("trims whitespace from profile", () => {
    expect(formatCliCommand("stan doctor --fix", { STAN_PROFILE: "  jbstan  " })).toBe(
      "stan --profile jbstan doctor --fix",
    );
  });

  it("handles command with no args after stan", () => {
    expect(formatCliCommand("stan", { STAN_PROFILE: "test" })).toBe(
      "stan --profile test",
    );
  });

  it("handles pnpm wrapper", () => {
    expect(formatCliCommand("pnpm stan doctor", { STAN_PROFILE: "work" })).toBe(
      "pnpm stan --profile work doctor",
    );
  });
});
