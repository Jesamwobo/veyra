"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { fmt } from "@/lib/format";
import { useLiveBalance } from "./useLiveBalance";

export default function Header({ userId, walletId, balance }: { userId: string; walletId: string; balance: number }) {
  const path = usePathname();
  const [unread, setUnread] = useState(0);
  const live = useLiveBalance(walletId, balance, "hdr");

  const load = useCallback(async () => {
    const { count } = await createClient().from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    setUnread(count ?? 0);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notif-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` }, () => { load(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, load]);

  useEffect(() => { load(); }, [path, load]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-night/90 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2" aria-label="Veyra home">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-vyr font-display text-sm font-bold text-cardink">V</span>
          <span className="font-display text-base font-bold tracking-wide">VEYRA</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/wallet" className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-night2 px-3 font-display text-sm font-bold text-vyr" aria-label={`Wallet, ${fmt(live.balance)} VYR`}>
            {fmt(live.shown)} <span className="text-[11px]">VYR</span>
          </Link>
          <Link href="/alerts" className="relative grid min-h-[44px] min-w-[44px] place-items-center rounded-xl bg-night2" aria-label={unread > 0 ? `Alerts, ${unread} unread` : "Alerts"}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EEF0FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
            {unread > 0 && <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-soc px-1 text-center text-[11px] font-extrabold leading-[18px] text-night">{unread > 9 ? "9+" : unread}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
