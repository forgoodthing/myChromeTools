import { describe, expect, it } from "vitest";
import { mergeInputBurst } from "../../src/content/recording/input-merge";

describe("mergeInputBurst", () => {
  it("coalesces keystrokes on the same field", () => {
    const step = mergeInputBurst([
      { targetKey: "email", value: "t" },
      { targetKey: "email", value: "te" },
      { targetKey: "email", value: "test@example.com" },
    ]);

    expect(step?.rawValue).toBe("test@example.com");
  });
});
