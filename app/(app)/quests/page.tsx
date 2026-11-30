import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import QuestsTabs from "@/components/QuestsTabs";
import type { CatalogItem, Stats, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function QuestsPage({ searchParams }: { searchParams: { tab?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.rpc("tick");

  const [tasks, pCat, jCat, wallet, statsRes, action] = await Promise.all([
    supabase.rpc("my_tasks"),
    supabase.from("reward_catalog").select("id,title,reward_amount,xp_amount").eq("category", "personal").eq("active", true).order("reward_amount"),
    supabase.from("reward_catalog").select("id,title,reward_amount,xp_amount").eq("category", "community_job").eq("active", true).order("reward_amount"),
    supabase.from("wallets").select("available_balance").eq("owner_type", "user").eq("owner_id", user.id).single(),
    supabase.rpc("my_stats"),
    supabase.rpc("my_action_count"),
  ]);

  return (
    <QuestsTabs
      initialTab={searchParams.tab === "friends" ? "friends" : "mine"}
      tasks={(tasks.data ?? []) as Task[]}
      personalCatalog={(pCat.data ?? []) as CatalogItem[]}
      jobCatalog={(jCat.data ?? []) as CatalogItem[]}
      stats={((statsRes.data ?? []) as Stats[])[0] ?? null}
      balance={Number(wallet.data?.available_balance ?? 0)}
      attention={typeof action.data === "number" ? action.data : 0}
    />
  );
}
