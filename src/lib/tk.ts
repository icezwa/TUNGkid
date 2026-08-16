export type MediaType = "image" | "video" | "text" | "mixed";

export type ScoredLabel = { label: string; score?: number; confidence?: number };

export type MemeRow = {
  id: string;
  title: string;
  media_type: MediaType;
  media_url: string | null;
  thumbnail_url: string | null;
  text_content: string | null;
  source: string | null;
  created_at: string;
  topic: string | null;
  topic_confidence: number | null;
  problem: string | null;
  problem_confidence: number | null;
  severity: number | null;
  severity_explanation: string | null;
  context: string | null;
  context_confidence: number | null;
  ai_summary: string | null;
  emotions: ScoredLabel[] | null;
  emotion_toward_problem: string | null;
  emotion_toward_problem_confidence: number | null;
  objectives: ScoredLabel[] | null;
  social_groups: {
    creator_groups?: string[];
    target_groups?: string[];
    confidence?: number;
  } | null;
  life_cycle: {
    status?: string;
    origin_date?: string;
    estimated?: boolean;
    confidence?: number;
    source?: string;
  } | null;
  life_cycle_status: string | null;
  origin_date: string | null;
  moderation_status: string;
  moderation_reason: string | null;
  detected_categories: string[] | null;
  analysis_status: string;
  analysis_confidence: number | null;
  ai_model: string;
  analysis_version: string;
  meme_sdgs?: MemeSdgRow[];
};

export type MemeSdgRow = {
  sdg_number: number;
  sdg_name: string;
  relevance: number;
  explanation: string | null;
};

export const TOPICS = [
  "Work",
  "Education",
  "Economy",
  "Politics",
  "Environment",
  "Technology",
  "Society",
  "Mental Well-being",
  "Relationships",
  "Daily Life",
  "Entertainment",
  "Other",
] as const;

export const MEDIA_TYPES: MediaType[] = ["image", "video", "text", "mixed"];

export const LIFE_CYCLE_STAGES = [
  "Emerging",
  "Growing",
  "Viral",
  "Peak",
  "Declining",
  "Dormant",
  "Resurfacing",
  "Evergreen",
] as const;

export const SDG_NAMES: Record<number, string> = {
  1: "No Poverty",
  2: "Zero Hunger",
  3: "Good Health and Well-being",
  4: "Quality Education",
  5: "Gender Equality",
  6: "Clean Water and Sanitation",
  7: "Affordable and Clean Energy",
  8: "Decent Work and Economic Growth",
  9: "Industry, Innovation and Infrastructure",
  10: "Reduced Inequalities",
  11: "Sustainable Cities and Communities",
  12: "Responsible Consumption and Production",
  13: "Climate Action",
  14: "Life Below Water",
  15: "Life on Land",
  16: "Peace, Justice and Strong Institutions",
  17: "Partnerships for the Goals",
};

export function severityBand(severity: number | null | undefined) {
  const value = severity ?? 0;
  if (value >= 0.75) return { label: "Critical", tone: "destructive" as const };
  if (value >= 0.5) return { label: "High", tone: "warning" as const };
  if (value >= 0.25) return { label: "Moderate", tone: "primary" as const };
  return { label: "Low", tone: "success" as const };
}

export function severityToneClass(tone: "destructive" | "warning" | "primary" | "success") {
  switch (tone) {
    case "destructive":
      return "bg-destructive/12 text-destructive border-destructive/25";
    case "warning":
      return "bg-warning/15 text-warning-foreground border-warning/35";
    case "success":
      return "bg-success/12 text-success border-success/25";
    default:
      return "bg-primary/12 text-primary border-primary/25";
  }
}

export function pct(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return `${Math.round(value * 100)}%`;
}

export function score(item: ScoredLabel) {
  return item.score ?? item.confidence ?? 0;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "Unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
