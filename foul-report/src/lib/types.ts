export type Quarter = "1" | "2" | "3" | "4" | "OT";
export type TeamSide = "home" | "visitor";
export type Unit = "offense" | "defense" | "kick" | "receive";
export type Enforcement = "accept" | "decline" | "offset";
export type LiveDead = "live" | "dead";
export type OffenderRole = "player" | "coach" | "nonplayer";
export type OfficialPosition = "R" | "U" | "H" | "L" | "B" | "F" | "D";
export type CrewSize = 6 | 7;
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
  crewSize: CrewSize;
  crew: Crew;
  reporterName: string;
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

export const CREW_POSITIONS: {
  value: OfficialPosition;
  label: string;
  hint: string;
  seventhOnly: boolean;
}[] = [
  { value: "R", label: "R", hint: "Referee", seventhOnly: false },
  { value: "U", label: "U", hint: "Umpire", seventhOnly: false },
  { value: "H", label: "H", hint: "Head Linesman", seventhOnly: false },
  { value: "L", label: "L", hint: "Line Judge", seventhOnly: false },
  { value: "B", label: "B", hint: "Back Judge", seventhOnly: false },
  { value: "F", label: "F", hint: "Field Judge", seventhOnly: false },
  { value: "D", label: "D", hint: "7th official — leave blank on a 6-man crew", seventhOnly: true },
];

export const OFFICIAL_POSITIONS: OfficialPosition[] = CREW_POSITIONS.map((item) => item.value);

export const EMPTY_CREW: Crew = {
  R: "",
  U: "",
  H: "",
  L: "",
  B: "",
  F: "",
  D: "",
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

export function callingOfficialsForGame(game: Pick<Game, "crewSize" | "crew">): OfficialPosition[] {
  return CREW_POSITIONS.filter((position) => {
    if (!position.seventhOnly) return true;
    return game.crewSize === 7 || Boolean(game.crew.D.trim());
  }).map((position) => position.value);
}
