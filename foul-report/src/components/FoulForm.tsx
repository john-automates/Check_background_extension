"use client";

import { useEffect, useState } from "react";
import { FOULS } from "@/lib/fouls";
import { createId } from "@/lib/ids";
import {
  applyResolution,
  canSaveFoul,
  formatYards,
  resolveFoul,
} from "@/lib/resolve";
import type { FoulEntry, Game, OfficialPosition, TeamSide, Unit } from "@/lib/types";
import { emptyFoul } from "@/lib/types";
import { ChipGroup, FieldLabel, fieldClassName } from "./ChipGroup";
import { GhostButton, PrimaryButton } from "./ui";

const QUARTERS = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "OT", label: "OT" },
] as const;

const UNITS: { value: Unit; label: string }[] = [
  { value: "offense", label: "Offense" },
  { value: "defense", label: "Defense" },
  { value: "kick", label: "Kick" },
  { value: "receive", label: "Receive" },
];

const POSITIONS: { value: OfficialPosition; label: string }[] = [
  { value: "R", label: "R" },
  { value: "U", label: "U" },
  { value: "HL", label: "HL" },
  { value: "LJ", label: "LJ" },
  { value: "BJ", label: "BJ" },
  { value: "FJ", label: "FJ" },
  { value: "SJ", label: "SJ" },
  { value: "C", label: "C" },
];

function teamOptions(game: Game): { value: TeamSide; label: string }[] {
  return [
    { value: "home", label: game.homeTeam || "Home" },
    { value: "visitor", label: game.visitorTeam || "Visitor" },
  ];
}

