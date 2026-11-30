"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/format";
import type { NotificationRow } from "@/lib/types";

function Icon({ kind }: { kind: string }) {
  const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "vyr" || kind === "reward") return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cardink font-display font-bold text-vyr" aria-hidden="true">V</span>;
  if (kind === "rank") return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-xpd/30"><svg {...base} stroke="#A895FF"><path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z" /></svg></span>;
  if (kind === "social") return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soc/15"><svg {...base} stroke="#3DE0F5"><path d="M4 5h16v11H9l-5 4z" /></svg></span>;
  if (["deadline", "expired", "rejected", "task_declined"].includes(kind)) return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bad/15"><svg {...base} stroke="#FF8CA0"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l3 2" /></svg></span>;
  return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-card"><svg {...base} stroke="#12163A"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></svg></span>;
}

export default function NotificationList({ initial, userId }: { initial: NotificationRow[]; userId: string }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`alerts-${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (p) => setItems((prev) => [p.new as NotificationRow, ...prev]))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId]);

  async function open(n: NotificationRow) {
    if (!n.read_at) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)));
      await createClient().rpc("mark_notifications_read", { p_id: n.id });
    }
    if (n.link) router.push(n.link);
  }

  async function markAll() {
    setItems((prev) => prev.map((x) => (x.read_at ? x : { ...x, read_at: new Date().toISOString() })));
    await createClient().rpc("mark_notifications_read");
  }

  const fresh = items.filter((n) => !n.read_at);
  const older = items.filter((n) => n.read_at);

  const Row = ({ n }: { n: NotificationRow }) => (
    <li>
      <button type="button" onClick={() => open(n)} className={`flex min-h-[64px] w-full items-start gap-3 rounded-2xl p-3.5 text-left ${n.read_at ? "bg-night2" : "border border-soc/40 bg-night3"}`}>
        <Icon kind={n.kind} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{n.title}</span>
          {n.body && <span className="block text-sm text-mist">{n.body}</span>}
          <span className="block text-xs text-mist">{timeAgo(n.created_at)}</span>
        </span>
        {!n.read_at && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-soc" aria-label="Unread" />}
      </button>
    </li>
  );

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Alerts</h1>
        {fresh.length > 0 && <button className="btn-ghost text-soc" onClick={markAll}>Mark all read</button>}
      </div>
      {items.length === 0 && <p className="mt-6 text-mist">No alerts yet. Task invites, proof to verify, rewards and deadlines will show up here.</p>}
      {fresh.length > 0 && (<><h2 className="eyebrow mb-3 mt-6">New</h2><ul className="space-y-2.5">{fresh.map((n) => <Row key={n.id} n={n} />)}</ul></>)}
      {older.length > 0 && (<><h2 className="eyebrow mb-3 mt-8">Earlier</h2><ul className="space-y-2.5">{older.map((n) => <Row key={n.id} n={n} />)}</ul></>)}
    </>
  );
}
