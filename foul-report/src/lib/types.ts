export type Quarter = "1" | "2" | "3" | "4" | "OT";
export type TeamSide = "home" | "visitor";
export type Unit = "offense" | "defense" | "kick" | "receive";
export type Enforcement = "accept" | "decline" | "offset";
export type LiveDead = "live" | "dead";
export type OffenderRole = "player" | "coach" | "nonplayer";
export type OfficialPosition =
  | "R"
  | "U"
  | "HL"
  | "LJ"
  | "BJ"
  | "FJ"
  | "SJ"
  | "C"
  | "ECO";
export type Level = "varsity" | "jv" | "soph" | "frosh";
export type GameStatus = "in_progress" | "final";
export type Yards = number | "warning";

export interface FoulDefinition {
  code: string;
  name: string;
  aliases: string[];
  yards: Yards;
  liveDead: LiveDead;
  lossOfDown: boolean;
  automaticFirstDown: boolean;
  disqualification: boolean;
  unsportsmanlike: boolean;
  sideline: boolean;
  targeting: boolean;
  passInterference: "offense" | "defense" | null;
  illegalForwardPass: boolean;
  requiresNarrative: boolean;
  note?: string;
}

export interface FoulEntry {
  id: string;
  quarter: Quarter | "";
  timeRemaining: string;
  team: TeamSide | "";
  unit: Unit | "";
  foulCode: string;
  yards: Yards | "";
  liveDead: LiveDead | "";
  playerNumber: string;
  offenderRole: OffenderRole;
  offenderName: string;
  callingOfficial: OfficialPosition | "";
  enforcement: Enforcement | "";
  lossOfDown: boolean;
  automaticFirstDown: boolean;
  disqualification: boolean;
  halfDistance: boolean;
  coachesInformed: boolean;
  narrative: string;
  yardLine: string;
  yardLineSide: TeamSide | "";
  hudlPlay: string;
  createdAt: string;
}

export type Crew = Record<OfficialPosition, string>;

export interface Game {
  id: string;
  createdAt: string;
  updatedAt: string;
  date: string;
  kickoffTime: string;
  endTime: string;
  location: string;
  level: Level;
  homeTeam: string;
  visitorTeam: string;
  homeScore: number;
  visitorScore: number;
  overtimePeriods: number;
  crew: Crew;
  reporterName: string;
  reporterPosition: OfficialPosition;
  fouls: FoulEntry[];
  notes: string;
  status: GameStatus;
}

export interface FieldIssue {
  field: keyof FoulEntry | "game";
  message: string;
  severity: "error" | "warning" | "info";
}

export interface ExtraField {
  field: keyof FoulEntry;
  label: string;
  reason: string;
  required: boolean;
}

export interface ResolveResult {
  matched: FoulDefinition | null;
  suggestions: FoulDefinition[];
  applied: Partial<FoulEntry>;
  issues: FieldIssue[];
  extraFields: ExtraField[];
}

export const OFFICIAL_POSITIONS: OfficialPosition[] = [
  "R",
  "U",
  "HL",
  "LJ",
  "BJ",
  "FJ",
  "SJ",
  "C",
  "ECO",
];

export const EMPTY_CREW: Crew = {
  R: "",
  U: "",
  HL: "",
  LJ: "",
  BJ: "",
  FJ: "",
  SJ: "",
  C: "",
  ECO: "",
};

export function emptyFoul(): FoulEntry {
  return {
    id: "",
    quarter: "",
    timeRemaining: "",
    team: "",
    unit: "",
    foulCode: "",
    yards: "",
    liveDead: "",
    playerNumber: "",
    offenderRole: "player",
    offenderName: "",
    callingOfficial: "",
    enforcement: "accept",
    lossOfDown: false,
    automaticFirstDown: false,
    disqualification: false,
    halfDistance: false,
    coachesInformed: false,
    narrative: "",
    yardLine: "",
    yardLineSide: "",
    hudlPlay: "",
    createdAt: "",
  };
}
