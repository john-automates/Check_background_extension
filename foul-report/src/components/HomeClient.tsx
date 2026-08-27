"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell, GhostButton } from "@/components/ui";
import { createSampleGame } from "@/lib/sample";
import { deleteGame, importGames, loadStore, upsertGame } from "@/lib/storage";
import { summarizeGame } from "@/lib/stats";
import type { Game } from "@/lib/types";

export function HomeClient() {
  const [games, setGames] = useState<Game[]>([]);
  const [ready, setReady] = useState(false);

  function refresh() {
    setGames(loadStore().games);
    setReady(true);
  }

  useEffect(() => {
    refresh();
  }, []);

  function loadSample() {
    upsertGame(createSampleGame());
    refresh();
  }

  return (
    <AppShell
      eyebrow="High school football"
      title="Game cards"
      actions={
        <>
          <Link
            href="/codes"
            className="inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-sm font-semibold uppercase tracking-wide"
          >
            Foul codes
          </Link>
          <GhostButton type="button" onClick={loadSample} className="border-gold/60 text-flag">
            Load sample
          </GhostButton>
          <Link
            href="/games/new"
            className="inline-flex min-h-11 items-center rounded-md bg-flag px-4 text-sm font-bold uppercase tracking-wide text-turf"
          >
            New game
          </Link>
        </>
      }
    >
      <p className="mb-6 max-w-2xl text-muted">
        Digital replacement for the paper foul sheet. Type a code or a phrase — holding, PI,
        sideline, targeting — and the card fills yardage, live/dead, loss of down, automatic first
        down, and DQ rules. Everything stays on this device until you print or export it.
      </p>

      {!ready ? <p className="text-muted">Loading…</p> : null}

      {ready && !games.length ? (
        <div className="rounded-lg border border-dashed border-white/15 px-5 py-10 text-center">
          <p className="text-lg">No games on this device yet.</p>
          <p className="mt-2 text-muted">Start a card, or load the Lincoln vs Westfield sample.</p>
        </div>
      ) : null}

      <ul className="space-y-3">
        {games.map((game) => {
          const stats = summarizeGame(game);
          return (
            <li key={game.id}>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-4">
                <Link href={`/games/${game.id}`} className="min-w-0 flex-1">
                  <div className="text-[11px] uppercase tracking-[0.16em] text-gold">
                    {game.date} · {game.level} · {game.status.replace("_", " ")}
                  </div>
                  <div className="font-display text-2xl uppercase tracking-wide text-chalk">
                    {game.visitorTeam} at {game.homeTeam}
                  </div>
                  <div className="text-sm text-muted">
                    {stats.home + stats.visitor} fouls · USC {stats.unsportsmanlike} · DQ{" "}
                    {stats.disqualifications}
                  </div>
                </Link>
                <GhostButton
                  type="button"
                  onClick={() => {
                    if (window.confirm("Delete this game card?")) {
                      deleteGame(game.id);
                      refresh();
                    }
                  }}
                >
                  Delete
                </GhostButton>
              </div>
            </li>
          );
        })}
      </ul>

      <section className="mt-10 rounded-lg border border-white/10 p-4">
        <h2 className="font-display text-xl uppercase tracking-wide">Backup / restore</h2>
        <p className="mt-1 text-sm text-muted">
          Cards are stored in this browser only. Export before switching phones.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <GhostButton
            type="button"
            onClick={() => {
              const blob = new Blob([JSON.stringify(loadStore(), null, 2)], {
                type: "application/json",
              });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "foul-cards-backup.json";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download backup
          </GhostButton>
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-white/15 px-4 text-sm font-semibold uppercase tracking-wide">
            Import JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const parsed = JSON.parse(await file.text()) as { games?: Game[] } | Game;
                const gamesToImport = "games" in parsed && parsed.games ? parsed.games : [parsed as Game];
                importGames(gamesToImport);
                refresh();
              }}
            />
          </label>
        </div>
      </section>
    </AppShell>
  );
}
