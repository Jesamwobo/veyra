import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SendForm from "@/components/SendForm";
import { fmt, timeAgo } from "@/lib/format";
import type { HistoryRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function WalletPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [wallet, history] = await Promise.all([
    supabase.from("wallets").select("available_balance").eq("owner_type", "user").eq("owner_id", user.id).single(),
    supabase.rpc("my_history", { p_limit: 30 }),
  ]);
  const balance = Number(wallet.data?.available_balance ?? 0);
  const rows = (history.data ?? []) as HistoryRow[];

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-cardink p-5" aria-label="Balance">
        <p className="eyebrow">Your VYR</p>
        <p className="mt-1 font-display text-5xl font-bold text-vyr">{fmt(balance)}</p>
        <p className="mt-2 text-sm text-mist">A virtual reward unit with no cash value. Earn it from verified quests and tasks, share it with friends.</p>
      </section>

      <section id="send" aria-labelledby="send-h">
        <h2 id="send-h" className="eyebrow mb-3">Send VYR</h2>
        <SendForm balance={balance} />
      </section>

      <section aria-labelledby="hist-h">
        <h2 id="hist-h" className="eyebrow mb-1">Activity</h2>
        {rows.length === 0 ? <p className="mt-3 text-mist">Nothing yet.</p> : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{r.description ?? "Transaction"}</p>
                  <p className="text-xs text-mist">{r.counterparty ? `${r.amount > 0 ? "From" : "To"} @${r.counterparty} · ` : ""}{timeAgo(r.created_at)}</p>
                </div>
                <span className={`font-display text-lg font-bold ${r.amount > 0 ? "text-good" : "text-cloud"}`}>{r.amount > 0 ? "+" : "−"}{fmt(Math.abs(Number(r.amount)))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
