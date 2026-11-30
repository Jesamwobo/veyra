import { redirect } from "next/navigation";
export default function SendRedirect({ searchParams }: { searchParams: { to?: string } }) {
  redirect(searchParams.to ? `/wallet?to=${encodeURIComponent(searchParams.to)}` : "/wallet");
}
