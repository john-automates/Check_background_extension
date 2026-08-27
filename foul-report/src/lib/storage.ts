import { EMPTY_CREW, type Crew, type CrewSize, type Game } from "./types";

const STORAGE_KEY = "hs-foul-report:v2";

export interface Store {
  games: Game[];
  defaultCrew: Crew;
  defaultReporter: string;
  defaultCrewSize: CrewSize;
}

function emptyStore(): Store {
  return {
    games: [],
    defaultCrew: { ...EMPTY_CREW },
    defaultReporter: "",
    defaultCrewSize: 6,
  };
}

function migrateCrew(raw: Record<string, string> | undefined): Crew {
  const source = raw ?? {};
  return {
    R: source.R ?? "",
    U: source.U ?? "",
    H: source.H ?? source.HL ?? "",
    L: source.L ?? source.LJ ?? "",
    B: source.B ?? source.BJ ?? "",
    F: source.F ?? source.FJ ?? "",
    D: source.D ?? source.SJ ?? "",
  };
}

function migrateGame(raw: Game & { reporterPosition?: string; crewSize?: CrewSize }): Game {
  const crew = migrateCrew(raw.crew as unknown as Record<string, string>);
  const crewSize: CrewSize = raw.crewSize ?? (crew.D.trim() ? 7 : 6);
  return {
    ...raw,
    crew,
    crewSize,
    reporterName: raw.reporterName ?? "",
    fouls: raw.fouls ?? [],
  };
}

export function loadStore(): Store {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem("hs-foul-report:v1");
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Store;
    return {
      games: Array.isArray(parsed.games) ? parsed.games.map((game) => migrateGame(game as Game & { reporterPosition?: string })) : [],
      defaultCrew: migrateCrew(parsed.defaultCrew as unknown as Record<string, string>),
      defaultReporter: parsed.defaultReporter ?? "",
      defaultCrewSize: parsed.defaultCrewSize ?? 6,
    };
  } catch {
    return emptyStore();
  }
}

export function saveStore(store: Store): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function upsertGame(game: Game): Game {
  const store = loadStore();
  const next = {
    ...game,
    crew: game.crewSize === 6 ? { ...game.crew, D: "" } : game.crew,
    updatedAt: new Date().toISOString(),
  };
  const index = store.games.findIndex((item) => item.id === game.id);
  if (index >= 0) store.games[index] = next;
  else store.games.unshift(next);
  store.defaultCrew = next.crew;
  store.defaultReporter = next.reporterName;
  store.defaultCrewSize = next.crewSize;
  saveStore(store);
  return next;
}

export function getGame(id: string): Game | null {
  return loadStore().games.find((game) => game.id === id) ?? null;
}

export function deleteGame(id: string): void {
  const store = loadStore();
  store.games = store.games.filter((game) => game.id !== id);
  saveStore(store);
}

export function importGames(games: Game[]): number {
  const store = loadStore();
  let added = 0;
  for (const game of games) {
    if (!game?.id) continue;
    const migrated = migrateGame(game as Game & { reporterPosition?: string });
    const index = store.games.findIndex((item) => item.id === migrated.id);
    if (index >= 0) store.games[index] = migrated;
    else {
      store.games.unshift(migrated);
      added += 1;
    }
  }
  saveStore(store);
  return added;
}
