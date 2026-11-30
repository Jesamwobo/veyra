"use client";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { fmt } from "@/lib/format";
import { getLevel } from "@/lib/levels";
import { useLiveBalance } from "@/components/useLiveBalance";

export default function PlayerHero({
  username, tagline, avatar, xp, walletId, balance,
}: { username: string; tagline: string | null; avatar: unknown; xp: number; walletId: string; balance: number }) {
  const level = getLevel(xp);
  const live = useLiveBalance(walletId, balance, "hero");

  return (
    <section aria-label="Player" className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#1B1466] to-night p-5 pb-24">
      <svg className="absolute inset-x-0 bottom-0 w-full" viewBox="0 0 390 100" preserveAspectRatio="none" height="90" aria-hidden="true">
        <g fill="#1B2260"><rect x="0" y="50" width="40" height="50" /><rect x="50" y="28" width="34" height="72" /><rect x="95" y="58" width="44" height="42" /><rect x="150" y="14" width="30" height="86" /><rect x="190" y="42" width="50" height="58" /><rect x="250" y="30" width="36" height="70" /><rect x="296" y="56" width="40" height="44" /><rect x="346" y="38" width="44" height="62" /></g>
        <g fill="#0F1540"><rect x="20" y="72" width="46" height="28" /><rect x="110" y="78" width="40" height="22" /><rect x="200" y="70" width="44" height="30" /><rect x="280" y="80" width="50" height="20" /><rect x="340" y="74" width="50" height="26" /></g>
        <g fill="#3DE0F5" opacity=".75"><rect x="58" y="40" width="4" height="4" /><rect x="66" y="52" width="4" height="4" /><rect x="158" y="28" width="4" height="4" /><rect x="164" y="48" width="4" height="4" /><rect x="262" y="44" width="4" height="4" /><rect x="358" y="52" width="4" height="4" /></g>
      </svg>

      <div className="relative flex items-center gap-4">
        <Link href="/me" aria-label="Your profile"><Avatar config={avatar} size={104} ring={level.progress} badge={level.name} /></Link>
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold">@{username}</p>
          <p className="mt-0.5 truncate text-sm text-mist">{tagline || "Ember District"}</p>
          <p className="mt-2 text-[13px] font-extrabold text-xp">
            {fmt(xp)} XP{level.next ? ` · ${fmt(level.toNext)} to ${level.next}` : " · top rank"}
          </p>
        </div>
      </div>

      <div className="relative mt-8 flex gap-2.5">
        <div className="relative flex-1 rounded-2xl bg-cardink px-3.5 py-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-mist">VYR balance</p>
          <p className="font-display text-2xl font-bold text-vyr">{fmt(live.shown)}</p>
          {live.delta && (
            <span key={live.delta.k} className={`float-up absolute right-3 top-2 font-display text-lg font-bold ${live.delta.v > 0 ? "text-vyr" : "text-mist"}`}>
              {live.delta.v > 0 ? "+" : "−"}{fmt(Math.abs(live.delta.v))}
            </span>
          )}
        </div>
        <Link href="/wallet" className="btn-vyr flex-1 text-[15px]">Send VYR</Link>
      </div>
    </section>
  );
}
