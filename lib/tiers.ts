const PERSONAL: Record<string, [string, number]> = {
  very_easy: ["Very easy", 1], easy: ["Easy", 2], moderate: ["Moderate", 3], difficult: ["Difficult", 4], advanced: ["Advanced", 5],
};
const JOB: Record<string, [string, number]> = {
  basic: ["Basic", 1], standard: ["Standard", 2], intermediate: ["Intermediate", 3], advanced: ["Advanced", 4], expert: ["Expert", 5],
};

export function tierInfo(type: string, difficulty: string | null) {
  const table = type === "personal" ? PERSONAL : JOB;
  const [label, pips] = (difficulty && table[difficulty]) || ["Quest", 1];
  return { label, pips };
}
