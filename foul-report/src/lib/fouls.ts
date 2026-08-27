import type { FoulDefinition } from "./types";

function foul(
  partial: Omit<
    FoulDefinition,
    | "aliases"
    | "lossOfDown"
    | "automaticFirstDown"
    | "disqualification"
    | "unsportsmanlike"
    | "sideline"
    | "targeting"
    | "passInterference"
    | "illegalForwardPass"
    | "requiresNarrative"
  > &
    Partial<FoulDefinition>,
): FoulDefinition {
  return {
    aliases: [],
    lossOfDown: false,
    automaticFirstDown: false,
    disqualification: false,
    unsportsmanlike: false,
    sideline: false,
    targeting: false,
    passInterference: null,
    illegalForwardPass: false,
    requiresNarrative: false,
    ...partial,
  };
}

/** Codes from Joshua Day / UHSFOA Foul Codes-2023 sheet. */
export const FOULS: FoulDefinition[] = [
  foul({ code: "BAT", name: "Illegal batting", aliases: ["ilb", "batting"], yards: 15, liveDead: "live" }),
  foul({ code: "BBW", name: "Blocking below the waist", aliases: ["ibbw", "cut block", "below the waist"], yards: 15, liveDead: "live" }),
  foul({ code: "BLI", name: "Blindside block", aliases: ["bsb", "blindside", "blind side"], yards: 15, liveDead: "live" }),
  foul({
    code: "BTH",
    name: "Blow to the head / targeting",
    aliases: ["tgt", "target", "targeting", "blow to head"],
    yards: 15,
    liveDead: "live",
    targeting: true,
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({ code: "CHB", name: "Chop block", aliases: ["chp", "chop"], yards: 15, liveDead: "live" }),
  foul({ code: "CLP", name: "Clipping", aliases: ["clip"], yards: 15, liveDead: "live" }),
  foul({
    code: "DH",
    name: "Holding, defense",
    aliases: ["deh", "defensive holding", "hold", "holding", "hld"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "DOD",
    name: "Delay of game, offense",
    aliases: ["delay", "play clock"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "DOG",
    name: "Delay of game, defense",
    aliases: ["delay defense"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "DPI",
    name: "Pass interference, defense",
    aliases: ["pi", "pass interference", "defensive pi", "face guarding"],
    yards: 15,
    liveDead: "live",
    passInterference: "defense",
  }),
  foul({
    code: "DSQ",
    name: "Disqualification",
    aliases: ["dq", "ejection", "usc-dq"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "ENC",
    name: "Encroachment",
    aliases: ["offside", "offsides", "neutral zone", "encroach"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({ code: "EQV", name: "Equipment violation", aliases: ["equipment", "eqp"], yards: 5, liveDead: "dead" }),
  foul({
    code: "FIGHT-1ST",
    name: "Fighting, first half",
    aliases: ["fight", "fighting"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "FIGHT-2ND",
    name: "Fighting, second half",
    aliases: ["fighting second"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "FIGHT-BEFORE",
    name: "Fighting before the game",
    aliases: ["fighting before"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "FIGHT-HALF",
    name: "Fighting at halftime",
    aliases: ["fighting half"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "FMF",
    name: "Face mask (5 yards)",
    aliases: ["fm5", "incidental facemask", "5 yard facemask"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "FMM",
    name: "Face mask (15 yards)",
    aliases: ["fmpf", "facemask", "face mask", "15 yard facemask", "grabbing mask"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "FST",
    name: "False start",
    aliases: ["fs", "false start", "flinch"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({ code: "HCT", name: "Horse-collar tackle", aliases: ["hrs", "horse collar", "horsecollar"], yards: 15, liveDead: "live" }),
  foul({
    code: "HDR",
    name: "Hit on a defenseless receiver",
    aliases: ["dfp", "defenseless", "defenseless receiver"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "HELP-RNR",
    name: "Helping the runner",
    aliases: ["hr", "assisting runner", "pushing runner"],
    yards: 5,
    liveDead: "live",
  }),
  foul({ code: "HTF", name: "Hands to the face", aliases: ["iuh", "illegal hands"], yards: 10, liveDead: "live" }),
  foul({ code: "HUR", name: "Hurdling", aliases: ["hurdle"], yards: 15, liveDead: "live" }),
  foul({ code: "IBB", name: "Illegal block in the back", aliases: ["bib", "in the back", "block in the back"], yards: 10, liveDead: "live" }),
  foul({ code: "ICB", name: "Illegal crackback", aliases: ["crackback"], yards: 15, liveDead: "live" }),
  foul({
    code: "ICS",
    name: "Illegal contact with the snapper",
    aliases: ["rts", "roughing snapper"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({ code: "IDP", name: "Ineligible receiver downfield", aliases: ["idf", "ineligible downfield"], yards: 5, liveDead: "live" }),
  foul({ code: "IFK", name: "Illegal free-kick formation", aliases: ["fki", "free kick formation"], yards: 5, liveDead: "dead" }),
  foul({
    code: "IFP",
    name: "Illegal forward pass",
    aliases: ["illegal pass", "second forward pass"],
    yards: 5,
    liveDead: "live",
    illegalForwardPass: true,
    note: "Loss of down if by Team A.",
  }),
  foul({ code: "IKB", name: "Illegally kicking the ball", aliases: ["ilk", "illegal kick", "kik"], yards: 15, liveDead: "live" }),
  foul({ code: "ILF", name: "Illegal formation", aliases: ["formation"], yards: 5, liveDead: "live" }),
  foul({ code: "ILM", name: "Illegal motion", aliases: ["motion"], yards: 5, liveDead: "live" }),
  foul({ code: "ILP", name: "Illegal participation", aliases: ["12 men", "too many on field"], yards: 15, liveDead: "live" }),
  foul({ code: "ILS", name: "Illegal substitution", aliases: ["sub", "substitution"], yards: 5, liveDead: "dead" }),
  foul({
    code: "ING",
    name: "Intentional grounding",
    aliases: ["grounding"],
    yards: 5,
    liveDead: "live",
    lossOfDown: true,
  }),
  foul({ code: "INL", name: "Interlocking legs", aliases: ["interlocked"], yards: 10, liveDead: "live" }),
  foul({ code: "ISH", name: "Illegal shift", aliases: ["ilsh", "shift"], yards: 5, liveDead: "live" }),
  foul({ code: "ISP", name: "Illegal snap", aliases: ["si", "snap infraction"], yards: 5, liveDead: "dead" }),
  foul({
    code: "ITP",
    name: "Illegal touching of a forward pass",
    aliases: ["ilt", "illegal touching"],
    yards: 5,
    liveDead: "live",
    lossOfDown: true,
  }),
  foul({ code: "KCI", name: "Kick-catch interference", aliases: ["kick catch", "fair catch interference"], yards: 15, liveDead: "live" }),
  foul({ code: "KIK", name: "Illegal kick", aliases: ["kicking"], yards: 15, liveDead: "live" }),
  foul({ code: "KOB", name: "Free kick out of bounds", aliases: ["fkob", "kick out of bounds"], yards: 5, liveDead: "live" }),
  foul({ code: "LTO", name: "Late hit out of bounds", aliases: ["late hit oob"], yards: 15, liveDead: "live" }),
  foul({
    code: "LTP",
    name: "Late hit / piling on",
    aliases: ["late hit", "piling on"],
    yards: 15,
    liveDead: "live",
  }),
  foul({ code: "OFK", name: "Offside, kicking team", aliases: ["kicking offside"], yards: 5, liveDead: "dead" }),
  foul({ code: "OFO", name: "Offside, offense", aliases: ["offensive offside"], yards: 5, liveDead: "dead" }),
  foul({
    code: "OH",
    name: "Holding, offense",
    aliases: ["ofh", "offensive holding", "hld"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "OPI",
    name: "Pass interference, offense",
    aliases: ["offensive pi", "pick"],
    yards: 15,
    liveDead: "live",
    passInterference: "offense",
  }),
  foul({
    code: "RGH-HLDR",
    name: "Roughing the kicker / holder (15 yards)",
    aliases: ["rtk", "rth", "roughing kicker", "roughing holder"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RGH-KICK",
    name: "Roughing the free kicker",
    aliases: ["roughing free kicker"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RGH-PASS",
    name: "Roughing the passer",
    aliases: ["rtp", "roughing passer", "hit on qb"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RNH",
    name: "Running into the kicker / holder (5 yards)",
    aliases: ["rik", "rih", "run into kicker"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "SIDE-WARNING",
    name: "Sideline warning",
    aliases: ["sdl", "sideline", "sideline warning", "bench warning"],
    yards: "warning",
    liveDead: "dead",
    sideline: true,
    note: "First sideline infraction is a warning only.",
  }),
  foul({
    code: "SIDE-INFTC 5 YDS",
    name: "Sideline interference — 5 yards",
    aliases: ["sdl-5", "sideline 5", "second sideline", "side-inftc 5"],
    yards: 5,
    liveDead: "dead",
    sideline: true,
  }),
  foul({
    code: "SIDE-INFTC 15 YDS",
    name: "Sideline interference — 15 yards",
    aliases: ["sdl-15", "sideline 15", "third sideline", "side-inftc 15"],
    yards: 15,
    liveDead: "dead",
    sideline: true,
  }),
  foul({
    code: "SKE",
    name: "Striking, kicking, kneeing, elbowing",
    aliases: ["skk", "striking", "kneeing"],
    yards: 15,
    liveDead: "live",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({ code: "TRIP", name: "Tripping", aliases: ["trp", "trip"], yards: 15, liveDead: "live" }),
  foul({ code: "UFT", name: "Unfair tactics", aliases: ["unfair"], yards: 15, liveDead: "dead", requiresNarrative: true }),
  foul({
    code: "UNA-BENCH",
    name: "Unsportsmanlike act / bench",
    aliases: ["bench uns", "usc bench"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNR",
    name: "Unnecessary roughness",
    aliases: ["personal foul", "pf"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "UNS-DEA",
    name: "Unsportsmanlike — delayed / excessive act",
    aliases: ["usc", "uns", "unsportsmanlike", "delayed act"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNS-LANGUAGE",
    name: "Unsportsmanlike — abusive language",
    aliases: ["usc", "uns", "language", "cursing", "profanity"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNS-OTHER",
    name: "Unsportsmanlike — other",
    aliases: ["usc", "uns", "unsportsmanlike"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNS-RHT",
    name: "Unsportsmanlike — removal of helmet",
    aliases: ["helmet off", "removed helmet"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNS-STB",
    name: "Unsportsmanlike — spiking / throwing the ball",
    aliases: ["spike", "throwing ball"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
  foul({
    code: "UNS-TAU",
    name: "Unsportsmanlike — taunting / baiting",
    aliases: ["taunt", "taunting", "baiting"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
  }),
];

export const FOULS_BY_CODE = new Map(FOULS.map((item) => [item.code, item]));

export function compactText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function scoreFoulMatch(foul: FoulDefinition, query: string): number {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return 0;
  const compact = compactText(trimmed);
  const code = compactText(foul.code);
  const name = foul.name.toLowerCase();
  const aliases = foul.aliases.map((alias) => alias.toLowerCase());

  if (code === compact) return 100;
  if (code.startsWith(compact) && compact.length >= 2) return 90;
  if (aliases.some((alias) => compactText(alias) === compact)) return 85;
  if (name === trimmed) return 80;
  if (name.startsWith(trimmed) && trimmed.length >= 3) return 70;
  if (aliases.some((alias) => alias === trimmed || alias.startsWith(trimmed))) return 65;
  if (name.includes(trimmed)) return 50;
  if (aliases.some((alias) => alias.includes(trimmed))) return 45;
  if (compact.length >= 3 && code.includes(compact)) return 40;
  return 0;
}

export function searchFouls(query: string, catalog: FoulDefinition[] = FOULS): FoulDefinition[] {
  const trimmed = query.trim();
  if (!trimmed) return catalog;
  return catalog
    .map((item) => ({ item, score: scoreFoulMatch(item, trimmed) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map((entry) => entry.item);
}

export function findFoul(codeOrQuery: string): FoulDefinition | null {
  const exact = FOULS_BY_CODE.get(codeOrQuery.toUpperCase()) ?? FOULS_BY_CODE.get(codeOrQuery);
  if (exact) return exact;
  const matches = searchFouls(codeOrQuery);
  return matches[0] ?? null;
}
