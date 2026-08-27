import { FOULS, FOULS_BY_CODE, compactText, scoreFoulMatch, searchFouls } from "./fouls";
import type {
  ExtraField,
  FieldIssue,
  FoulDefinition,
  FoulEntry,
  Game,
  ResolveResult,
  TeamSide,
} from "./types";

const TIME_PATTERN = /^(?:[0-9]|0[0-9]|1[0-2]):[0-5][0-9]$/;

export function isPlayerNumber(value: string): boolean {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  if (!digits) return false;
  const n = Number(digits);
  return Number.isInteger(n) && n >= 1 && n <= 99;
}
const YARD_LINE_PATTERN = /^(?:[0-9]|[1-4][0-9]|50)$/;

function sameOffender(a: FoulEntry, b: Pick<FoulEntry, "team" | "offenderRole" | "playerNumber" | "offenderName">): boolean {
  if (a.team !== b.team || a.offenderRole !== b.offenderRole) return false;
  if (b.offenderRole === "player") {
    const left = String(a.playerNumber).replace(/[^\d]/g, "");
    const right = String(b.playerNumber).replace(/[^\d]/g, "");
    return Boolean(left) && left === right;
  }
  return Boolean(a.offenderName.trim()) &&
    a.offenderName.trim().toLowerCase() === b.offenderName.trim().toLowerCase();
}

export function isSidelineFoul(entry: FoulEntry): boolean {
  return entry.foulCode.startsWith("SIDE");
}

export function isUnsportsmanlike(entry: FoulEntry): boolean {
  return entry.foulCode.startsWith("UNS") || entry.foulCode === "UNA-BENCH";
}

export function countSidelineFouls(game: Game, team: TeamSide, excludeId?: string): number {
  return game.fouls.filter(
    (foul) => foul.team === team && isSidelineFoul(foul) && foul.id !== excludeId,
  ).length;
}

export function countUscFouls(
  game: Game,
  draft: Pick<FoulEntry, "team" | "offenderRole" | "playerNumber" | "offenderName">,
  excludeId?: string,
): number {
  return game.fouls.filter(
    (foul) => isUnsportsmanlike(foul) && sameOffender(foul, draft) && foul.id !== excludeId,
  ).length;
}

export function priorFoulsForOffender(
  game: Game,
  draft: Pick<FoulEntry, "team" | "offenderRole" | "playerNumber" | "offenderName">,
  excludeId?: string,
): FoulEntry[] {
  if (!draft.team) return [];
  if (draft.offenderRole === "player" && !draft.playerNumber) return [];
  if (draft.offenderRole !== "player" && !draft.offenderName.trim()) return [];
  return game.fouls.filter((foul) => sameOffender(foul, draft) && foul.id !== excludeId);
}

function pickPassInterference(unit: FoulEntry["unit"], query: string): FoulDefinition | null {
  const compact = query.trim().toLowerCase();
  const isGenericPi =
    compact === "pi" ||
    compact === "pass interference" ||
    compact === "pass int" ||
    compact === "interference";
  if (!isGenericPi) return null;
  if (unit === "offense") return FOULS_BY_CODE.get("OPI") ?? null;
  if (unit === "defense") return FOULS_BY_CODE.get("DPI") ?? null;
  return null;
}

function pickHolding(unit: FoulEntry["unit"], query: string): FoulDefinition | null {
  const compact = compactText(query);
  const isHold = compact === "hold" || compact === "holding" || compact === "hld";
  if (!isHold) return null;
  if (unit === "defense") return FOULS_BY_CODE.get("DH") ?? null;
  if (unit === "offense") return FOULS_BY_CODE.get("OH") ?? null;
  return null;
}

function pickDelay(unit: FoulEntry["unit"], query: string): FoulDefinition | null {
  const compact = compactText(query);
  const isDelay = compact === "delay" || compact === "delayofgame" || compact === "dog" || compact === "dod";
  if (!isDelay) return null;
  if (compact === "dog" || unit === "defense") return FOULS_BY_CODE.get("DOG") ?? null;
  return FOULS_BY_CODE.get("DOD") ?? null;
}

function pickGenericUsc(query: string): FoulDefinition | null {
  const compact = compactText(query);
  if (compact === "usc" || compact === "uns" || compact === "unsportsmanlike") {
    return FOULS_BY_CODE.get("UNS-OTHER") ?? null;
  }
  return null;
}

function pickSidelineFoul(priorCount: number): FoulDefinition {
  if (priorCount <= 0) return FOULS_BY_CODE.get("SIDE-WARNING")!;
  if (priorCount === 1) return FOULS_BY_CODE.get("SIDE-INFTC 5 YDS")!;
  return FOULS_BY_CODE.get("SIDE-INFTC 15 YDS")!;
}

