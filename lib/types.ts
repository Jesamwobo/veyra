import type { AvatarConfig } from "./avatar";

export type CatalogItem = { id: string; title: string; reward_amount: number; xp_amount?: number };

export type HistoryRow = {
  id: string; created_at: string; transaction_type: string;
  amount: number; description: string | null; counterparty: string | null;
};

export type FeedItem = {
  id: string; kind: string; message: string; amount: number | null; created_at: string;
  actor_username: string | null; actor_avatar: AvatarConfig | null;
  reactions: Record<string, number>; mine: string[];
};

export type Stats = {
  used_today: number; daily_cap: number; streak: number; best_streak: number;
  done_today: boolean; xp: number; missions_completed: number;
  transfers_sent: number; lifetime_earned: number;
};

export type Task = {
  id: string;
  mission_type: "personal" | "community_job";
  title: string;
  description: string | null;
  reward_amount: number;
  status: string;
  deadline: string;
  created_at: string;
  completed_at: string | null;
  submitted_at: string | null;
  submission_text: string | null;
  evidence_url: string | null;
  review_note: string | null;
  rejection_count: number;
  creator_username: string;
  assignee_username: string | null;
  verifier_username: string | null;
  is_creator: boolean;
  is_assignee: boolean;
  is_verifier: boolean;
  difficulty: string | null;
  xp_amount: number;
};

export type NotificationRow = {
  id: string; kind: string; title: string; body: string | null;
  link: string | null; read_at: string | null; created_at: string;
};

export type ArenaRow = {
  id: string; username: string; avatar: AvatarConfig | null; tagline: string | null;
  xp: number; missions_completed: number; best_streak: number; rank_index: number;
};

export type XpEvent = { id: string; amount: number; reason: string; created_at: string };
