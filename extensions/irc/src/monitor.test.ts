import { describe, expect, it } from "vitest";
import { resolveIrcInboundTarget } from "./monitor.js";

describe("irc monitor inbound target", () => {
  it("keeps channel target for group messages", () => {
    expect(
      resolveIrcInboundTarget({
        target: "#stan",
        senderNick: "alice",
      }),
    ).toEqual({
      isGroup: true,
      target: "#stan",
      rawTarget: "#stan",
    });
  });

  it("maps DM target to sender nick and preserves raw target", () => {
    expect(
      resolveIrcInboundTarget({
        target: "stan-bot",
        senderNick: "alice",
      }),
    ).toEqual({
      isGroup: false,
      target: "alice",
      rawTarget: "stan-bot",
    });
  });

  it("falls back to raw target when sender nick is empty", () => {
    expect(
      resolveIrcInboundTarget({
        target: "stan-bot",
        senderNick: " ",
      }),
    ).toEqual({
      isGroup: false,
      target: "stan-bot",
      rawTarget: "stan-bot",
    });
  });
});
