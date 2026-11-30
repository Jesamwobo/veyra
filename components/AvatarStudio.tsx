"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Avatar from "@/components/Avatar";
import { FRAMES, HAIRS, OUTFITS, SKINS, SKIN_NAMES, normalizeAvatar, type AvatarConfig } from "@/lib/avatar";
import { LEVELS } from "@/lib/levels";

type Tab = "skin" | "hair" | "outfit" | "frame";
const TABS: { id: Tab; label: string }[] = [
  { id: "skin", label: "Skin" }, { id: "hair", label: "Hair" }, { id: "outfit", label: "Outfit" }, { id: "frame", label: "Frame" },
];

function Option({ label, selected, locked, lockText, onClick, children }: {
  label: string; selected: boolean; locked: boolean; lockText: string; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button type="button" aria-pressed={selected} aria-disabled={locked} onClick={() => !locked && onClick()}
      className={`flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 bg-night2 px-1 py-2 text-xs font-extrabold ${selected ? "border-xp" : "border-line"} ${locked ? "cursor-not-allowed opacity-55" : ""}`}>
      {children}
      <span>{label}</span>
      {locked && <span className="text-[11px] text-xp">{lockText}</span>}
    </button>
  );
}

export default function AvatarStudio({ initial, tagline, rankIndex }: { initial: unknown; tagline: string | null; rankIndex: number }) {
  const router = useRouter();
  const [cfg, setCfg] = useState<AvatarConfig>(normalizeAvatar(initial));
  const [tag, setTag] = useState(tagline ?? "");
  const [tab, setTab] = useState<Tab>("hair");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (patch: Partial<AvatarConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const lockText = (rank: number) => `Unlocks at ${LEVELS[rank].name}`;

  async function save() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("save_avatar", { p_avatar: cfg, p_tagline: tag });
    if (error) { setError(error.message); setBusy(false); return; }
    router.push("/me"); router.refresh();
  }

  return (
    <>
      <div className="grid place-items-center rounded-3xl bg-gradient-to-b from-[#2B1F8F] to-night2 py-8">
        <Avatar config={cfg} size={190} ring={null} />
        <p className="mt-3 text-sm font-bold text-mist">{LEVELS[rankIndex].name} rank</p>
      </div>

      <div role="tablist" aria-label="Customise" className="mt-4 grid grid-cols-4 gap-2">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-[44px] rounded-full text-sm font-extrabold ${tab === t.id ? "bg-xp text-night" : "bg-night2 text-mist"}`}>{t.label}</button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {tab === "skin" && SKINS.map((c, i) => (
          <Option key={c} label={SKIN_NAMES[i]} selected={cfg.skin === i} locked={false} lockText="" onClick={() => set({ skin: i })}>
            <span className="h-8 w-8 rounded-full" style={{ background: c }} />
          </Option>
        ))}
        {tab === "hair" && HAIRS.map((h) => (
          <Option key={h.id} label={h.name} selected={cfg.hair === h.id} locked={rankIndex < h.rank} lockText={lockText(h.rank)} onClick={() => set({ hair: h.id })}>
            <Avatar config={{ ...cfg, hair: h.id, frame: "hex" }} size={44} />
          </Option>
        ))}
        {tab === "outfit" && OUTFITS.map((o, i) => (
          <Option key={o.name} label={o.name} selected={cfg.outfit === i} locked={rankIndex < o.rank} lockText={lockText(o.rank)} onClick={() => set({ outfit: i })}>
            <span className="h-8 w-8 rounded-xl" style={{ background: o.color }} />
          </Option>
        ))}
        {tab === "frame" && FRAMES.map((f) => (
          <Option key={f.id} label={f.name} selected={cfg.frame === f.id} locked={rankIndex < f.rank} lockText={lockText(f.rank)} onClick={() => set({ frame: f.id })}>
            <Avatar config={{ ...cfg, frame: f.id }} size={44} />
          </Option>
        ))}
      </div>

      <div className="mt-5">
        <label className="label" htmlFor="tagline">Tagline</label>
        <input id="tagline" className="input" value={tag} maxLength={60} onChange={(e) => setTag(e.target.value)} placeholder="Builder of small habits" />
      </div>
      <p className="mt-3 text-sm text-mist">Looks unlock as your rank grows. They are never bought with VYR, so your avatar shows what you did, not what you spent.</p>
      {error && <p role="alert" className="mt-3 text-sm font-bold text-bad">{error}</p>}
      <button className="btn-primary mt-4 w-full" disabled={busy} onClick={save}>Save look</button>
    </>
  );
}
