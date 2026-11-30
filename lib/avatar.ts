export type AvatarConfig = { skin: number; hair: string; outfit: number; frame: string };

export const SKINS = ["#F1C9A5", "#D9A074", "#B97A4B", "#8D5524", "#5E3A1C", "#3B2312"];
export const SKIN_NAMES = ["Light", "Tan", "Brown", "Deep brown", "Dark brown", "Darkest"];

// rank = minimum rank index (0 Newcomer ... 5 Legend). Mirrors save_avatar() in the database.
export const HAIRS = [
  { id: "crop", name: "Crop", rank: 0 },
  { id: "afro", name: "Afro", rank: 0 },
  { id: "braids", name: "Braids", rank: 0 },
  { id: "bald", name: "Bald", rank: 0 },
  { id: "locs", name: "Locs", rank: 0 },
  { id: "mohawk", name: "Mohawk", rank: 1 },
  { id: "gele", name: "Gele", rank: 3 },
  { id: "crown", name: "Crown", rank: 5 },
];
export const OUTFITS = [
  { name: "Violet", color: "#5B3CF0", rank: 0 },
  { name: "Teal", color: "#0F8FA3", rank: 0 },
  { name: "Coral", color: "#D9534F", rank: 0 },
  { name: "Slate", color: "#3A4270", rank: 0 },
  { name: "Gold thread", color: "#C99512", rank: 2 },
  { name: "Emerald", color: "#0F7A55", rank: 4 },
];
export const FRAMES = [
  { id: "hex", name: "Hex", rank: 0 },
  { id: "double", name: "Double ring", rank: 2 },
  { id: "ember", name: "Ember", rank: 4 },
];

export const DEFAULT_AVATAR: AvatarConfig = { skin: 3, hair: "afro", outfit: 0, frame: "hex" };

export function normalizeAvatar(a: unknown): AvatarConfig {
  const o = (a && typeof a === "object" ? a : {}) as Record<string, unknown>;
  const skin = typeof o.skin === "number" && o.skin >= 0 && o.skin < SKINS.length ? o.skin : DEFAULT_AVATAR.skin;
  const hair = HAIRS.some((h) => h.id === o.hair) ? (o.hair as string) : DEFAULT_AVATAR.hair;
  const outfit = typeof o.outfit === "number" && o.outfit >= 0 && o.outfit < OUTFITS.length ? o.outfit : DEFAULT_AVATAR.outfit;
  const frame = FRAMES.some((f) => f.id === o.frame) ? (o.frame as string) : DEFAULT_AVATAR.frame;
  return { skin, hair, outfit, frame };
}
