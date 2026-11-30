"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  const fromRef = useRef(target);
  useEffect(() => {
    const from = fromRef.current;
    if (from === target) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/** Live VYR balance: follows server refreshes and realtime wallet updates. */
export function useLiveBalance(walletId: string, initial: number, tag: string) {
  const [balance, setBalance] = useState(initial);
  const [delta, setDelta] = useState<{ v: number; k: number } | null>(null);
  const prev = useRef(initial);
  const shown = useCountUp(balance);

  useEffect(() => setBalance(initial), [initial]);

  useEffect(() => {
    const diff = balance - prev.current;
    prev.current = balance;
    if (diff !== 0) setDelta({ v: diff, k: Date.now() });
  }, [balance]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`wallet-${tag}-${walletId}`)
      .on("postgres_changes",
        { event: "UPDATE", schema: "public", table: "wallets", filter: `id=eq.${walletId}` },
        (p) => setBalance(Number((p.new as { available_balance: number }).available_balance)))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [walletId, tag]);

  return { balance, shown, delta };
}
