"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FoulTable } from "@/components/FoulTable";
import { getGame } from "@/lib/storage";
import { summarizeGame, teamName } from "@/lib/stats";
import type { Game } from "@/lib/types";

export function PrintClient({ id }: { id: string }) {
  const [game, setGame] = useState<Game | null>(null);

  useEffect(() => {
    setGame(getGame(id));
  }, [id]);

  if (!game) {
    return (
      <div className="p-8">
        <p>Game not found in this browser.</p>
        <Link href="/">Home</Link>
      </div>
    );
  }

  const stats = summarizeGame(game);
  const crew = Object.entries(game.crew).filter(([, name]) => name.trim());

  return (
    <div className="print-sheet mx-auto max-w-4xl bg-white p-6 text-black">
      <div className="mb-4 flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <div>
          <div className="text-xs uppercase tracking-[0.2em]">High school football foul report</div>
          <h1 className="font-display text-3xl uppercase">
            {game.visitorTeam} at {game.homeTeam}
          </h1>
          <p>
            {game.date} · {game.level} · {game.location || "site not listed"} · Kickoff {game.kickoffTime || "—"}
          </p>
        </div>
        <div className="text-right">
          <div className="font-display text-3xl">
            {game.homeScore} – {game.visitorScore}
          </div>
          <div className="text-sm">OT periods: {game.overtimePeriods}</div>
          <div className="text-sm">Reporter: {game.reporterName || "—"} ({game.reporterPosition})</div>
        </div>
      </div>

      <p className="mb-3 text-sm">
        Crew: {crew.length ? crew.map(([pos, name]) => `${pos} ${name}`).join(" · ") : "not listed"}
      </p>

      <FoulTable game={game} />

      {game.fouls.some((foul) => foul.narrative) ? (
        <section className="mt-6">
          <h2 className="font-display text-xl uppercase">Narratives / DQ</h2>
          {game.fouls
            .filter((foul) => foul.narrative)
            .map((foul) => (
              <p key={foul.id} className="mt-2 text-sm">
                <strong>
                  Q{foul.quarter} {foul.timeRemaining} {teamName(game, foul.team)} {foul.foulCode}
                  {foul.offenderRole === "player" ? ` #${foul.playerNumber}` : ` ${foul.offenderName}`}
                </strong>
                {": "}
                {foul.narrative}
                {foul.coachesInformed ? " Coaches informed." : ""}
              </p>
            ))}
        </section>
      ) : null}

      {game.notes ? (
        <section className="mt-6">
          <h2 className="font-display text-xl uppercase">Game notes</h2>
          <p className="whitespace-pre-wrap text-sm">{game.notes}</p>
        </section>
      ) : null}

      <p className="mt-6 text-sm">
        Totals: Home {stats.home} · Visitor {stats.visitor} · Accepted {stats.accepted} · Declined{" "}
        {stats.declined} · Offset {stats.offset} · USC {stats.unsportsmanlike} · DQ {stats.disqualifications}
      </p>

      <div className="mt-6 flex gap-2 print:hidden">
        <button
          type="button"
          className="rounded-md bg-black px-4 py-2 text-white"
          onClick={() => window.print()}
        >
          Print / Save PDF
        </button>
        <Link className="rounded-md border border-black px-4 py-2" href={`/games/${game.id}`}>
          Back to card
        </Link>
      </div>
    </div>
  );
}
