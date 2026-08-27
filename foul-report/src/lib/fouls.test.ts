import { describe, expect, it } from "vitest";
import { searchFouls, scoreFoulMatch, FOULS_BY_CODE } from "./fouls";

describe("searchFouls", () => {
  it("matches codes case-insensitively", () => {
    expect(searchFouls("hld")[0]?.code).toBe("HLD");
    expect(searchFouls("DPI")[0]?.code).toBe("DPI");
  });

  it("matches common sideline language, not just codes", () => {
    const codes = searchFouls("hold").map((item) => item.code);
    expect(codes).toContain("HLD");
  });

  it("treats offsides as encroachment", () => {
    expect(searchFouls("offsides")[0]?.code).toBe("ENC");
  });

  it("ranks exact codes above name substrings", () => {
    const fs = FOULS_BY_CODE.get("FS")!;
    const falseStart = scoreFoulMatch(fs, "FS");
    const facemask = scoreFoulMatch(FOULS_BY_CODE.get("FMPF")!, "FS");
    expect(falseStart).toBeGreaterThan(facemask);
  });
});
