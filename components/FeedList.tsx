"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Avatar from "@/components/Avatar";
import { fmt, timeAgo } from "@/lib/format";
import type { FeedItem } from "@/lib/types";

const EMOJIS = ["🔥", "👏", "💜"];

export default function FeedList({ initial, me }: { initial: FeedItem[]; me: string }) {
  const [items, setItems] = useState<FeedItem[]>(initial);

  const refresh = useCallback(async () => {
    const { data } = await createClient().rpc("get_feed", { p_limit: 50 });
    if (data) setItems(data as FeedItem[]);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel("feed")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "feed_events" }, () => { refresh(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [refresh]);

  async function react(id: string, emoji: string) {
    setItems((prev) => prev.map((it) => {
      if (it.id !== id) return it;
      const has = it.mine.includes(emoji);
      return { ...it, reactions: { ...it.reactions, [emoji]: Math.max(0, (it.reactions[emoji] ?? 0) + (has ? -1 : 1)) }, mine: has ? it.mine.filter((e) => e !== emoji) : [...it.mine, emoji] };
    }));
    const { error } = await createClient().rpc("toggle_reaction", { p_event: id, p_emoji: emoji });
    if (error) refresh();
  }

  if (items.length === 0) return <p className="mt-4 text-mist">No activity yet. Finish a quest to start the feed.</p>;

  return (
    <ul className="mt-4 space-y-3">
      {items.map((e) => (
        <li key={e.id} className="panel">
          <div className="flex items-start gap-3">
            <Avatar config={e.actor_avatar} size={44} />
            <div className="min-w-0 flex-1"><p className="text-sm">{e.message}</p><p className="text-xs text-mist">{timeAgo(e.created_at)}</p></div>
            {e.amount ? <span className="shrink-0 font-display text-sm font-bold text-vyr">{fmt(Number(e.amount))} VYR</span> : null}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {EMOJIS.map((em) => {
              const on = e.mine.includes(em);
              const n = e.reactions[em] ?? 0;
              return (
                <button key={em} type="button" aria-pressed={on} onClick={() => react(e.id, em)}
                  className={`min-h-[44px] min-w-[44px] rounded-full border px-3 text-sm transition ${on ? "border-soc bg-soc/15" : "border-line bg-night hover:border-soc/60"}`}>
                  <span aria-hidden="true">{em}</span>{n > 0 && <span className="ml-1 text-xs font-extrabold text-soc">{n}</span>}
                </button>
              );
            })}
            {e.actor_username && e.actor_username !== me && (
              <Link href={`/wallet?to=${e.actor_username}`} className="ml-auto text-sm font-extrabold text-vyr hover:underline">Send VYR</Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
