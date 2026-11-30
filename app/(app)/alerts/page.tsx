import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NotificationList from "@/components/NotificationList";
import type { NotificationRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Alerts() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  await supabase.rpc("tick");
  const { data } = await supabase.from("notifications").select("id,kind,title,body,link,read_at,created_at").order("created_at", { ascending: false }).limit(50);
  return <NotificationList initial={(data ?? []) as NotificationRow[]} userId={user.id} />;
}
