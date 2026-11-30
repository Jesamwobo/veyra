"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { CatalogItem, Stats, Task } from "@/lib/types";
import { fmt } from "@/lib/format";
import ContractCard from "@/components/ContractCard";
import Confetti from "@/components/Confetti";
import DeadlinePicker from "@/components/DeadlinePicker";
import MemberPicker from "@/components/MemberPicker";
import ProofForm from "@/components/ProofForm";

const IDEAS = [
  { t: "Read 5 pages", r: 10 },
  { t: "Read 20 pages", r: 25 },
  { t: "Finish one lesson", r: 50 },
  { t: "Do a practical exercise", r: 100 },
  { t: "Hit a project milestone", r: 200 },
];
const ENDED: Record<string, string> = { completed: "Verified", expired: "Expired", cancelled: "Dropped" };

export default function MissionBoard({ missions, catalog, stats }: { missions: Task[]; catalog: CatalogItem[]; stats: Stats | null }) {
  const supabase = createClient();
  const router = useRouter();
  const [creating, setCreating] = useState(missions.length === 0);
  const [title, setTitle] = useState("");
  const [catalogId, setCatalogId] = useState(catalog[0]?.id ?? "");
  const [deadline, setDeadline] = useState("");
  const [verifier, setVerifier] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);

  const active = missions.filter((m) => m.status === "open" || m.status === "submitted");
  const ended = missions.filter((m) => ["completed", "expired", "cancelled"].includes(m.status)).slice(0, 6);
  const room = stats ? Math.max(0, stats.daily_cap - stats.used_today) : null;
  const picked = catalog.find((c) => c.id === catalogId);

  function pickIdea(idea: { t: string; r: number }) {
    setTitle(idea.t);
    const match = catalog.find((c) => c.reward_amount === idea.r);
    if (match) setCatalogId(match.id);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!verifier) { setNotice({ ok: false, text: "Choose a member to verify this quest." }); return; }
    if (!deadline) { setNotice({ ok: false, text: "Set a deadline." }); return; }
    setBusy("create");
    const { error } = await supabase.rpc("create_mission", {
      p_title: title.trim(), p_catalog_id: catalogId,
      p_deadline: new Date(deadline).toISOString(), p_verifier_username: verifier,
    });
    if (error) setNotice({ ok: false, text: error.message });
    else {
      setTitle(""); setDeadline(""); setCreating(false);
      setNotice({ ok: true, text: "Quest added. Finish it before the deadline, then submit proof." });
      setConfetti(true);
      router.refresh();
    }
    setBusy(null);
  }

  async function submit(m: Task, text: string, link: string) {
    setBusy(m.id); setNotice(null);
    const { error } = await supabase.rpc("submit_mission", { p_mission_id: m.id, p_text: text, p_url: link.trim() || null });
    if (error) setNotice({ ok: false, text: error.message });
    else {
      setSubmittingId(null);
      setNotice({ ok: true, text: `Submitted. @${m.verifier_username} will verify it, and your VYR and XP arrive when they approve.` });
      router.refresh();
    }
    setBusy(null);
  }

  async function drop(id: string) {
    setBusy(id); setNotice(null);
    const { error } = await supabase.rpc("cancel_mission", { p_mission_id: id });
    if (error) setNotice({ ok: false, text: error.message });
    else router.refresh();
    setBusy(null);
  }

  return (
    <section aria-labelledby="mb-h">
      {confetti && <Confetti onDone={() => setConfetti(false)} />}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="mb-h" className="font-display text-xl font-bold">Your quests</h2>
          <p className="text-sm text-mist">A friend verifies your work before rewards unlock.{room !== null && ` Up to ${fmt(room)} VYR left today.`}</p>
        </div>
        {!creating && <button className="btn-primary shrink-0" onClick={() => setCreating(true)}>New quest</button>}
      </div>

      {creating && (
        <form onSubmit={create} className="panel mt-4 space-y-4">
          <div>
            <p className="label">Quick ideas</p>
            <div className="flex flex-wrap gap-2">
              {IDEAS.map((i) => (
                <button key={i.t} type="button" onClick={() => pickIdea(i)} className="min-h-[40px] rounded-full border border-line bg-night px-3 text-sm font-bold transition hover:border-xp">
                  {i.t} <span className="text-vyr">+{i.r}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="m-title">What will you do?</label>
            <input id="m-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Read chapter 3 of my design book" maxLength={120} required />
          </div>
          <div>
            <label className="label" htmlFor="m-diff">Difficulty</label>
            <select id="m-diff" className="input" value={catalogId} onChange={(e) => setCatalogId(e.target.value)}>
              {catalog.map((c) => <option key={c.id} value={c.id}>{c.title} ({c.reward_amount} VYR)</option>)}
            </select>
            {picked && <p className="mt-1.5 text-xs text-mist">Pays <span className="font-bold text-vyr">{picked.reward_amount} VYR</span>{picked.xp_amount ? <> and <span className="font-bold text-xp">{picked.xp_amount} XP</span></> : null} once verified.</p>}
          </div>
          <DeadlinePicker id="m-deadline" value={deadline} onChange={setDeadline} />
          <MemberPicker id="m-verifier" label="Who will verify it?" value={verifier} onChange={setVerifier} />
          <div className="flex gap-2">
            <button className="btn-primary" disabled={busy === "create" || !title.trim()}>Add quest</button>
            {missions.length > 0 && <button type="button" className="btn-ghost" onClick={() => setCreating(false)}>Cancel</button>}
          </div>
        </form>
      )}

      {notice && <p role="status" className={`mt-3 text-sm font-bold ${notice.ok ? "text-good" : "text-bad"}`}>{notice.text}</p>}

      {active.length === 0 ? (
        <p className="mt-6 text-mist">No active quests yet.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {active.map((m) => (
            <div key={m.id}>
              <ContractCard t={m}
                note={
                  <>
                    <p className="mt-2 text-xs font-bold text-cardink/60">Verifier: @{m.verifier_username}</p>
                    {m.status === "open" && m.rejection_count > 0 && m.review_note && <p className="mt-2 rounded-lg bg-badd/10 px-3 py-2 text-sm font-bold text-badd">@{m.verifier_username} asked for changes: {m.review_note}</p>}
                    {m.status === "submitted" && <p className="mt-2 rounded-lg bg-xpd/10 px-3 py-2 text-sm font-bold text-xpd">Waiting for @{m.verifier_username} to verify.</p>}
                  </>
                }
                footer={
                  <>
                    {m.status === "open" && <button className="btn-primary" disabled={busy === m.id} onClick={() => setSubmittingId(submittingId === m.id ? null : m.id)}>Submit proof</button>}
                    <button className="btn-soft" disabled={busy === m.id} onClick={() => drop(m.id)}>{m.status === "submitted" ? "Withdraw" : "Drop"}</button>
                  </>
                } />
              {m.status === "open" && submittingId === m.id && <ProofForm busy={busy === m.id} cta="Send for verification" onSubmit={(t, l) => submit(m, t, l)} />}
            </div>
          ))}
        </div>
      )}

      {ended.length > 0 && (
        <div className="mt-8">
          <h3 className="eyebrow mb-2">Recently ended</h3>
          <ul className="divide-y divide-line text-sm">
            {ended.map((m) => (
              <li key={m.id} className="flex justify-between gap-3 py-2.5">
                <span className="truncate">{m.title}</span>
                <span className={`shrink-0 font-bold ${m.status === "completed" ? "text-good" : "text-mist"}`}>
                  {m.status === "completed" ? `+${fmt(m.reward_amount)} VYR · ` : ""}{ENDED[m.status] ?? m.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
