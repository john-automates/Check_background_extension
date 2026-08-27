import { createId, todayIsoDate } from "./ids";
import type { Game } from "./types";
import { EMPTY_CREW } from "./types";

export function createGame(): Game {
  const now = new Date().toISOString();
  return {
    id: createId(),
    createdAt: now,
    updatedAt: now,
    date: todayIsoDate(),
    kickoffTime: "19:00",
    endTime: "",
    location: "",
    level: "varsity",
    homeTeam: "",
    visitorTeam: "",
    homeScore: 0,
    visitorScore: 0,
    overtimePeriods: 0,
    crewSize: 6,
    crew: { ...EMPTY_CREW },
    reporterName: "",
    fouls: [],
    notes: "",
    status: "in_progress",
  };
}

export function createSampleGame(): Game {
  const game = createGame();
  game.homeTeam = "Lincoln";
  game.visitorTeam = "Westfield";
  game.location = "Lincoln Memorial Stadium";
  game.level = "varsity";
  game.reporterName = "J. Day";
  game.crewSize = 6;
  game.crew = {
    ...EMPTY_CREW,
    R: "Day",
    U: "Lopez",
    H: "Nguyen",
    L: "Brooks",
    B: "Patel",
    F: "Kim",
    D: "",
  };
  game.homeScore = 21;
  game.visitorScore = 14;
  game.fouls = [
    {
      id: createId(),
      quarter: "1",
      timeRemaining: "9:42",
      team: "home",
      unit: "offense",
      foulCode: "FST",
      yards: 5,
      liveDead: "dead",
      playerNumber: "72",
      offenderRole: "player",
      offenderName: "",
      callingOfficial: "U",
      enforcement: "accept",
      lossOfDown: false,
      automaticFirstDown: false,
      disqualification: false,
      halfDistance: false,
      coachesInformed: false,
      narrative: "",
      yardLine: "28",
      yardLineSide: "home",
      hudlPlay: "18",
      createdAt: new Date().toISOString(),
    },
    {
      id: createId(),
      quarter: "2",
      timeRemaining: "4:11",
      team: "visitor",
      unit: "defense",
      foulCode: "DH",
      yards: 10,
      liveDead: "live",
      playerNumber: "54",
      offenderRole: "player",
      offenderName: "",
      callingOfficial: "H",
      enforcement: "accept",
      lossOfDown: false,
      automaticFirstDown: false,
      disqualification: false,
      halfDistance: false,
      coachesInformed: false,
      narrative: "",
      yardLine: "41",
      yardLineSide: "visitor",
      hudlPlay: "46",
      createdAt: new Date().toISOString(),
    },
    {
      id: createId(),
      quarter: "3",
      timeRemaining: "6:20",
      team: "home",
      unit: "defense",
      foulCode: "UNS-LANGUAGE",
      yards: 15,
      liveDead: "dead",
      playerNumber: "12",
      offenderRole: "player",
      offenderName: "",
      callingOfficial: "R",
      enforcement: "accept",
      lossOfDown: false,
      automaticFirstDown: false,
      disqualification: false,
      halfDistance: false,
      coachesInformed: true,
      narrative: "After the tackle, #12 stood over the runner and used profanity directed at an opponent.",
      yardLine: "33",
      yardLineSide: "visitor",
      hudlPlay: "71",
      createdAt: new Date().toISOString(),
    },
  ];
  return game;
}