export function matchFoulDefinition(draft: FoulEntry, game: Game): {
  matched: FoulDefinition | null;
  suggestions: FoulDefinition[];
} {
  const query = draft.foulCode.trim();
  if (!query) return { matched: null, suggestions: FOULS.slice(0, 8) };

  const pi = pickPassInterference(draft.unit, query);
  if (pi) return { matched: pi, suggestions: [pi, FOULS_BY_CODE.get("OPI")!, FOULS_BY_CODE.get("DPI")!] };

  const hold = pickHolding(draft.unit, query);
  if (hold) return { matched: hold, suggestions: [hold, FOULS_BY_CODE.get("OH")!, FOULS_BY_CODE.get("DH")!] };

  const delay = pickDelay(draft.unit, query);
  if (delay) return { matched: delay, suggestions: [delay] };

  const suggestions = searchFouls(query);
  const exact = FOULS_BY_CODE.get(query.toUpperCase()) ?? FOULS_BY_CODE.get(query) ?? null;
  const top = suggestions[0];
  const confident = top && scoreFoulMatch(top, query) >= 80;
  let matched = exact ?? pickGenericUsc(query) ?? (confident ? top : null);

  const sidelineIntent =
    Boolean(matched?.sideline) ||
    /sideline|sdl|side-inftc|side warning/.test(query.toLowerCase());
  if (sidelineIntent && draft.team) {
    matched = pickSidelineFoul(countSidelineFouls(game, draft.team, draft.id || undefined));
  }

  return { matched, suggestions: suggestions.slice(0, 8) };
}

