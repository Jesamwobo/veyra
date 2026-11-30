import Countdown from "@/components/Countdown";
import { fmt } from "@/lib/format";
import { tierInfo } from "@/lib/tiers";
import type { Task } from "@/lib/types";

/** A quest drawn as a torn ticket. `footer` holds the action(s). */
export default function ContractCard({ t, footer, note }: { t: Task; footer: React.ReactNode; note?: React.ReactNode }) {
  const tier = tierInfo(t.mission_type, t.difficulty);
  return (
    <div className="ticket">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cardink" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#A895FF" strokeWidth="2" strokeLinejoin="round"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" /></svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.12em] text-cardink/60">
            {tier.label}
            <span className="flex gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i <= tier.pips ? "bg-xpd" : "bg-cardink/20"}`} />)}
            </span>
          </p>
          <p className="font-display text-[15px] font-bold leading-snug">{t.title}</p>
        </div>
        <div className="shrink-0 text-right">
          <span className="chip bg-cardink text-vyr">+{fmt(t.reward_amount)} VYR</span>
          {t.xp_amount > 0 && <p className="mt-1 text-xs font-extrabold text-xpd">+{t.xp_amount} XP</p>}
        </div>
      </div>
      {note}
      <div className="stub">
        <span className="notch -left-[9px]" aria-hidden="true" />
        <span className="notch -right-[9px]" aria-hidden="true" />
        <span className="text-[13px]"><Countdown deadline={t.deadline} tone="light" /></span>
        <div className="flex shrink-0 gap-2">{footer}</div>
      </div>
    </div>
  );
}
