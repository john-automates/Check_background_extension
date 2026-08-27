import { formatYards } from "./resolve";
import type { FoulEntry, Game, TeamSide } from "./types";

export function teamName(game: Game, side: TeamSide | ""): string {
  if (side === "home") return game.homeTeam || "Home";
  if (side === "visitor") return game.visitorTeam || "Visitor";
  return "—";
}

export function teamAbbrev(game: Game, side: TeamSide | ""): string {
  if (side === "home") return (game.homeTeam || "H").slice(0, 3).toUpperCase();
  if (side === "visitor") return (game.visitorTeam || "V").slice(0, 3).toUpperCase();
  return "—";
}

export interface GameStats {
  home: number;
  visitor: number;
  accepted: number;
  declined: number;
  offset: number;
  disqualifications: number;
  unsportsmanlike: number;
  byCode: { code: string; count: number }[];
}

export function summarizeGame(game: Game): GameStats {
  const counts = new Map<string, number>();
  let home = 0;
  let visitor = 0;
  let accepted = 0;
  let declined = 0;
  let offset = 0;
  let disqualifications = 0;
  let unsportsmanlike = 0;

  for (const foul of game.fouls) {
    if (foul.team === "home") home += 1;
    if (foul.team === "visitor") visitor += 1;
    if (foul.enforcement === "accept") accepted += 1;
    if (foul.enforcement === "decline") declined += 1;
    if (foul.enforcement === "offset") offset += 1;
    if (foul.disqualification) disqualifications += 1;
    if (foul.foulCode.startsWith("UNS") || foul.foulCode === "UNA-BENCH") unsportsmanlike += 1;
    counts.set(foul.foulCode, (counts.get(foul.foulCode) ?? 0) + 1);
  }

  const byCode = [...counts.entries()]
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  return { home, visitor, accepted, declined, offset, disqualifications, unsportsmanlike, byCode };
}

export function foulSummaryLine(game: Game, foul: FoulEntry): string {
  const who =
    foul.offenderRole === "player"
      ? `#${foul.playerNumber || "—"}`
      : foul.offenderName || foul.offenderRole;
  return [
    `Q${foul.quarter || "—"}`,
    foul.timeRemaining || "--:--",
    teamAbbrev(game, foul.team),
    foul.unit ? foul.unit[0]!.toUpperCase() : "—",
    foul.foulCode || "?",
    formatYards(foul.yards),
    who,
    foul.enforcement ? foul.enforcement[0]!.toUpperCase() : "—",
    foul.callingOfficial || "—",
  ].join("  ");
}

export function toCsv(game: Game): string {
  const headers = [
    "Quarter",
    "Time",
    "Team",
    "Unit",
    "Foul",
    "Yards",
    "Live/Dead",
    "Player",
    "Role",
    "Name",
    "Official",
    "Enforcement",
    "LOD",
    "Auto 1st",
    "DQ",
    "Half distance",
    "Coaches informed",
    "Yard line",
    "Hudl",
    "Narrative",
  ];
  const rows = game.fouls.map((foul) => [
    foul.quarter,
    foul.timeRemaining,
    foul.team === "home" ? game.homeTeam : game.visitorTeam,
    foul.unit,
    foul.foulCode,
    formatYards(foul.yards),
    foul.liveDead,
    foul.playerNumber,
    foul.offenderRole,
    foul.offenderName,
    foul.callingOfficial,
    foul.enforcement,
    foul.lossOfDown ? "Y" : "",
    foul.automaticFirstDown ? "Y" : "",
    foul.disqualification ? "Y" : "",
    foul.halfDistance ? "Y" : "",
    foul.coachesInformed ? "Y" : "",
    [foul.yardLine, foul.yardLineSide].filter(Boolean).join(" "),
    foul.hudlPlay,
    foul.narrative.replaceAll('"', '""'),
  ]);
  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell ?? ""}"`).join(","))
    .join("\n");
}
