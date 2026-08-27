import type { FoulDefinition } from "./types";

function foul(
  partial: Omit<FoulDefinition, "aliases" | "lossOfDown" | "automaticFirstDown" | "disqualification" | "unsportsmanlike" | "sideline" | "targeting" | "passInterference" | "illegalForwardPass" | "requiresNarrative"> &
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

export const FOULS: FoulDefinition[] = [
  foul({
    code: "SDL",
    name: "Sideline interference (warning)",
    aliases: ["sideline warning", "bench warning", "sideline"],
    yards: "warning",
    liveDead: "dead",
    sideline: true,
    note: "First sideline infraction is a warning only.",
  }),
  foul({
    code: "ATT",
    name: "Attendant illegally on the field",
    aliases: ["attendant", "trainer on field"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "DOG",
    name: "Delay of game",
    aliases: ["delay", "play clock"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "ENC",
    name: "Encroachment",
    aliases: ["offside", "offsides", "neutral zone", "encroach"],
    yards: 5,
    liveDead: "dead",
    note: "NFHS: defense in the neutral zone before the snap.",
  }),
  foul({
    code: "FS",
    name: "False start",
    aliases: ["false start", "flinch", "simulating snap"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "FKOB",
    name: "Free kick out of bounds",
    aliases: ["kick out of bounds", "squib out"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "FKI",
    name: "Free-kick infraction",
    aliases: ["popup kick", "free kick encroachment"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "HR",
    name: "Helping the runner",
    aliases: ["assisting runner", "pushing runner"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILF",
    name: "Illegal formation",
    aliases: ["formation", "unbalanced", "not on line"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILSH",
    name: "Illegal shift",
    aliases: ["shift", "illegal shift"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILM",
    name: "Illegal motion",
    aliases: ["motion", "two men in motion"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILS",
    name: "Illegal substitution",
    aliases: ["sub", "substitution", "too many men"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "FM5",
    name: "Incidental grasping of the face mask",
    aliases: ["5 yard facemask", "incidental facemask", "face mask 5"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "IDF",
    name: "Ineligible receiver downfield",
    aliases: ["ineligible downfield", "lineman downfield"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "INFC",
    name: "Invalid fair-catch signal",
    aliases: ["invalid fair catch"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILFC",
    name: "Illegal fair-catch signal",
    aliases: ["illegal fair catch"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "ILN",
    name: "Illegal numbering / fewer than seven on the line",
    aliases: ["numbering", "covered slot", "less than seven"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "PLB",
    name: "Planned loose-ball infraction",
    aliases: ["planned fumble", "fumblerooski"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "RIK",
    name: "Running into the kicker",
    aliases: ["run into kicker", "running into kicker"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "RIH",
    name: "Running into the holder",
    aliases: ["run into holder"],
    yards: 5,
    liveDead: "live",
  }),
  foul({
    code: "SDL-5",
    name: "Sideline interference (5 yards)",
    aliases: ["sideline 5", "second sideline"],
    yards: 5,
    liveDead: "dead",
    sideline: true,
    note: "Second sideline infraction is 5 yards.",
  }),
  foul({
    code: "SI",
    name: "Snap infraction",
    aliases: ["snap", "illegal snap"],
    yards: 5,
    liveDead: "dead",
  }),
  foul({
    code: "IFP",
    name: "Illegal forward pass",
    aliases: ["illegal pass", "second forward pass", "pass after line"],
    yards: 5,
    liveDead: "live",
    illegalForwardPass: true,
    note: "Loss of down if by Team A.",
  }),
  foul({
    code: "ING",
    name: "Intentional grounding",
    aliases: ["grounding", "intentional grounding"],
    yards: 5,
    liveDead: "live",
    lossOfDown: true,
  }),
  foul({
    code: "ILH",
    name: "Illegally handing the ball forward",
    aliases: ["illegal handoff", "handing forward"],
    yards: 5,
    liveDead: "live",
    lossOfDown: true,
  }),
  foul({
    code: "ILT",
    name: "Illegal touching",
    aliases: ["illegal touching", "ineligible touching"],
    yards: 5,
    liveDead: "live",
    lossOfDown: true,
  }),
  foul({
    code: "HLD",
    name: "Holding",
    aliases: ["hold", "holding", "ofh", "deh", "offensive holding", "defensive holding"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "IBFK",
    name: "Illegal block on a free kick",
    aliases: ["block on kickoff"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "IBB",
    name: "Illegal block in the back",
    aliases: ["block in the back", "bib", "in the back"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "IUH",
    name: "Illegal use of hands / arms",
    aliases: ["hands to the face", "illegal hands", "interlocked blocking"],
    yards: 10,
    liveDead: "live",
  }),
  foul({
    code: "IHC",
    name: "Illegal helmet contact",
    aliases: ["spear", "butt block", "face tackle", "spearing"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "UNR",
    name: "Unnecessary roughness",
    aliases: ["personal foul", "late hit", "piling on", "unr"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "CHP",
    name: "Chop block",
    aliases: ["chop"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "CLP",
    name: "Clipping",
    aliases: ["clip"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "DFP",
    name: "Contact against a defenseless player",
    aliases: ["defenseless", "defenseless receiver"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "OPI",
    name: "Offensive pass interference",
    aliases: ["opi", "offensive pi", "pick"],
    yards: 15,
    liveDead: "live",
    passInterference: "offense",
  }),
  foul({
    code: "DPI",
    name: "Defensive pass interference",
    aliases: ["dpi", "defensive pi", "pi", "pass interference", "face guarding"],
    yards: 15,
    liveDead: "live",
    passInterference: "defense",
  }),
  foul({
    code: "FMPF",
    name: "Personal foul — grasping the face mask",
    aliases: ["15 yard facemask", "facemask", "face mask", "grabbing mask"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "HRS",
    name: "Horse-collar tackle",
    aliases: ["horse collar", "horsecollar"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "BSB",
    name: "Illegal blindside block",
    aliases: ["blindside", "blind side"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "IBBW",
    name: "Illegal block below the waist",
    aliases: ["cut block", "below the waist", "crackback"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "ILP",
    name: "Illegal participation",
    aliases: ["12 men", "too many on field", "participation"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "DBPF",
    name: "Dead-ball personal foul",
    aliases: ["dead ball personal", "after the play"],
    yards: 15,
    liveDead: "dead",
  }),
  foul({
    code: "PF",
    name: "Personal foul",
    aliases: ["pf", "illegal personal contact"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "ILK",
    name: "Illegally kicking the ball",
    aliases: ["illegal kick"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "ILB",
    name: "Illegally batting the ball",
    aliases: ["illegal bat", "batting"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "KCI",
    name: "Kick-catching interference",
    aliases: ["kick catch", "fair catch interference", "kci"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "SDL-15",
    name: "Sideline interference (15 yards)",
    aliases: ["sideline 15", "third sideline"],
    yards: 15,
    liveDead: "dead",
    sideline: true,
    note: "Third and subsequent sideline infractions are 15 yards.",
  }),
  foul({
    code: "TGT",
    name: "Targeting",
    aliases: ["target", "forcible contact to the head", "launch"],
    yards: 15,
    liveDead: "live",
    targeting: true,
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "TRP",
    name: "Tripping",
    aliases: ["trip"],
    yards: 15,
    liveDead: "live",
  }),
  foul({
    code: "USC",
    name: "Unsportsmanlike conduct",
    aliases: ["uns", "unsportsmanlike", "taunt", "taunting", "cursing", "profanity"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    requiresNarrative: true,
    note: "A second USC on the same player or nonplayer is a disqualification.",
  }),
  foul({
    code: "RTK",
    name: "Roughing the kicker",
    aliases: ["roughing kicker"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RTH",
    name: "Roughing the holder",
    aliases: ["roughing holder"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RTP",
    name: "Roughing the passer",
    aliases: ["roughing passer", "hit on qb"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "RTS",
    name: "Roughing the snapper",
    aliases: ["roughing snapper"],
    yards: 15,
    liveDead: "live",
    automaticFirstDown: true,
  }),
  foul({
    code: "USC-DQ",
    name: "Second unsportsmanlike conduct (DQ)",
    aliases: ["second usc", "two unsportsmanlike"],
    yards: 15,
    liveDead: "dead",
    unsportsmanlike: true,
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "FGT",
    name: "Fighting",
    aliases: ["fight", "punch", "swinging"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "PF-DQ",
    name: "Flagrant personal foul (DQ)",
    aliases: ["flagrant", "flagrant personal"],
    yards: 15,
    liveDead: "live",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "CGO",
    name: "Contacting a game official (DQ)",
    aliases: ["contact official", "shoving official", "bump official"],
    yards: 15,
    liveDead: "dead",
    disqualification: true,
    requiresNarrative: true,
  }),
  foul({
    code: "SKK",
    name: "Striking, kicking, or kneeing (DQ)",
    aliases: ["striking", "kicking opponent", "kneeing"],
    yards: 15,
    liveDead: "live",
    disqualification: true,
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
  const exact = FOULS_BY_CODE.get(codeOrQuery.toUpperCase());
  if (exact) return exact;
  const matches = searchFouls(codeOrQuery);
  return matches[0] ?? null;
}
