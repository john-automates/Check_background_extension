"use client";

import { useEffect, useState } from "react";
import { GameForm } from "@/components/GameForm";
import { AppShell } from "@/components/ui";
import { loadStore } from "@/lib/storage";
import type { CrewSize, Game } from "@/lib/types";

export function NewGameClient() {
  const [ready, setReady] = useState(false);
  const [crew, setCrew] = useState<Game["crew"] | undefined>();
  const [reporter, setReporter] = useState("");
  const [crewSize, setCrewSize] = useState<CrewSize>(6);

  useEffect(() => {
    const store = loadStore();
    setCrew(store.defaultCrew);
    setReporter(store.defaultReporter);
    setCrewSize(store.defaultCrewSize);
    setReady(true);
  }, []);

  if (!ready) return <AppShell title="New game">Loading…</AppShell>;

  return (
    <AppShell eyebrow="Start a card" title="New game">
      <GameForm defaultCrew={crew} defaultReporter={reporter} defaultCrewSize={crewSize} />
    </AppShell>
  );
}
