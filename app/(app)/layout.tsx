import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Nav from "@/components/Nav";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: wallet } = await supabase.from("wallets").select("id, available_balance").eq("owner_type", "user").eq("owner_id", user.id).single();

  return (
    <>
      {wallet && <Header userId={user.id} walletId={wallet.id} balance={Number(wallet.available_balance)} />}
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">{children}</main>
      <Nav />
    </>
  );
}
