import { describe, expect, it } from "vitest";
import { searchFouls, scoreFoulMatch, FOULS_BY_CODE } from "./fouls";

describe("searchFouls", () => {
  it("matches 2023 card codes case-insensitively", () => {
    expect(searchFouls("fst")[0]?.code).toBe("FST");
    expect(searchFouls("DPI")[0]?.code).toBe("DPI");
  });

  it("matches holding language onto OH/DH codes", () => {
    const codes = searchFouls("hold").map((item) => item.code);
    expect(codes).toContain("OH");
    expect(codes).toContain("DH");
  });

  it("treats offsides as encroachment", () => {
    expect(searchFouls("offsides")[0]?.code).toBe("ENC");
  });

  it("ranks exact codes above name substrings", () => {
    const fst = FOULS_BY_CODE.get("FST")!;
    const falseStart = scoreFoulMatch(fst, "FST");
    const facemask = scoreFoulMatch(FOULS_BY_CODE.get("FMM")!, "FST");
    expect(falseStart).toBeGreaterThan(facemask);
  });
});
