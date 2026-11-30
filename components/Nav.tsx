"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M3 11l9-8 9 8v10H3z" />,
  quests: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></>,
  arena: <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />,
  feed: <path d="M4 5h16v11H9l-5 4z" />,
  me: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></>,
};

const links = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/quests", label: "Quests", icon: "quests" },
  { href: "/leaderboard", label: "Arena", icon: "arena" },
  { href: "/feed", label: "Feed", icon: "feed" },
  { href: "/me", label: "Me", icon: "me" },
];

export default function Nav() {
  const path = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await createClient().rpc("my_action_count");
      if (alive && typeof data === "number") setCount(data);
    };
    load();
    const t = setInterval(load, 60000);
    return () => { alive = false; clearInterval(t); };
  }, [path]);

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-[#0F1540]/95 backdrop-blur" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto grid max-w-xl grid-cols-5 px-2 pt-1.5">
        {links.map((l) => {
          const on = path === l.href || (l.href !== "/dashboard" && path.startsWith(l.href));
          return (
            <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined}
              className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-extrabold ${on ? "text-cloud" : "text-mist"}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={on ? "#A895FF" : "#A9B0DD"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICONS[l.icon]}</svg>
              {l.label}
              {l.href === "/quests" && count > 0 && (
                <span className="absolute right-[22%] top-1.5 min-w-[18px] rounded-full bg-soc px-1 text-center text-[11px] font-extrabold leading-[18px] text-night">{count}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
