"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { CatalogItem, Task } from "@/lib/types";
import { fmt } from "@/lib/format";
import Countdown from "@/components/Countdown";
import DeadlinePicker from "@/components/DeadlinePicker";
import MemberPicker from "@/components/MemberPicker";
import ProofForm from "@/components/ProofForm";

type Notice = { ok: boolean; text: string } | null;
type Result = { error: { message: string } | null };
type Run = (key: string, fn: () => PromiseLike<Result>, okText: string) => Promise<void>;

const STATUS: Record<string, string> = {
  open: "Waiting for response", in_progress: "In progress", submitted: "Awaiting review",
  completed: "Completed", expired: "Expired", cancelled: "Cancelled", disputed: "In dispute",
};

const Pay = ({ t }: { t: Task }) => (
  <span><span className="font-extrabold text-vyr">{fmt(t.reward_amount)} VYR</span>{t.xp_amount > 0 && <span className="font-extrabold text-xp"> · {t.xp_amount} XP</span>}</span>
);

function Evidence({ t }: { t: Task }) {
  return (
    <div className="mt-2 rounded-xl bg-night p-3 text-sm">
      <p className="whitespace-pre-wrap">{t.submission_text}</p>
      {t.evidence_url && <a href={t.evidence_url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all font-bold text-soc hover:underline">{t.evidence_url}</a>}
    </div>
  );
}

function ReviewCard({ t, busy, run }: { t: Task; busy: string | null; run: Run }) {
  const supabase = createClient();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const personal = t.mission_type === "personal";
  const who = personal ? t.creator_username : t.assignee_username;
  const mine = busy === t.id;
  return (
    <li className="panel">
      <p className="text-xs font-extrabold uppercase tracking-wider text-soc">{personal ? "Verify a quest" : "Review work"} · @{who}</p>
      <p className="mt-1 font-display text-[15px] font-bold">{t.title}</p>
      <p className="text-sm text-mist"><Pay t={t} /> · <Countdown deadline={t.deadline} /></p>
      <Evidence t={t} />
      {rejecting ? (
        <div className="mt-3 space-y-2">
          <label className="label" htmlFor={`rej-${t.id}`}>What needs to change?</label>
          <input id={`rej-${t.id}`} className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
          <div className="flex gap-2">
            <button className="btn-primary" disabled={mine || note.trim().length < 3}
              onClick={() => run(t.id, () => supabase.rpc("review_mission", { p_mission_id: t.id, p_approve: false, p_note: note.trim() }), "Sent back with your note.")}>Send feedback</button>
            <button className="btn-ghost" onClick={() => setRejecting(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <button className="btn-good" disabled={mine}
            onClick={() => run(t.id, () => supabase.rpc("review_mission", { p_mission_id: t.id, p_approve: true, p_note: null }),
              personal ? `Verified. @${who} earned ${fmt(t.reward_amount)} VYR.` : `Approved. @${who} was paid ${fmt(t.reward_amount)} VYR.`)}>Approve</button>
          <button className="btn-ghost" disabled={mine} onClick={() => setRejecting(true)}>Reject</button>
        </div>
      )}
    </li>
  );
}

function InviteCard({ t, busy, run }: { t: Task; busy: string | null; run: Run }) {
  const supabase = createClient();
  const mine = busy === t.id;
  return (
    <li className="panel">
      <p className="text-xs font-extrabold uppercase tracking-wider text-soc">Task invite · @{t.creator_username}</p>
      <p className="mt-1 font-display text-[15px] font-bold">{t.title}</p>
      {t.description && <p className="mt-1 whitespace-pre-wrap text-sm text-mist">{t.description}</p>}
      <p className="mt-1 text-sm text-mist">Pays <Pay t={t} /> · <Countdown deadline={t.deadline} /></p>
      <div className="mt-3 flex gap-2">
        <button className="btn-good" disabled={mine} onClick={() => run(t.id, () => supabase.rpc("respond_task", { p_mission_id: t.id, p_accept: true }), "Accepted. Submit your work before the deadline.")}>Accept</button>
        <button className="btn-ghost" disabled={mine} onClick={() => run(t.id, () => supabase.rpc("respond_task", { p_mission_id: t.id, p_accept: false }), "Declined.")}>Decline</button>
      </div>
    </li>
  );
}

function WorkCard({ t, busy, run }: { t: Task; busy: string | null; run: Run }) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  return (
    <li className="panel">
      <p className="text-xs font-extrabold uppercase tracking-wider text-xp">Your task · @{t.creator_username}</p>
      <p className="mt-1 font-display text-[15px] font-bold">{t.title}</p>
      {t.description && <p className="mt-1 whitespace-pre-wrap text-sm text-mist">{t.description}</p>}
      <p className="mt-1 text-sm text-mist">Pays <Pay t={t} /> · <Countdown deadline={t.deadline} /></p>
      {t.rejection_count > 0 && t.review_note && <p className="mt-2 rounded-lg bg-bad/10 px-3 py-2 text-sm font-bold text-bad">@{t.creator_username} asked for changes: {t.review_note}</p>}
      {open ? (
        <ProofForm busy={busy === t.id} cta="Submit work"
          onSubmit={(text, link) => run(t.id, () => supabase.rpc("submit_mission", { p_mission_id: t.id, p_text: text, p_url: link.trim() || null }), "Work submitted. You are paid when it is approved.")} />
      ) : (
        <button className="btn-primary mt-3" onClick={() => setOpen(true)}>Submit work</button>
      )}
    </li>
  );
}

export default function TaskBoard({ tasks, catalog, balance }: { tasks: Task[]; catalog: CatalogItem[]; balance: number }) {
  const supabase = createClient();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tier, setTier] = useState(catalog[0]?.id ?? "");
  const [assignee, setAssignee] = useState<string | null>(null);
  const [deadline, setDeadline] = useState("");

  const run: Run = async (key, fn, okText) => {
    setBusy(key); setNotice(null);
    const { error } = await fn();
    if (error) setNotice({ ok: false, text: error.message });
    else { setNotice({ ok: true, text: okText }); router.refresh(); }
    setBusy(null);
  };

  const jobs = tasks.filter((t) => t.mission_type === "community_job");
  const reviewQueue = tasks.filter((t) => t.status === "submitted" && ((t.mission_type === "personal" && t.is_verifier) || (t.mission_type === "community_job" && t.is_creator)));
  const invites = jobs.filter((t) => t.is_assignee && t.status === "open");
  const myWork = jobs.filter((t) => t.is_assignee && t.status === "in_progress");
  const assignedByMe = jobs.filter((t) => t.is_creator && ["open", "in_progress", "disputed"].includes(t.status));
  const waiting = jobs.filter((t) => t.is_assignee && t.status === "submitted");
  const history = tasks.filter((t) => ["completed", "expired", "cancelled"].includes(t.status) && (t.mission_type === "community_job" || t.is_verifier)).slice(0, 12);
  const attention = reviewQueue.length + invites.length + myWork.length;
  const picked = catalog.find((c) => c.id === tier);

  async function assign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignee) { setNotice({ ok: false, text: "Choose who to assign the task to." }); return; }
    if (!deadline) { setNotice({ ok: false, text: "Set a deadline." }); return; }
    await run("assign", () => supabase.rpc("assign_task", {
      p_title: title.trim(), p_description: desc.trim(), p_catalog_id: tier,
      p_assignee_username: assignee, p_deadline: new Date(deadline).toISOString(),
    }), "Task sent. The reward is held in escrow until you approve the work.");
    setTitle(""); setDesc(""); setDeadline("");
  }

  return (
    <>
      <p className="text-sm text-mist">Verify friends’ quests, do tasks for others, or assign your own.</p>
      {notice && <p role="status" className={`mt-3 text-sm font-bold ${notice.ok ? "text-good" : "text-bad"}`}>{notice.text}</p>}

      <section className="mt-5" aria-labelledby="att-h">
        <h2 id="att-h" className="eyebrow mb-3">Needs you {attention > 0 && <span className="ml-1 rounded-full bg-soc px-2 py-0.5 text-night">{attention}</span>}</h2>
        {attention === 0 ? <p className="text-mist">You’re all caught up.</p> : (
          <ul className="space-y-3">
            {reviewQueue.map((t) => <ReviewCard key={t.id} t={t} busy={busy} run={run} />)}
            {invites.map((t) => <InviteCard key={t.id} t={t} busy={busy} run={run} />)}
            {myWork.map((t) => <WorkCard key={t.id} t={t} busy={busy} run={run} />)}
          </ul>
        )}
      </section>

      <section className="mt-9" aria-labelledby="assign-h">
        <h2 id="assign-h" className="eyebrow mb-1">Assign a task</h2>
        <p className="mb-3 text-sm text-mist">You have {fmt(balance)} VYR. The reward leaves your wallet now and sits in escrow. It is paid when you approve, and refunded if the task is declined, cancelled before acceptance, or missed.</p>
        <form onSubmit={assign} className="panel space-y-4">
          <div><label className="label" htmlFor="t-title">Task</label><input id="t-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Review my business website" required /></div>
          <div><label className="label" htmlFor="t-desc">What does done look like?</label><textarea id="t-desc" className="input min-h-[88px]" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={1000} placeholder="Check navigation, mobile layout and clarity. Send me a short list of fixes." required /></div>
          <div>
            <label className="label" htmlFor="t-tier">Reward</label>
            <select id="t-tier" className="input" value={tier} onChange={(e) => setTier(e.target.value)}>{catalog.map((c) => <option key={c.id} value={c.id}>{c.title} ({c.reward_amount} VYR)</option>)}</select>
            {picked?.xp_amount ? <p className="mt-1.5 text-xs text-mist">The worker also earns <span className="font-bold text-xp">{picked.xp_amount} XP</span>.</p> : null}
          </div>
          <MemberPicker id="t-assignee" label="Assign to" value={assignee} onChange={setAssignee} />
          <DeadlinePicker id="t-deadline" value={deadline} onChange={setDeadline} />
          <button className="btn-primary" disabled={busy === "assign" || !title.trim() || desc.trim().length < 10}>Send task</button>
        </form>
      </section>

      {(assignedByMe.length > 0 || waiting.length > 0) && (
        <section className="mt-9" aria-labelledby="mine-h">
          <h2 id="mine-h" className="eyebrow mb-3">In progress</h2>
          <ul className="space-y-3">
            {assignedByMe.map((t) => (
              <li key={t.id} className="panel flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{t.title}</p>
                  <p className="text-sm text-mist">To @{t.assignee_username} · <Pay t={t} /> · {STATUS[t.status]}</p>
                  {t.status !== "disputed" ? <p className="text-sm"><Countdown deadline={t.deadline} /></p> : <p className="text-sm font-bold text-bad">Reward stays in escrow until the dispute is resolved.</p>}
                </div>
                {t.status === "open" && <button className="btn-ghost shrink-0" disabled={busy === t.id} onClick={() => run(t.id, () => supabase.rpc("cancel_mission", { p_mission_id: t.id }), "Cancelled. Your VYR was refunded.")}>Cancel</button>}
              </li>
            ))}
            {waiting.map((t) => (
              <li key={t.id} className="panel"><p className="font-bold">{t.title}</p><p className="text-sm text-mist">Submitted to @{t.creator_username} · <Pay t={t} /> · they have 48 hours to respond</p></li>
            ))}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-9" aria-labelledby="hist-h">
          <h2 id="hist-h" className="eyebrow mb-2">History</h2>
          <ul className="divide-y divide-line text-sm">
            {history.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0"><span className="block truncate font-bold">{t.title}</span><span className="block text-mist">{t.mission_type === "personal" ? `Verified for @${t.creator_username}` : t.is_creator ? `To @${t.assignee_username}` : `From @${t.creator_username}`}</span></span>
                <span className="shrink-0 text-right"><span className="block font-extrabold text-vyr">{fmt(t.reward_amount)} VYR</span><span className={`block font-bold ${t.status === "completed" ? "text-good" : "text-mist"}`}>{STATUS[t.status]}</span></span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
