import { EMPTY_CREW, type Game } from "./types";

const STORAGE_KEY = "hs-foul-report:v1";

export interface Store {
  games: Game[];
  defaultCrew: Game["crew"];
  defaultReporter: string;
}

function emptyStore(): Store {
  return {
    games: [],
    defaultCrew: { ...EMPTY_CREW },
    defaultReporter: "",
  };
}

export function loadStore(): Store {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Store;
    return {
      games: Array.isArray(parsed.games) ? parsed.games : [],
      defaultCrew: { ...EMPTY_CREW, ...(parsed.defaultCrew ?? {}) },
      defaultReporter: parsed.defaultReporter ?? "",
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
  const index = store.games.findIndex((item) => item.id === game.id);
  const next = { ...game, updatedAt: new Date().toISOString() };
  if (index >= 0) store.games[index] = next;
  else store.games.unshift(next);
  store.defaultCrew = next.crew;
  store.defaultReporter = next.reporterName;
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
    const index = store.games.findIndex((item) => item.id === game.id);
    if (index >= 0) store.games[index] = game;
    else {
      store.games.unshift(game);
      added += 1;
    }
  }
  saveStore(store);
  return added;
}
