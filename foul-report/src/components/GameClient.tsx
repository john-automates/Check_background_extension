"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FoulForm } from "@/components/FoulForm";
import { FoulTable } from "@/components/FoulTable";
import { AppShell, GhostButton, PrimaryButton } from "@/components/ui";
import { FieldLabel, fieldClassName } from "@/components/ChipGroup";
import { deleteGame, getGame, upsertGame } from "@/lib/storage";
import { summarizeGame, toCsv } from "@/lib/stats";
import type { FoulEntry, Game } from "@/lib/types";

function download(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function GameClient({ id }: { id: string }) {
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<FoulEntry | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setGame(getGame(id));
    setReady(true);
  }, [id]);

  function persist(next: Game) {
    const saved = upsertGame(next);
    setGame(saved);
  }

  if (!ready) {
    return <AppShell title="Loading card">Reading this device…</AppShell>;
  }

  if (!game) {
    return (
      <AppShell title="Game not found">
        <p className="text-muted">That card is not stored in this browser.</p>
        <Link className="mt-4 inline-block text-gold underline" href="/">
          Back to games
        </Link>
      </AppShell>
    );
  }

  const stats = summarizeGame(game);
  const showForm = adding || editing;

  return (
    <AppShell
      eyebrow={`${game.date} · ${game.level} · ${game.location || "site TBD"}`}
      title={`${game.visitorTeam} at ${game.homeTeam}`}
      actions={
        <>
          <GhostButton
            type="button"
            onClick={() =>
              persist({ ...game, status: game.status === "final" ? "in_progress" : "final" })
            }
          >
            {game.status === "final" ? "Reopen" : "Mark final"}
          </GhostButton>
          <Link
            href={`/games/${game.id}/print`}
            className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-sm font-semibold uppercase tracking-wide"
          >
            Print / PDF
          </Link>
        </>
      }
    >
      <section className="mb-6 grid gap-3 sm:grid-cols-4">
        <label>
          <FieldLabel>Home score</FieldLabel>
          <input
            className={fieldClassName}
            inputMode="numeric"
            value={game.homeScore}
            onChange={(event) => persist({ ...game, homeScore: Number(event.target.value) || 0 })}
          />
        </label>
        <label>
          <FieldLabel>Visitor score</FieldLabel>
          <input
            className={fieldClassName}
            inputMode="numeric"
            value={game.visitorScore}
            onChange={(event) => persist({ ...game, visitorScore: Number(event.target.value) || 0 })}
          />
        </label>
        <label>
          <FieldLabel>OT periods</FieldLabel>
          <input
            className={fieldClassName}
            inputMode="numeric"
            value={game.overtimePeriods}
            onChange={(event) => persist({ ...game, overtimePeriods: Number(event.target.value) || 0 })}
          />
        </label>
        <label>
          <FieldLabel>End time</FieldLabel>
          <input
            type="time"
            className={fieldClassName}
            value={game.endTime}
            onChange={(event) => persist({ ...game, endTime: event.target.value })}
          />
        </label>
      </section>

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["Home flags", stats.home],
          ["Visitor flags", stats.visitor],
          ["USC", stats.unsportsmanlike],
          ["DQ", stats.disqualifications],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-md border border-white/10 bg-white/5 px-3 py-3">
            <div className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</div>
            <div className="font-display text-3xl text-flag">{value}</div>
          </div>
        ))}
      </div>

      {showForm ? (
        <div className="mb-6 rounded-lg border border-gold/30 bg-black/25 p-4">
          <h2 className="mb-4 font-display text-2xl uppercase tracking-wide">
            {editing ? "Edit foul" : "Add foul"}
          </h2>
          <FoulForm
            game={game}
            initial={editing}
            onCancel={() => {
              setAdding(false);
              setEditing(null);
            }}
            onSave={(entry) => {
              const fouls = editing
                ? game.fouls.map((item) => (item.id === entry.id ? entry : item))
                : [...game.fouls, entry];
              persist({ ...game, fouls });
              setAdding(false);
              setEditing(null);
            }}
          />
        </div>
      ) : (
        <div className="mb-4">
          <PrimaryButton type="button" onClick={() => setAdding(true)}>
            Add foul
          </PrimaryButton>
        </div>
      )}

      <FoulTable
        game={game}
        onEdit={(foul) => {
          setAdding(false);
          setEditing(foul);
        }}
        onDelete={(foulId) => {
          persist({ ...game, fouls: game.fouls.filter((item) => item.id !== foulId) });
        }}
      />

      <section className="mt-8 space-y-3">
        <label className="block">
          <FieldLabel>Game notes</FieldLabel>
          <textarea
            className={`${fieldClassName} min-h-24 py-2`}
            value={game.notes}
            onChange={(event) => persist({ ...game, notes: event.target.value })}
            placeholder="Unusual situations, timing issues, observer comments…"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <GhostButton
            type="button"
            onClick={() =>
              download(
                `${game.visitorTeam}-at-${game.homeTeam}.csv`.replaceAll(" ", "-"),
                toCsv(game),
                "text/csv",
              )
            }
          >
            Export CSV
          </GhostButton>
          <GhostButton
            type="button"
            onClick={() =>
              download(
                `${game.visitorTeam}-at-${game.homeTeam}.json`.replaceAll(" ", "-"),
                JSON.stringify(game, null, 2),
                "application/json",
              )
            }
          >
            Export JSON
          </GhostButton>
          <GhostButton
            type="button"
            className="border-danger/40 text-danger"
            onClick={() => {
              if (window.confirm("Delete this game card from this browser?")) {
                deleteGame(game.id);
                router.push("/");
              }
            }}
          >
            Delete game
          </GhostButton>
        </div>
      </section>
    </AppShell>
  );
}
