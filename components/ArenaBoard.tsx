"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Avatar from "@/components/Avatar";
import { fmt } from "@/lib/format";
import { LEVELS } from "@/lib/levels";
import type { ArenaRow } from "@/lib/types";

const MEDAL = ["bg-xp text-night", "bg-soc text-night", "bg-mist text-night"];

export default function ArenaBoard({ initial, meId }: { initial: ArenaRow[]; meId: string }) {
  const [period, setPeriod] = useState<"week" | "all">("week");
  const [rows, setRows] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function pick(p: "week" | "all") {
    setPeriod(p); setLoading(true);
    const { data } = await createClient().rpc("arena_board", { p_period: p });
    if (data) setRows(data as ArenaRow[]);
    setLoading(false);
  }

  return (
    <>
      <div role="tablist" aria-label="Period" className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-night2 p-1.5">
        {([["week", "This week"], ["all", "All time"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={period === id} onClick={() => pick(id)}
            className={`min-h-[44px] rounded-xl text-sm font-extrabold transition ${period === id ? "bg-xpd text-white" : "text-mist"}`}>{label}</button>
        ))}
      </div>
      <ol className={`mt-4 space-y-2.5 ${loading ? "opacity-60" : ""}`}>
        {rows.map((p, i) => {
          const me = p.id === meId;
          return (
            <li key={p.id} className={`flex items-center gap-3 rounded-2xl px-3 py-3 ${me ? "border border-xp/60 bg-xp/10" : "bg-night2"}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${MEDAL[i] ?? "text-mist"}`}>{i + 1}</span>
              <Avatar config={p.avatar} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">@{p.username}{me ? " (you)" : ""}</p>
                <p className="truncate text-xs text-mist">{LEVELS[p.rank_index]?.name ?? "Newcomer"}{p.best_streak > 0 ? ` · 🔥 best ${p.best_streak}` : ""}</p>
              </div>
              <div className="text-right"><p className="font-display font-bold text-xp">{fmt(Number(p.xp))}</p><p className="text-[11px] text-mist">XP</p></div>
              {!me && <Link href={`/wallet?to=${p.username}`} className="btn-ghost !min-h-[40px] !px-3">Send</Link>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
