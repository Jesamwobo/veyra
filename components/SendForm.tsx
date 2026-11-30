"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { fmt } from "@/lib/format";
import Confetti from "@/components/Confetti";

type Match = { username: string };
const QUICK = [10, 25, 50, 100];

export default function SendForm({ balance }: { balance: number }) {
  const supabase = createClient();
  const router = useRouter();
  const [meId, setMeId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [to, setTo] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [confetti, setConfetti] = useState(false);
  const stop = useCallback(() => setConfetti(false), []);
  const idemKey = useRef(crypto.randomUUID());

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMeId(data.user?.id ?? null));
    const pre = new URLSearchParams(window.location.search).get("to");
    if (pre && /^[a-z0-9_]{3,20}$/.test(pre)) setTo(pre);
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const q = query.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (to || q.length < 2 || !meId) { setMatches([]); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase.from("profiles").select("username").ilike("username", `${q}%`).neq("id", meId).limit(5);
      setMatches((data ?? []) as Match[]);
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [query, to, meId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!to) return;
    setBusy(true); setNotice(null);
    const { error } = await supabase.rpc("transfer_vyr", { p_recipient_username: to, p_amount: Number(amount), p_idem: idemKey.current, p_note: note.trim() || null });
    if (error) setNotice({ ok: false, text: error.message });
    else {
      setNotice({ ok: true, text: `Sent ${fmt(Number(amount))} VYR to @${to}.` });
      setConfetti(true);
      idemKey.current = crypto.randomUUID();
      setTo(null); setQuery(""); setAmount(""); setNote("");
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <form onSubmit={send} className="panel space-y-4">
      {confetti && <Confetti onDone={stop} />}
      <p className="text-sm text-mist">You can send up to {fmt(balance)} VYR.</p>
      <div>
        <label className="label" htmlFor="to">To</label>
        {to ? (
          <div className="flex items-center justify-between rounded-xl border border-soc bg-soc/10 px-3.5 py-3">
            <span className="font-bold text-soc">@{to}</span>
            <button type="button" className="min-h-[44px] px-2 text-sm font-bold text-mist hover:text-cloud" onClick={() => setTo(null)}>Change</button>
          </div>
        ) : (
          <>
            <input id="to" className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by username" autoComplete="off" />
            {matches.length > 0 && (
              <ul className="mt-1 overflow-hidden rounded-xl border border-line bg-night">
                {matches.map((m) => <li key={m.username}><button type="button" className="block min-h-[44px] w-full px-3.5 text-left text-sm font-bold hover:bg-night3" onClick={() => { setTo(m.username); setMatches([]); }}>@{m.username}</button></li>)}
              </ul>
            )}
          </>
        )}
      </div>
      <div>
        <label className="label" htmlFor="amt">Amount (VYR)</label>
        <div className="mb-2 flex gap-2">
          {QUICK.map((q) => (
            <button key={q} type="button" onClick={() => setAmount(String(q))}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-extrabold transition ${amount === String(q) ? "border-vyr bg-vyr/15 text-vyr" : "border-line bg-night hover:border-vyr"}`}>{q}</button>
          ))}
        </div>
        <input id="amt" type="number" inputMode="numeric" min={1} step={1} className="input" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      </div>
      <div><label className="label" htmlFor="note">Note (optional)</label><input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder="Thanks for reviewing my site" /></div>
      {notice && <p role="status" className={`text-sm font-bold ${notice.ok ? "text-good" : "text-bad"}`}>{notice.text}</p>}
      <button className="btn-vyr" disabled={busy || !to || !amount}>Send VYR</button>
    </form>
  );
}
