"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CREW_POSITIONS,
  type CrewSize,
  type Game,
  type Level,
  type OfficialPosition,
} from "@/lib/types";
import { createGame } from "@/lib/sample";
import { upsertGame } from "@/lib/storage";
import { ChipGroup, FieldLabel, fieldClassName } from "./ChipGroup";
import { GhostButton, PrimaryButton } from "./ui";

const LEVELS: { value: Level; label: string }[] = [
  { value: "varsity", label: "Varsity" },
  { value: "jv", label: "JV" },
  { value: "soph", label: "Soph" },
  { value: "frosh", label: "Frosh" },
];

export function GameForm({
  initial,
  defaultCrew,
  defaultReporter,
  defaultCrewSize,
}: {
  initial?: Game;
  defaultCrew?: Game["crew"];
  defaultReporter?: string;
  defaultCrewSize?: CrewSize;
}) {
  const router = useRouter();
  const [game, setGame] = useState<Game>(() => {
    if (initial) return initial;
    const next = createGame();
    if (defaultCrew) next.crew = { ...next.crew, ...defaultCrew };
    if (defaultReporter) next.reporterName = defaultReporter;
    if (defaultCrewSize) next.crewSize = defaultCrewSize;
    return next;
  });

  function update<K extends keyof Game>(key: K, value: Game[K]) {
    setGame((current) => ({ ...current, [key]: value }));
  }

  function updateCrew(position: OfficialPosition, value: string) {
    setGame((current) => ({ ...current, crew: { ...current.crew, [position]: value } }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!game.homeTeam.trim() || !game.visitorTeam.trim()) return;
    const saved = upsertGame(game);
    router.push(`/games/${saved.id}`);
  }

  const crewFields = CREW_POSITIONS.filter(
    (position) => game.crewSize === 7 || !position.seventhOnly,
  );

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <FieldLabel>Home</FieldLabel>
          <input
            required
            className={fieldClassName}
            value={game.homeTeam}
            onChange={(event) => update("homeTeam", event.target.value)}
          />
        </label>
        <label>
          <FieldLabel>Visitor</FieldLabel>
          <input
            required
            className={fieldClassName}
            value={game.visitorTeam}
            onChange={(event) => update("visitorTeam", event.target.value)}
          />
        </label>
      </div>

      <ChipGroup
        label="Level"
        options={LEVELS}
        value={game.level}
        onChange={(value) => update("level", value)}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <label>
          <FieldLabel>Date</FieldLabel>
          <input
            type="date"
            className={fieldClassName}
            value={game.date}
            onChange={(event) => update("date", event.target.value)}
          />
        </label>
        <label>
          <FieldLabel>Kickoff</FieldLabel>
          <input
            type="time"
            className={fieldClassName}
            value={game.kickoffTime}
            onChange={(event) => update("kickoffTime", event.target.value)}
          />
        </label>
        <label>
          <FieldLabel>Site</FieldLabel>
          <input
            className={fieldClassName}
            placeholder="Memorial Stadium"
            value={game.location}
            onChange={(event) => update("location", event.target.value)}
          />
        </label>
      </div>

      <label>
        <FieldLabel>FR — Foul reporter (sideline)</FieldLabel>
        <input
          className={fieldClassName}
          placeholder="Who is filling out this card"
          value={game.reporterName}
          onChange={(event) => update("reporterName", event.target.value)}
        />
      </label>

      <ChipGroup
        label="Crew size"
        options={[
          { value: "6", label: "6 officials" },
          { value: "7", label: "7 officials" },
        ]}
        value={String(game.crewSize) as "6" | "7"}
        onChange={(value) => update("crewSize", Number(value) as CrewSize)}
      />
      {game.crewSize === 6 ? (
        <p className="text-sm text-muted">D stays empty on a 6-man crew.</p>
      ) : null}

      <div>
        <h2 className="mb-3 font-display text-xl uppercase tracking-wide">Crew</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {crewFields.map((position) => (
            <label key={position.value}>
              <FieldLabel>
                {position.label}
                <span className="ml-2 font-sans text-[10px] tracking-normal text-muted">
                  {position.hint}
                </span>
              </FieldLabel>
              <input
                className={fieldClassName}
                value={game.crew[position.value]}
                onChange={(event) => updateCrew(position.value, event.target.value)}
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <PrimaryButton type="submit">Open game card</PrimaryButton>
        <GhostButton type="button" onClick={() => router.push("/")}>
          Cancel
        </GhostButton>
      </div>
    </form>
  );
}
