import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ArenaBoard from "@/components/ArenaBoard";
import type { ArenaRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Arena() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.rpc("arena_board", { p_period: "week" });
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Arena</h1>
      <p className="mt-1 text-sm text-mist">Ranked by XP from verified quests and tasks. Weekly rankings reset every 7 days.</p>
      <ArenaBoard initial={(data ?? []) as ArenaRow[]} meId={user.id} />
    </>
  );
}
