import { describe, expect, it } from "vitest";
import { SYSTEM_APPS } from "./apps";

describe("startup apps grid", () => {
  it("includes core Ubuntu-like modules and productivity apps", () => {
    const ids = SYSTEM_APPS.map((a) => a.id);
    for (const id of ["files", "browser", "terminal", "settings", "calendar", "notes", "calculator", "today", "tasks"]) {
      expect(ids).toContain(id);
    }
    expect(SYSTEM_APPS.every((a) => a.to.startsWith("/"))).toBe(true);
  });
});