export function FoulForm({
  game,
  initial,
  onSave,
  onCancel,
}: {
  game: Game;
  initial?: FoulEntry | null;
  onSave: (entry: FoulEntry) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState(initial?.foulCode ?? "");
  const [draft, setDraft] = useState<FoulEntry>(() => {
    if (initial) return { ...initial };
    const last = game.fouls.at(-1);
    return {
      ...emptyFoul(),
      quarter: last?.quarter || "1",
      timeRemaining: last?.timeRemaining || "",
      callingOfficial: last?.callingOfficial || game.reporterPosition,
    };
  });

  useEffect(() => {
    if (!initial) return;
    setDraft({ ...initial });
    setQuery(initial.foulCode);
  }, [initial]);

  const working = { ...draft, foulCode: query };
  const resolved = resolveFoul(working, game);

  function update<K extends keyof FoulEntry>(key: K, value: FoulEntry[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function selectCode(code: string) {
    setQuery(code);
    setDraft((current) => ({ ...current, foulCode: code }));
  }

  function handleSave() {
    if (!canSaveFoul(resolved)) return;
    const now = new Date().toISOString();
    const next = applyResolution(
      {
        ...working,
        id: draft.id || createId(),
        createdAt: draft.createdAt || now,
      },
      resolved,
    );
    onSave(next);
  }

  const extra = new Set(resolved.extraFields.map((field) => field.field));
  const showNarrative = extra.has("narrative") || draft.narrative.length > 0 || draft.disqualification;
  const showName = extra.has("offenderName") || draft.offenderRole !== "player" || draft.offenderName.length > 0;
  const showCoaches = extra.has("coachesInformed") || draft.disqualification;
  const errors = resolved.issues.filter((issue) => issue.severity === "error");
  const otherIssues = resolved.issues.filter((issue) => issue.severity !== "error");
  const orderedIssues = [...errors, ...otherIssues];

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <ChipGroup
        label="Quarter"
        options={QUARTERS}
        value={draft.quarter}
        onChange={(value) => update("quarter", value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <FieldLabel>Time remaining</FieldLabel>
          <input
            className={fieldClassName}
            inputMode="numeric"
            placeholder="8:42"
            value={draft.timeRemaining}
            onChange={(event) => update("timeRemaining", event.target.value)}
          />
        </label>
        <ChipGroup
          label="Calling official"
          options={POSITIONS}
          value={draft.callingOfficial}
          onChange={(value) => update("callingOfficial", value)}
        />
      </div>

      <ChipGroup
        label="Team"
        options={teamOptions(game)}
        value={draft.team}
        onChange={(value) => update("team", value)}
      />
      <ChipGroup
        label="Unit"
        options={UNITS}
        value={draft.unit}
        onChange={(value) => update("unit", value)}
      />

      <div>
        <FieldLabel>Foul</FieldLabel>
        <input
          className={fieldClassName}
          placeholder="Type HLD, holding, PI, sideline…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        {resolved.matched ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-gold/30 bg-gold/10 px-3 py-2 text-sm">
            <span className="font-display text-lg tracking-wide text-flag">{resolved.matched.code}</span>
            <span>{resolved.matched.name}</span>
            <span className="rounded bg-turf px-2 py-0.5 text-xs uppercase tracking-wide text-flag">
              {formatYards(resolved.applied.yards ?? resolved.matched.yards)} yd
            </span>
            <span className="text-xs uppercase tracking-wide text-muted">
              {resolved.applied.liveDead} ball
            </span>
            {resolved.applied.lossOfDown ? (
              <span className="text-xs uppercase tracking-wide text-flag">Loss of down</span>
            ) : null}
            {resolved.applied.automaticFirstDown ? (
              <span className="text-xs uppercase tracking-wide text-flag">Auto 1st</span>
            ) : null}
            {resolved.applied.disqualification ? (
              <span className="text-xs uppercase tracking-wide text-danger">DQ</span>
            ) : null}
          </div>
        ) : null}
        {query.trim() && !resolved.matched ? (
          <ul className="mt-2 divide-y divide-white/10 overflow-hidden rounded-md border border-white/10">
            {resolved.suggestions.slice(0, 6).map((item) => (
              <li key={item.code}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-white/5"
                  onClick={() => selectCode(item.code)}
                >
                  <span>
                    <span className="font-mono text-flag">{item.code}</span>
                    <span className="ml-2 text-sm">{item.name}</span>
                  </span>
                  <span className="text-xs text-muted">{formatYards(item.yards)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : !query.trim() ? (
          <p className="mt-2 text-xs text-muted">
            {FOULS.length} NFHS codes are wired in. Yardage, live/dead, LOD, first down, and DQ flags fill themselves.
          </p>
        ) : null}
      </div>

      <ChipGroup
        label="Offender"
        options={[
          { value: "player", label: "Player" },
          { value: "coach", label: "Coach" },
          { value: "nonplayer", label: "Nonplayer" },
        ]}
        value={draft.offenderRole}
        onChange={(value) => update("offenderRole", value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {draft.offenderRole === "player" ? (
          <label className="block">
            <FieldLabel>Jersey number</FieldLabel>
            <input
              className={`${fieldClassName} font-display text-2xl tracking-widest`}
              inputMode="numeric"
              placeholder="12"
              value={draft.playerNumber}
              onChange={(event) =>
                update("playerNumber", event.target.value.replace(/[^\d]/g, "").slice(0, 2))
              }
            />
          </label>
        ) : null}
        {showName ? (
          <label className="block sm:col-span-1">
            <FieldLabel>{draft.offenderRole === "player" ? "Name (optional)" : "Name"}</FieldLabel>
            <input
              className={fieldClassName}
              value={draft.offenderName}
              onChange={(event) => update("offenderName", event.target.value)}
            />
          </label>
        ) : null}
      </div>

      <ChipGroup
        label="Enforcement"
        options={[
          { value: "accept", label: "Accept" },
          { value: "decline", label: "Decline" },
          { value: "offset", label: "Offset" },
        ]}
        value={draft.enforcement}
        onChange={(value) => update("enforcement", value)}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <FieldLabel>Yard line</FieldLabel>
          <input
            className={fieldClassName}
            inputMode="numeric"
            placeholder="35"
            value={draft.yardLine}
            onChange={(event) => update("yardLine", event.target.value)}
          />
        </label>
        <ChipGroup
          label="Yard line side"
          options={teamOptions(game)}
          value={draft.yardLineSide}
          onChange={(value) => update("yardLineSide", value)}
        />
        <label className="block">
          <FieldLabel>Hudl play</FieldLabel>
          <input
            className={fieldClassName}
            value={draft.hudlPlay}
            onChange={(event) => update("hudlPlay", event.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={draft.halfDistance}
            onChange={(event) => update("halfDistance", event.target.checked)}
          />
          Half the distance
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(resolved.applied.disqualification || draft.disqualification)}
            onChange={(event) => update("disqualification", event.target.checked)}
          />
          Disqualification
        </label>
        {showCoaches ? (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.coachesInformed}
              onChange={(event) => update("coachesInformed", event.target.checked)}
            />
            Head coaches informed
          </label>
        ) : null}
      </div>

      {showNarrative ? (
        <label className="block">
          <FieldLabel>What happened</FieldLabel>
          <textarea
            className={`${fieldClassName} min-h-28 py-2`}
            value={draft.narrative}
            onChange={(event) => update("narrative", event.target.value)}
            placeholder="Factual, chronological. Quote language if USC. Note where the flag was and how play restarted."
          />
        </label>
      ) : null}

      {orderedIssues.length ? (
        <ul className="space-y-1.5 rounded-md border border-white/10 bg-black/20 p-3 text-sm">
          {orderedIssues.map((issue, index) => (
            <li
              key={`${issue.field}-${index}`}
              className={
                issue.severity === "error"
                  ? "text-danger"
                  : issue.severity === "warning"
                    ? "text-flag"
                    : "text-muted"
              }
            >
              {issue.message}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={!canSaveFoul(resolved)}>
          {errors.length ? `Fix ${errors.length} item${errors.length === 1 ? "" : "s"} to save` : "Save foul"}
        </PrimaryButton>
        <GhostButton type="button" onClick={onCancel}>
          Cancel
        </GhostButton>
      </div>
    </form>
  );
}
