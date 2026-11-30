"use client";
import { useEffect, useState } from "react";
import { fmtDeadline, timeLeft } from "@/lib/time";

/** Time left plus the exact deadline. Renders after mount to avoid server/browser clock mismatch. */
export default function Countdown({ deadline, tone = "dark" }: { deadline: string; tone?: "dark" | "light" }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  if (now === null) return <span className="invisible">Due soon</span>;
  const t = timeLeft(deadline, now);
  const hot = t.overdue || t.urgent;
  const cls = hot ? (tone === "light" ? "font-extrabold text-badd" : "font-extrabold text-bad") : tone === "light" ? "font-bold text-cardink/70" : "font-bold text-mist";
  return (
    <span className={cls}>
      {t.text} <span className="font-medium opacity-70">({fmtDeadline(deadline)})</span>
    </span>
  );
}
