import { OUTFITS, SKINS, normalizeAvatar } from "@/lib/avatar";

const HAIR = "#1A1220";

function hairBack(h: string) {
  switch (h) {
    case "afro": return <circle cx="52" cy="41" r="19" fill={HAIR} />;
    case "braids": return <path d="M36 40v28M41 38v30M63 38v30M68 40v28" stroke={HAIR} strokeWidth="3.5" strokeLinecap="round" fill="none" />;
    case "locs": return <path d="M35 42v22M39 40v26M65 40v26M69 42v22" stroke={HAIR} strokeWidth="4" strokeLinecap="round" fill="none" />;
    default: return null;
  }
}

function hairFront(h: string) {
  const cap = <path d="M37 44 Q37 30 52 30 Q67 30 67 44 Q60 37 52 37 Q44 37 37 44Z" fill={HAIR} />;
  switch (h) {
    case "bald": return null;
    case "mohawk": return <path d="M47 38 L50 20 L54 20 L57 38 Q52 34 47 38Z" fill={HAIR} />;
    case "gele": return <path d="M30 42 Q32 20 52 22 Q72 20 74 42 L66 44 Q52 34 38 44Z M60 20 Q70 10 78 18 Q70 26 62 24Z" fill="#E5527A" />;
    case "crown": return <>{cap}<path d="M39 34 L42 22 L48 29 L52 20 L56 29 L62 22 L65 34Z" fill="#E8E8FF" /></>;
    default: return cap;
  }
}

/** Player avatar. `ring` (0..1) draws the XP ring around it; `badge` is a small label under it. */
export default function Avatar({
  config, size = 64, ring, badge, className,
}: { config?: unknown; size?: number; ring?: number | null; badge?: string; className?: string }) {
  const a = normalizeAvatar(config);
  const skin = SKINS[a.skin];
  const outfit = OUTFITS[a.outfit].color;
  const ember = a.frame === "ember";
  const small = size < 56;

  return (
    <div className={`relative inline-block shrink-0 ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 104 104" role={small ? undefined : "img"} aria-label={small ? undefined : "Avatar"} aria-hidden={small ? true : undefined}>
        <defs><clipPath id="vy-hx"><polygon points="52,18 81,35 81,69 52,86 23,69 23,35" /></clipPath></defs>
        {ring !== null && ring !== undefined && (
          <>
            <circle cx="52" cy="52" r="47" fill="none" stroke="#2A2F6E" strokeWidth="5" />
            <circle cx="52" cy="52" r="47" fill="none" stroke="#A895FF" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={`${(Math.max(0.02, Math.min(1, ring)) * 295.3).toFixed(1)} 296`} transform="rotate(-90 52 52)" />
          </>
        )}
        {a.frame === "double" && <polygon points="52,12 86,32 86,72 52,92 18,72 18,32" fill="none" stroke="#3DE0F5" strokeWidth="1.5" opacity=".75" />}
        <polygon points="52,18 81,35 81,69 52,86 23,69 23,35" fill="#131A4B" stroke={ember ? "#FF8C42" : "#A895FF"} strokeWidth={ember ? 3 : 2} />
        <g clipPath="url(#vy-hx)">
          {hairBack(a.hair)}
          <path d="M26 90 Q26 66 40 63 L64 63 Q78 66 78 90 Z" fill={outfit} />
          <rect x="47" y="56" width="10" height="10" fill={skin} />
          <circle cx="52" cy="46" r="15" fill={skin} />
          {hairFront(a.hair)}
          <circle cx="46" cy="47" r="1.8" fill="#12163A" />
          <circle cx="58" cy="47" r="1.8" fill="#12163A" />
          <path d="M47 53 Q52 57 57 53" fill="none" stroke="#12163A" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        {ember && <g fill="#FF8C42"><circle cx="20" cy="30" r="1.6" /><circle cx="86" cy="26" r="1.3" /><circle cx="90" cy="70" r="1.6" /></g>}
      </svg>
      {badge && (
        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-xp px-2.5 py-0.5 font-display text-[10px] font-bold uppercase text-night" style={{ bottom: -8 }}>
          {badge}
        </span>
      )}
    </div>
  );
}
