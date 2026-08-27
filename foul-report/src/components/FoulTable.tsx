"use client";

import { formatYards } from "@/lib/resolve";
import { foulSummaryLine, teamAbbrev } from "@/lib/stats";
import type { FoulEntry, Game } from "@/lib/types";

export function FoulTable({
  game,
  onEdit,
  onDelete,
}: {
  game: Game;
  onEdit?: (foul: FoulEntry) => void;
  onDelete?: (id: string) => void;
}) {
  if (!game.fouls.length) {
    return (
      <p className="rounded-md border border-dashed border-white/15 px-4 py-8 text-center text-muted">
        No fouls yet. Add the first flag when it hits the turf.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead className="bg-white/5 text-[11px] uppercase tracking-[0.14em] text-gold">
          <tr>
            {["Q", "Time", "Team", "Unit", "Foul", "Yds", "Player", "A/D", "Off"].map((header) => (
              <th key={header} className="px-3 py-2 font-medium">
                {header}
              </th>
            ))}
            {onEdit ? <th className="px-3 py-2 font-medium"> </th> : null}
          </tr>
        </thead>
        <tbody>
          {game.fouls.map((foul) => (
            <tr key={foul.id} className="border-t border-white/10">
              <td className="px-3 py-2 font-display text-base">{foul.quarter}</td>
              <td className="px-3 py-2 font-mono">{foul.timeRemaining}</td>
              <td className="px-3 py-2">{teamAbbrev(game, foul.team)}</td>
              <td className="px-3 py-2 capitalize">{foul.unit ? foul.unit.slice(0, 3) : "—"}</td>
              <td className="px-3 py-2">
                <span className="font-mono text-flag">{foul.foulCode}</span>
                {foul.disqualification ? (
                  <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-danger">DQ</span>
                ) : null}
              </td>
              <td className="px-3 py-2">{formatYards(foul.yards)}</td>
              <td className="px-3 py-2">
                {foul.offenderRole === "player" ? `#${foul.playerNumber}` : foul.offenderName}
              </td>
              <td className="px-3 py-2 uppercase">{foul.enforcement.slice(0, 3)}</td>
              <td className="px-3 py-2">{foul.callingOfficial}</td>
              {onEdit ? (
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    className="text-xs uppercase tracking-wide text-gold hover:underline"
                    onClick={() => onEdit(foul)}
                  >
                    Edit
                  </button>
                  {onDelete ? (
                    <button
                      type="button"
                      className="ml-3 text-xs uppercase tracking-wide text-danger hover:underline"
                      onClick={() => onDelete(foul.id)}
                    >
                      Del
                    </button>
                  ) : null}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sr-only">
        {game.fouls.map((foul) => foulSummaryLine(game, foul)).join(". ")}
      </p>
    </div>
  );
}
