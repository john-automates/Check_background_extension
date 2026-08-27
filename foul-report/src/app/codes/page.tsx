import { FOULS } from "@/lib/fouls";
import { AppShell } from "@/components/ui";
import { formatYards } from "@/lib/resolve";

export default function CodesPage() {
  return (
    <AppShell eyebrow="2023 card" title="Foul codes">
      <p className="mb-6 max-w-2xl text-muted">
        These are the codes from the Foul Codes-2023 sheet. Type any of them (or the long name) on the
        game card and yardage fills in.
      </p>
      <div className="overflow-hidden rounded-lg border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-[11px] uppercase tracking-[0.14em] text-gold">
            <tr>
              <th className="px-3 py-2">Code</th>
              <th className="px-3 py-2">Foul</th>
              <th className="px-3 py-2">Yds</th>
            </tr>
          </thead>
          <tbody>
            {FOULS.map((item) => (
              <tr key={item.code} className="border-t border-white/10">
                <td className="px-3 py-2 font-mono text-flag">{item.code}</td>
                <td className="px-3 py-2">{item.name}</td>
                <td className="px-3 py-2">{formatYards(item.yards)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
