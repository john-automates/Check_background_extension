import { describe, expect, it } from "vitest";
import { emptyFoul } from "./types";
import { createSampleGame } from "./sample";
import {
  applyResolution,
  canSaveFoul,
  countSidelineFouls,
  resolveFoul,
} from "./resolve";
import { createId } from "./ids";

function draft(overrides: Partial<ReturnType<typeof emptyFoul>> = {}) {
  return {
    ...emptyFoul(),
    quarter: "1" as const,
    timeRemaining: "8:12",
    team: "home" as const,
    unit: "offense" as const,
    playerNumber: "72",
    callingOfficial: "U" as const,
    enforcement: "accept" as const,
    ...overrides,
  };
}

describe("resolveFoul", () => {
  it("does not commit a foul from a one-letter search", () => {
    const result = resolveFoul(draft({ foulCode: "z" }), createSampleGame());
    expect(result.matched).toBeNull();
    expect(canSaveFoul(result)).toBe(false);
  });

  it("fills yardage from a 2023 card code", () => {
    const result = resolveFoul(draft({ foulCode: "DH", unit: "defense" }), createSampleGame());
    expect(result.matched?.code).toBe("DH");
    expect(result.applied.yards).toBe(10);
    expect(result.applied.liveDead).toBe("live");
    expect(canSaveFoul(result)).toBe(true);
  });

  it("maps offsides language to encroachment", () => {
    const result = resolveFoul(draft({ foulCode: "offsides", unit: "defense" }), createSampleGame());
    expect(result.matched?.code).toBe("ENC");
    expect(result.applied.yards).toBe(5);
    expect(result.applied.liveDead).toBe("dead");
  });

  it("chooses DPI vs OPI from unit when the official types PI", () => {
    const game = createSampleGame();
    const defense = resolveFoul(draft({ foulCode: "PI", unit: "defense" }), game);
    const offense = resolveFoul(draft({ foulCode: "pass interference", unit: "offense" }), game);
    expect(defense.matched?.code).toBe("DPI");
    expect(offense.matched?.code).toBe("OPI");
  });

  it("chooses OH vs DH from unit when the official types holding", () => {
    const game = createSampleGame();
    expect(resolveFoul(draft({ foulCode: "hold", unit: "offense" }), game).matched?.code).toBe("OH");
    expect(resolveFoul(draft({ foulCode: "hold", unit: "defense" }), game).matched?.code).toBe("DH");
  });

  it("adds loss of down for an illegal forward pass by Team A", () => {
    const result = resolveFoul(draft({ foulCode: "IFP", unit: "offense" }), createSampleGame());
    expect(result.applied.lossOfDown).toBe(true);
  });

  it("does not add loss of down for an illegal forward pass by Team B", () => {
    const result = resolveFoul(draft({ foulCode: "IFP", unit: "defense" }), createSampleGame());
    expect(result.applied.lossOfDown).toBe(false);
  });

  it("escalates sideline fouls by prior count for that team", () => {
    const game = createSampleGame();
    const first = resolveFoul(draft({ foulCode: "sideline", team: "visitor", unit: "offense" }), game);
    expect(first.matched?.code).toBe("SIDE-WARNING");
    expect(first.applied.yards).toBe("warning");

    game.fouls.push({
      ...draft({ id: createId(), foulCode: "SIDE-WARNING", team: "visitor", yards: "warning" }),
      createdAt: new Date().toISOString(),
    });
    const second = resolveFoul(draft({ foulCode: "sideline", team: "visitor" }), game);
    expect(second.matched?.code).toBe("SIDE-INFTC 5 YDS");
    expect(second.applied.yards).toBe(5);

    game.fouls.push({
      ...draft({ id: createId(), foulCode: "SIDE-INFTC 5 YDS", team: "visitor", yards: 5 }),
      createdAt: new Date().toISOString(),
    });
    expect(countSidelineFouls(game, "visitor")).toBe(2);
    const third = resolveFoul(draft({ foulCode: "sideline interference", team: "visitor" }), game);
    expect(third.matched?.code).toBe("SIDE-INFTC 15 YDS");
    expect(third.applied.yards).toBe(15);
  });

  it("promotes a second UNS on the same player to DQ and requires a narrative", () => {
    const game = createSampleGame();
    const result = resolveFoul(
      draft({
        foulCode: "UNS-LANGUAGE",
        team: "home",
        unit: "defense",
        playerNumber: "12",
        narrative: "short",
      }),
      game,
    );
    expect(result.applied.disqualification).toBe(true);
    expect(canSaveFoul(result)).toBe(false);
    expect(result.issues.some((issue) => issue.field === "narrative" && issue.severity === "error")).toBe(true);
    expect(result.issues.some((issue) => issue.field === "coachesInformed")).toBe(true);
  });

  it("saves a completed second UNS with narrative and coaches informed", () => {
    const result = resolveFoul(
      draft({
        foulCode: "USC",
        team: "home",
        unit: "defense",
        playerNumber: "12",
        coachesInformed: true,
        narrative:
          "Second unsportsmanlike. Player argued and used profanity toward the wing official after the whistle.",
      }),
      createSampleGame(),
    );
    expect(result.applied.disqualification).toBe(true);
    expect(canSaveFoul(result)).toBe(true);
  });

  it("accepts jersey 12 even with stray whitespace", () => {
    const result = resolveFoul(
      draft({
        foulCode: "OH",
        playerNumber: " 12\n",
      }),
      createSampleGame(),
    );
    expect(result.issues.some((issue) => issue.field === "playerNumber" && issue.severity === "error")).toBe(
      false,
    );
  });

  it("rejects invalid player numbers and clock values", () => {
    const result = resolveFoul(
      draft({ foulCode: "FST", playerNumber: "00", timeRemaining: "75:00" }),
      createSampleGame(),
    );
    expect(canSaveFoul(result)).toBe(false);
    expect(result.issues.some((issue) => issue.field === "playerNumber")).toBe(true);
    expect(result.issues.some((issue) => issue.field === "timeRemaining")).toBe(true);
  });

  it("requires a name instead of a number for a coach foul", () => {
    const result = resolveFoul(
      draft({
        foulCode: "UNA-BENCH",
        offenderRole: "coach",
        playerNumber: "",
        offenderName: "",
        narrative: "Coach came onto the field and shouted at the back judge after the incomplete pass.",
        coachesInformed: true,
      }),
      createSampleGame(),
    );
    expect(canSaveFoul(result)).toBe(false);
    expect(result.issues.some((issue) => issue.field === "offenderName")).toBe(true);
  });

  it("flags targeting as a DQ", () => {
    const result = resolveFoul(
      draft({
        foulCode: "target",
        unit: "defense",
        narrative: "Defender launched and made forcible contact with the crown of the helmet to the receiver.",
        coachesInformed: true,
      }),
      createSampleGame(),
    );
    expect(result.matched?.code).toBe("BTH");
    expect(result.applied.disqualification).toBe(true);
    expect(canSaveFoul(result)).toBe(true);
  });

  it("applies RGH-PASS automatic first down onto the saved entry", () => {
    const resolved = resolveFoul(
      draft({ foulCode: "RGH-PASS", unit: "defense", playerNumber: "91" }),
      createSampleGame(),
    );
    const saved = applyResolution(
      draft({ foulCode: "RGH-PASS", unit: "defense", playerNumber: "91" }),
      resolved,
    );
    expect(saved.automaticFirstDown).toBe(true);
    expect(saved.yards).toBe(15);
    expect(saved.foulCode).toBe("RGH-PASS");
  });
});
