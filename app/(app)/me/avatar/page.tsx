import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AvatarStudio from "@/components/AvatarStudio";
import { getLevel } from "@/lib/levels";

export const dynamic = "force-dynamic";

export default async function AvatarPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("avatar, tagline, reputation_xp").eq("id", user.id).single();
  if (!data) redirect("/me");
  return (
    <>
      <h1 className="mb-4 font-display text-2xl font-bold">Avatar studio</h1>
      <AvatarStudio initial={data.avatar} tagline={data.tagline} rankIndex={getLevel(data.reputation_xp).index} />
    </>
  );
}
