import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PlayerHero from "@/components/PlayerHero";
import ContractCard from "@/components/ContractCard";
import Avatar from "@/components/Avatar";
import InviteButton from "@/components/InviteButton";
import { fmt, timeAgo } from "@/lib/format";
import type { FeedItem, Stats, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.rpc("tick");

  const [profile, wallet, tasks, statsRes, feed, action] = await Promise.all([
    supabase.from("profiles").select("username, tagline, avatar, reputation_xp").eq("id", user.id).single(),
    supabase.from("wallets").select("id, available_balance").eq("owner_type", "user").eq("owner_id", user.id).single(),
    supabase.rpc("my_tasks"),
    supabase.rpc("my_stats"),
    supabase.rpc("get_feed", { p_limit: 4 }),
    supabase.rpc("my_action_count"),
  ]);

  if (!profile.data || !wallet.data) return <p className="text-bad">Your profile isn’t ready yet. Refresh in a moment.</p>;

  const stats = ((statsRes.data ?? []) as Stats[])[0] ?? null;
  const active = ((tasks.data ?? []) as Task[])
    .filter((t) => t.mission_type === "personal" && t.is_creator && (t.status === "open" || t.status === "submitted"))
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);
  const pulse = (feed.data ?? []) as FeedItem[];
  const actions = typeof action.data === "number" ? action.data : 0;

  const streak = stats?.streak ?? 0;
  const done = stats?.done_today ?? false;
  const R = 26, C = 2 * Math.PI * R;
  const pct = stats && stats.daily_cap > 0 ? Math.min(1, stats.used_today / stats.daily_cap) : 0;
  const showStart = stats !== null && (stats.missions_completed === 0 || stats.transfers_sent === 0);

  return (
    <div className="space-y-6">
      <PlayerHero username={profile.data.username} tagline={profile.data.tagline} avatar={profile.data.avatar}
        xp={profile.data.reputation_xp} walletId={wallet.data.id} balance={Number(wallet.data.available_balance)} />

      {actions > 0 && (
        <Link href="/quests?tab=friends" className="flex min-h-[56px] items-center justify-between rounded-2xl border border-soc/50 bg-soc/10 px-4 py-3">
          <span className="font-bold">{actions} {actions === 1 ? "thing needs" : "things need"} you</span>
          <span className="font-extrabold text-soc">Open</span>
        </Link>
      )}

      <section aria-labelledby="chain-h">
        <h2 id="chain-h" className="eyebrow mb-3">Ember chain</h2>
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div className="panel">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => {
                const filled = i < Math.min(streak, 7);
                const today = !done && i === Math.min(streak, 6);
                return <span key={i} className={`h-8 flex-1 rounded-full ${filled ? "bg-xp" : today ? "border-[3px] border-xp" : "border-2 border-dashed border-line"}`} />;
              })}
            </div>
            <p className="mt-3 text-sm text-mist">
              <span className="font-extrabold text-cloud">{streak} {streak === 1 ? "day" : "days"}</span>{" "}
              {done ? "Locked in for today." : streak > 0 ? "Finish a quest today to keep it alive." : "Finish a quest to start a streak."}
            </p>
          </div>
          <div className="panel flex items-center gap-3">
            <svg width="60" height="60" viewBox="0 0 64 64" role="img" aria-label={`${stats?.used_today ?? 0} of ${stats?.daily_cap ?? 0} VYR earned today`}>
              <circle cx="32" cy="32" r={R} fill="none" stroke="#2A2F6E" strokeWidth="7" />
              <circle cx="32" cy="32" r={R} fill="none" stroke="#FFC857" strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 32 32)" />
            </svg>
            <div>
              <p className="font-display text-lg font-bold leading-tight">{fmt(stats?.used_today ?? 0)}<span className="text-xs font-semibold text-mist"> / {fmt(stats?.daily_cap ?? 0)}</span></p>
              <p className="text-xs text-mist">VYR today</p>
            </div>
          </div>
        </div>
      </section>

      {showStart && stats && (
        <section aria-labelledby="start-h" className="rounded-2xl border border-xp/40 bg-xp/10 p-4">
          <h2 id="start-h" className="font-display text-base font-bold">Get started</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2"><span aria-hidden="true">{stats.missions_completed > 0 ? "✅" : "⬜"}</span><span className={stats.missions_completed > 0 ? "text-mist line-through" : ""}>Complete your first quest</span></li>
            <li className="flex items-center gap-2"><span aria-hidden="true">{stats.transfers_sent > 0 ? "✅" : "⬜"}</span><span className={stats.transfers_sent > 0 ? "text-mist line-through" : ""}>Send VYR to a friend</span></li>
          </ul>
          <div className="mt-4"><InviteButton /></div>
        </section>
      )}

      <section aria-labelledby="quests-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="quests-h" className="eyebrow">Today’s contracts</h2>
          <Link href="/quests" className="text-sm font-extrabold text-xp">All quests</Link>
        </div>
        {active.length === 0 ? (
          <div className="panel text-center">
            <p className="text-mist">No active quests.</p>
            <Link href="/quests" className="btn-primary mt-3">Start a quest</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {active.map((t) => (
              <ContractCard key={t.id} t={t}
                note={t.status === "submitted" ? <p className="mt-3 rounded-lg bg-xpd/10 px-3 py-2 text-sm font-bold text-xpd">Waiting for @{t.verifier_username} to verify</p> : undefined}
                footer={t.status === "open" ? <Link href="/quests" className="btn-primary">Submit proof</Link> : <span className="chip bg-[#DDE0F5] text-cardink">In review</span>} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="pulse-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="pulse-h" className="eyebrow">District pulse</h2>
          <Link href="/feed" className="text-sm font-extrabold text-soc">Open feed</Link>
        </div>
        {pulse.length === 0 ? (
          <p className="text-mist">Quiet for now. Finish a quest to get things moving.</p>
        ) : (
          <ul className="space-y-2.5">
            {pulse.map((e) => (
              <li key={e.id} className="panel flex items-center gap-3 !py-3">
                <Avatar config={e.actor_avatar} size={40} />
                <div className="min-w-0 flex-1"><p className="text-sm">{e.message}</p><p className="text-xs text-mist">{timeAgo(e.created_at)}</p></div>
                {e.amount ? <span className="shrink-0 font-display text-sm font-bold text-vyr">{fmt(Number(e.amount))}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {!showStart && (
        <div className="panel flex items-center justify-between gap-3">
          <p className="text-sm text-mist">Veyra is better with friends.</p>
          <InviteButton />
        </div>
      )}
    </div>
  );
}
