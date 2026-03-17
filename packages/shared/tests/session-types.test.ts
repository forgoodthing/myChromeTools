import { describe, expect, it } from "vitest";
import { createEmptySession, isStepActionType } from "../src/session-types";

describe("session-types", () => {
  it("creates an empty session shell", () => {
    const session = createEmptySession("session-1");
    expect(session.id).toBe("session-1");
    expect(session.steps).toEqual([]);
    expect(session.tracks).toEqual([]);
  });

  it("validates supported action types", () => {
    expect(isStepActionType("click")).toBe(true);
    expect(isStepActionType("unknown")).toBe(false);
  });
});
