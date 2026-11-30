"use client";
import { useState } from "react";
import MissionBoard from "@/components/MissionBoard";
import TaskBoard from "@/components/TaskBoard";
import type { CatalogItem, Stats, Task } from "@/lib/types";

export default function QuestsTabs({
  initialTab, tasks, personalCatalog, jobCatalog, stats, balance, attention,
}: {
  initialTab: "mine" | "friends"; tasks: Task[]; personalCatalog: CatalogItem[]; jobCatalog: CatalogItem[];
  stats: Stats | null; balance: number; attention: number;
}) {
  const [tab, setTab] = useState(initialTab);
  const mine = tasks.filter((t) => t.mission_type === "personal" && t.is_creator);
  const tabs: { id: "mine" | "friends"; label: string }[] = [{ id: "mine", label: "My quests" }, { id: "friends", label: "With friends" }];

  return (
    <>
      <h1 className="font-display text-2xl font-bold">Quest board</h1>
      <div role="tablist" aria-label="Quest views" className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-night2 p-1.5">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-xl text-sm font-extrabold transition ${tab === t.id ? "bg-xpd text-white" : "text-mist"}`}>
            {t.label}
            {t.id === "friends" && attention > 0 && <span className="ml-1.5 rounded-full bg-soc px-1.5 text-[11px] text-night">{attention}</span>}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "mine" ? <MissionBoard missions={mine} catalog={personalCatalog} stats={stats} /> : <TaskBoard tasks={tasks} catalog={jobCatalog} balance={balance} />}
      </div>
    </>
  );
}
