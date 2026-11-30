import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Avatar from "@/components/Avatar";
import InviteButton from "@/components/InviteButton";
import SignOutButton from "@/components/SignOutButton";
import { BADGES } from "@/lib/badges";
import { fmt, timeAgo } from "@/lib/format";
import { getLevel } from "@/lib/levels";
import type { Stats, XpEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Me() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profile, statsRes, xp] = await Promise.all([
    supabase.from("profiles").select("username, tagline, avatar, reputation_xp, created_at").eq("id", user.id).single(),
    supabase.rpc("my_stats"),
    supabase.from("xp_events").select("id, amount, reason, created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  if (!profile.data) return <p className="text-bad">Profile not found.</p>;

  const stats = ((statsRes.data ?? []) as Stats[])[0];
  const level = getLevel(profile.data.reputation_xp);
  const events = (xp.data ?? []) as XpEvent[];
  const tiles = [
    { label: "Quests done", value: fmt(stats?.missions_completed ?? 0), cls: "text-cloud" },
    { label: "Streak", value: `${stats?.streak ?? 0}d`, cls: "text-xp" },
    { label: "Best streak", value: `${stats?.best_streak ?? 0}d`, cls: "text-xp" },
    { label: "VYR earned", value: fmt(stats?.lifetime_earned ?? 0), cls: "text-vyr" },
  ];

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-gradient-to-b from-[#1B1466] to-night2 p-6 text-center" aria-label="Profile">
        <div className="flex justify-center"><Avatar config={profile.data.avatar} size={150} ring={level.progress} badge={level.name} /></div>
        <h1 className="mt-6 font-display text-2xl font-bold">@{profile.data.username}</h1>
        <p className="mt-1 text-sm text-mist">{profile.data.tagline || "Add a tagline in the avatar studio"}</p>
        <p className="mt-3 text-[13px] font-extrabold text-xp">{fmt(profile.data.reputation_xp)} XP{level.next ? ` · ${fmt(level.toNext)} to ${level.next}` : " · top rank"}</p>
        <Link href="/me/avatar" className="btn-primary mt-4">Edit avatar</Link>
      </section>

      <section aria-label="Stats" className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="panel"><p className={`font-display text-2xl font-bold ${t.cls}`}>{t.value}</p><p className="text-xs text-mist">{t.label}</p></div>
        ))}
      </section>

      <section aria-labelledby="badges-h">
        <h2 id="badges-h" className="eyebrow mb-3">Badges</h2>
        <ul className="grid grid-cols-3 gap-3">
          {BADGES.map((b) => {
            const on = stats ? b.earned(stats) : false;
            return (
              <li key={b.id} className={`rounded-2xl px-2 py-4 text-center ${on ? "bg-xp/15" : "bg-night2"}`}>
                <p className={`text-2xl ${on ? "" : "opacity-30 grayscale"}`} aria-hidden="true">{b.icon}</p>
                <p className={`mt-1 text-xs font-extrabold ${on ? "" : "text-mist"}`}>{b.name}</p>
                <p className="text-[11px] leading-tight text-mist">{on ? "Earned" : b.hint}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="xp-h">
        <h2 id="xp-h" className="eyebrow mb-1">Recent XP</h2>
        {events.length === 0 ? <p className="mt-2 text-mist">Complete a verified quest to earn your first XP.</p> : (
          <ul className="divide-y divide-line">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-mist">Quest or task verified · {timeAgo(e.created_at)}</span>
                <span className="font-display font-bold text-xp">+{e.amount} XP</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="panel flex items-center justify-between gap-3"><p className="text-sm text-mist">Bring friends into Ember District.</p><InviteButton /></div>
      <SignOutButton />
    </div>
  );
}