export function resolveFoul(draft: FoulEntry, game: Game): ResolveResult {
  const { matched, suggestions } = matchFoulDefinition(draft, game);
  const issues: FieldIssue[] = [];
  const extraFields: ExtraField[] = [];
  const applied: Partial<FoulEntry> = {};

  if (matched) {
    applied.foulCode = matched.code;
    applied.yards = matched.yards;
    applied.liveDead = matched.liveDead;
    applied.lossOfDown = matched.lossOfDown || (matched.illegalForwardPass && draft.unit === "offense");
    applied.automaticFirstDown = matched.automaticFirstDown;
    applied.disqualification = matched.disqualification || draft.disqualification;
  }

  if (!draft.quarter) {
    issues.push({ field: "quarter", message: "Select the quarter.", severity: "error" });
  }
  if (!draft.team) {
    issues.push({ field: "team", message: "Select home or visitor.", severity: "error" });
  }
  if (!draft.unit) {
    issues.push({ field: "unit", message: "Select offense, defense, kick, or receive.", severity: "error" });
  }
  if (!matched) {
    issues.push({
      field: "foulCode",
      message: draft.foulCode.trim()
        ? `No foul on the 2023 card matches “${draft.foulCode.trim()}”.`
        : "Type a foul code or name.",
      severity: "error",
    });
  }
  if (draft.timeRemaining.trim()) {
    if (!TIME_PATTERN.test(draft.timeRemaining.trim())) {
      issues.push({
        field: "timeRemaining",
        message: "Use game clock format M:SS or MM:SS (0:00–12:59).",
        severity: "error",
      });
    }
  } else {
    issues.push({ field: "timeRemaining", message: "Enter time remaining.", severity: "error" });
  }

  if (draft.offenderRole === "player") {
    if (!isPlayerNumber(draft.playerNumber)) {
      issues.push({
        field: "playerNumber",
        message: "Player numbers are 1–99.",
        severity: "error",
      });
    }
  } else {
    extraFields.push({
      field: "offenderName",
      label: draft.offenderRole === "coach" ? "Coach name" : "Nonplayer name",
      reason: "Name is required when the offender is not a numbered player.",
      required: true,
    });
    if (draft.playerNumber.trim()) {
      issues.push({
        field: "playerNumber",
        message: "Clear the jersey number unless this is a player foul.",
        severity: "warning",
      });
    }
    if (draft.offenderName.trim().length < 2) {
      issues.push({
        field: "offenderName",
        message: "Enter the coach or nonplayer name.",
        severity: "error",
      });
    }
  }

  if (!draft.callingOfficial) {
    issues.push({ field: "callingOfficial", message: "Select the calling official.", severity: "error" });
  }
  if (!draft.enforcement) {
    issues.push({ field: "enforcement", message: "Select accept, decline, or offset.", severity: "error" });
  }

  if (draft.yardLine.trim() && !YARD_LINE_PATTERN.test(draft.yardLine.trim())) {
    issues.push({
      field: "yardLine",
      message: "Yard line must be 0–50.",
      severity: "error",
    });
  }
  if (draft.yardLine.trim() && !draft.yardLineSide) {
    issues.push({
      field: "yardLineSide",
      message: "Choose whose yard line.",
      severity: "warning",
    });
  }

  const prior = priorFoulsForOffender(game, draft, draft.id || undefined);
  if (prior.length) {
    const codes = prior.map((item) => item.foulCode).join(", ");
    issues.push({
      field: "playerNumber",
      message: `This ${draft.offenderRole} already has ${prior.length} foul${prior.length === 1 ? "" : "s"} this game (${codes}).`,
      severity: "info",
    });
  }

  if (matched?.sideline && draft.team) {
    const priorSideline = countSidelineFouls(game, draft.team, draft.id || undefined);
    if (priorSideline === 0 && matched.code === "SIDE-WARNING") {
      issues.push({
        field: "foulCode",
        message: "First sideline infraction for this team — warning only, no yardage.",
        severity: "info",
      });
    } else if (priorSideline === 1 && matched.code === "SIDE-INFTC 5 YDS") {
      issues.push({
        field: "foulCode",
        message: "Second sideline infraction — automatically 5 yards.",
        severity: "warning",
      });
    } else if (priorSideline >= 2 && matched.code === "SIDE-INFTC 15 YDS") {
      issues.push({
        field: "foulCode",
        message: `Sideline infraction #${priorSideline + 1} — automatically 15 yards.`,
        severity: "warning",
      });
    }
  }

  if (matched?.unsportsmanlike && draft.team) {
    const priorUsc = countUscFouls(game, draft, draft.id || undefined);
    extraFields.push({
      field: "narrative",
      label: "What was said or done",
      reason: "Unsportsmanlike fouls need a factual description for the referee and state report.",
      required: true,
    });
    extraFields.push({
      field: "coachesInformed",
      label: "Head coaches informed",
      reason: "Record that both head coaches were told the number and the nature of the foul.",
      required: true,
    });
    if (priorUsc >= 1) {
      issues.push({
        field: "foulCode",
        message: "This is a second unsportsmanlike foul on the same offender — automatic DQ.",
        severity: "warning",
      });
      applied.disqualification = true;
    }
  }

  const disqualified = Boolean(applied.disqualification || draft.disqualification || matched?.targeting);
  if (disqualified) {
    extraFields.push({
      field: "narrative",
      label: "Disqualification narrative",
      reason: "DQ / ejection reports need a chronological, factual description.",
      required: true,
    });
    extraFields.push({
      field: "coachesInformed",
      label: "Coaches / administration informed",
      reason: "Confirm the head coach was told the player or nonplayer is disqualified.",
      required: true,
    });
    extraFields.push({
      field: "offenderName",
      label: "Name",
      reason: "Get the name from the head coach for the ejection report.",
      required: draft.offenderRole !== "player",
    });
    if (draft.narrative.trim().length < 20) {
      issues.push({
        field: "narrative",
        message: "Describe what happened in at least a couple of sentences (20+ characters).",
        severity: "error",
      });
    }
    if (!draft.coachesInformed) {
      issues.push({
        field: "coachesInformed",
        message: "Check that the head coach was informed before saving a DQ.",
        severity: "error",
      });
    }
  } else if (matched?.requiresNarrative && draft.narrative.trim().length < 12) {
    extraFields.push({
      field: "narrative",
      label: "Brief description",
      reason: "This foul type is often reviewed after the game.",
      required: true,
    });
    issues.push({
      field: "narrative",
      message: "Add a short factual description.",
      severity: "error",
    });
  }

  if (matched?.illegalForwardPass && draft.unit === "offense") {
    issues.push({
      field: "unit",
      message: "Illegal forward pass by Team A includes loss of down.",
      severity: "info",
    });
  }

  if (matched?.automaticFirstDown) {
    issues.push({
      field: "automaticFirstDown",
      message: `${matched.code} also awards an automatic first down if accepted.`,
      severity: "info",
    });
  }

  const uniqueExtra = extraFields.filter(
    (field, index, list) => list.findIndex((item) => item.field === field.field) === index,
  );

  return {
    matched,
    suggestions,
    applied,
    issues,
    extraFields: uniqueExtra,
  };
}

export function applyResolution(draft: FoulEntry, resolved: ResolveResult): FoulEntry {
  const playerNumber =
    draft.offenderRole === "player"
      ? String(draft.playerNumber ?? "").replace(/[^\d]/g, "")
      : "";
  return {
    ...draft,
    ...resolved.applied,
    playerNumber,
    timeRemaining: draft.timeRemaining.trim(),
    disqualification: Boolean(resolved.applied.disqualification || draft.disqualification),
  };
}

export function canSaveFoul(resolved: ResolveResult): boolean {
  return !resolved.issues.some((issue) => issue.severity === "error");
}

export function formatYards(yards: FoulEntry["yards"]): string {
  if (yards === "warning" || yards === "") return "Warn";
  return `${yards}`;
}
