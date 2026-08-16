import { z } from "zod";

import { SDG_NAMES, TOPICS, LIFE_CYCLE_STAGES } from "./tk";

export const AnalyzeInputSchema = z.object({
  title: z.string().min(2).max(200),
  mediaType: z.enum(["image", "video", "text", "mixed"]),
  textContent: z.string().max(4000).optional().nullable(),
  source: z.string().max(500).optional().nullable(),
  mediaDataUrl: z.string().max(12_000_000).optional().nullable(),
});

export type AnalyzeInput = z.infer<typeof AnalyzeInputSchema>;

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.6-flash";

const ANALYSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "moderation",
    "advertisement",
    "topic",
    "problem",
    "severity",
    "context",
    "summary",
    "emotions",
    "emotion_toward_problem",
    "objectives",
    "social_groups",
    "life_cycle",
    "sdgs",
    "overall_confidence",
  ],
  properties: {
    moderation: {
      type: "object",
      additionalProperties: false,
      required: ["status", "reason", "confidence", "categories"],
      properties: {
        status: { type: "string", enum: ["approved", "needs_review", "rejected"] },
        reason: { type: "string" },
        confidence: { type: "number" },
        categories: { type: "array", items: { type: "string" } },
      },
    },
    advertisement: {
      type: "object",
      additionalProperties: false,
      required: ["is_advertisement", "confidence", "signals"],
      properties: {
        is_advertisement: { type: "boolean" },
        confidence: { type: "number" },
        signals: { type: "array", items: { type: "string" } },
      },
    },
    topic: {
      type: "object",
      additionalProperties: false,
      required: ["label", "confidence"],
      properties: {
        label: { type: "string", enum: [...TOPICS] },
        confidence: { type: "number" },
      },
    },
    problem: {
      type: "object",
      additionalProperties: false,
      required: ["label", "confidence"],
      properties: { label: { type: "string" }, confidence: { type: "number" } },
    },
    severity: {
      type: "object",
      additionalProperties: false,
      required: ["score", "explanation"],
      properties: { score: { type: "number" }, explanation: { type: "string" } },
    },
    context: {
      type: "object",
      additionalProperties: false,
      required: ["description", "confidence"],
      properties: { description: { type: "string" }, confidence: { type: "number" } },
    },
    summary: { type: "string" },
    emotions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "score"],
        properties: { label: { type: "string" }, score: { type: "number" } },
      },
    },
    emotion_toward_problem: {
      type: "object",
      additionalProperties: false,
      required: ["label", "confidence"],
      properties: { label: { type: "string" }, confidence: { type: "number" } },
    },
    objectives: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "confidence"],
        properties: { label: { type: "string" }, confidence: { type: "number" } },
      },
    },
    social_groups: {
      type: "object",
      additionalProperties: false,
      required: ["creator_groups", "target_groups", "confidence"],
      properties: {
        creator_groups: { type: "array", items: { type: "string" } },
        target_groups: { type: "array", items: { type: "string" } },
        confidence: { type: "number" },
      },
    },
    life_cycle: {
      type: "object",
      additionalProperties: false,
      required: ["status", "origin_date", "estimated", "confidence"],
      properties: {
        status: { type: "string", enum: [...LIFE_CYCLE_STAGES] },
        origin_date: { type: "string" },
        estimated: { type: "boolean" },
        confidence: { type: "number" },
      },
    },
    sdgs: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["number", "relevance", "explanation"],
        properties: {
          number: { type: "integer" },
          relevance: { type: "number" },
          explanation: { type: "string" },
        },
      },
    },
    overall_confidence: { type: "number" },
  },
} as const;

const SYSTEM_PROMPT = `You are TUNGkid's meme analysis engine. You convert internet memes into structured cultural and social research data.

Work in three mandatory layers, in order:
1. CONTENT MODERATION — flag sexual content involving minors, graphic violence, hate speech, harassment of individuals, self-harm promotion or illegal activity. Use "rejected" for clear violations, "needs_review" for borderline material, "approved" otherwise.
2. ADVERTISEMENT DETECTION — decide whether the item is primarily commercial promotion (brand slogans, product shots, prices, discount codes, calls to buy) rather than an organic meme.
3. STRUCTURED ANALYSIS — only meaningful if the item is a meme. Analyse Topic, Emotion, Problem, Severity (0-1), Context, SDG alignment, Objective, Social Group and Life Cycle.

Rules:
- Every field is an INFERENCE. Give honest confidence values in 0-1; use low values when evidence is thin.
- Severity reflects how serious the underlying real-world problem is (scale of people affected, permanence of harm), NOT how funny the meme is.
- Map to relevant UN SDGs only. Valid numbers and names: ${Object.entries(SDG_NAMES)
  .map(([n, name]) => `${n}=${name}`)
  .join(", ")}. Return at most 3, each with a relevance in 0-1.
- origin_date must be an ISO date (YYYY-MM-DD); estimate it and set estimated=true when unsure.
- Never invent sources or claim certainty. Be concise and analytical, not jokey.
- Respond with JSON only, matching the provided schema.`;

type AnalysisResult = {
  moderation: {
    status: "approved" | "needs_review" | "rejected";
    reason: string;
    confidence: number;
    categories: string[];
  };
  advertisement: { is_advertisement: boolean; confidence: number; signals: string[] };
  topic: { label: string; confidence: number };
  problem: { label: string; confidence: number };
  severity: { score: number; explanation: string };
  context: { description: string; confidence: number };
  summary: string;
  emotions: { label: string; score: number }[];
  emotion_toward_problem: { label: string; confidence: number };
  objectives: { label: string; confidence: number }[];
  social_groups: { creator_groups: string[]; target_groups: string[]; confidence: number };
  life_cycle: {
    status: string;
    origin_date: string;
    estimated: boolean;
    confidence: number;
  };
  sdgs: { number: number; relevance: number; explanation: string }[];
  overall_confidence: number;
};

export class AnalysisError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

function clamp01(value: unknown) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.min(1, Math.max(0, num));
}

function isoDate(value: unknown) {
  if (typeof value !== "string") return null;
  const match = /^\d{4}-\d{2}-\d{2}$/.exec(value.trim());
  return match ? value.trim() : null;
}

async function callGateway(input: AnalyzeInput, apiKey: string): Promise<AnalysisResult> {
  const userBlocks: Record<string, unknown>[] = [
    {
      type: "text",
      text: [
        `Title: ${input.title}`,
        `Declared media type: ${input.mediaType}`,
        input.source ? `Source: ${input.source}` : null,
        input.textContent ? `Meme text / caption:\n${input.textContent}` : null,
        input.mediaDataUrl
          ? "An image of the meme is attached; read any text inside it."
          : "No media file attached; analyse the text above.",
      ]
        .filter(Boolean)
        .join("\n"),
    },
  ];

  if (input.mediaDataUrl?.startsWith("data:image/")) {
    userBlocks.push({ type: "image_url", image_url: { url: input.mediaDataUrl } });
  }

  const response = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": apiKey,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userBlocks },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "meme_analysis", strict: true, schema: ANALYSIS_SCHEMA },
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    if (response.status === 429) {
      throw new AnalysisError("AI rate limit reached. Please try again in a moment.", 429);
    }
    if (response.status === 402) {
      throw new AnalysisError(
        "AI credits are exhausted for this workspace. Add credits to continue analysing memes.",
        402,
      );
    }
    throw new AnalysisError(`AI analysis failed (${response.status}): ${body.slice(0, 400)}`);
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new AnalysisError("The AI returned an empty analysis.");

  try {
    return JSON.parse(content) as AnalysisResult;
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(content.slice(start, end + 1)) as AnalysisResult;
    }
    throw new AnalysisError("The AI response could not be parsed as structured data.");
  }
}

export async function analyzeAndStore(input: AnalyzeInput) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new AnalysisError("AI is not configured for this project.");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const startedAt = Date.now();

  let result: AnalysisResult;
  try {
    result = await callGateway(input, apiKey);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown analysis error";
    await supabaseAdmin.from("analysis_runs").insert({
      status: "failed",
      provider: "lovable-ai",
      model: MODEL,
      media_type: input.mediaType,
      error: message,
      duration_ms: Date.now() - startedAt,
    });
    throw error;
  }

  const isAd = Boolean(result.advertisement?.is_advertisement);
  const moderationStatus = isAd
    ? "rejected"
    : (result.moderation?.status ?? "needs_review");
  const categories = [
    ...(result.moderation?.categories ?? []),
    ...(isAd ? ["advertisement"] : []),
  ];
  const moderationReason = isAd
    ? `Detected as advertisement / commercial promotion. ${result.advertisement?.signals?.join("; ") ?? ""}`.trim()
    : (result.moderation?.reason ?? null);

  const blocked = moderationStatus === "rejected";

  const memeRow = {
    title: input.title.slice(0, 200),
    media_type: input.mediaType,
    media_url: input.mediaDataUrl ?? null,
    thumbnail_url: input.mediaDataUrl ?? null,
    text_content: input.textContent ?? null,
    source: input.source ?? null,
    topic: result.topic?.label ?? null,
    topic_confidence: clamp01(result.topic?.confidence),
    problem: result.problem?.label ?? null,
    problem_confidence: clamp01(result.problem?.confidence),
    severity: clamp01(result.severity?.score),
    severity_explanation: result.severity?.explanation ?? null,
    context: result.context?.description ?? null,
    context_confidence: clamp01(result.context?.confidence),
    ai_summary: result.summary ?? null,
    emotions: (result.emotions ?? []).slice(0, 6).map((emotion) => ({
      label: emotion.label,
      score: clamp01(emotion.score) ?? 0,
    })),
    emotion_toward_problem: result.emotion_toward_problem?.label ?? null,
    emotion_toward_problem_confidence: clamp01(result.emotion_toward_problem?.confidence),
    objectives: (result.objectives ?? []).slice(0, 5).map((objective) => ({
      label: objective.label,
      confidence: clamp01(objective.confidence) ?? 0,
    })),
    social_groups: {
      creator_groups: result.social_groups?.creator_groups ?? [],
      target_groups: result.social_groups?.target_groups ?? [],
      confidence: clamp01(result.social_groups?.confidence) ?? 0,
    },
    life_cycle: {
      status: result.life_cycle?.status ?? "Emerging",
      origin_date: isoDate(result.life_cycle?.origin_date),
      estimated: result.life_cycle?.estimated ?? true,
      confidence: clamp01(result.life_cycle?.confidence) ?? 0,
      source: "AI inference from provided evidence",
    },
    life_cycle_status: result.life_cycle?.status ?? "Emerging",
    origin_date: isoDate(result.life_cycle?.origin_date),
    moderation_status: moderationStatus,
    moderation_reason: moderationReason,
    moderation_confidence:
      clamp01(isAd ? result.advertisement?.confidence : result.moderation?.confidence) ?? null,
    detected_categories: categories,
    analysis_status: blocked ? "failed" : "completed",
    analysis_confidence: clamp01(result.overall_confidence),
    ai_model: MODEL,
    analysis_version: "v1",
  };

  const { data: inserted, error: insertError } = await supabaseAdmin
    .from("memes")
    .insert(memeRow)
    .select("id")
    .single();

  if (insertError) {
    throw new AnalysisError(
      insertError.message.includes("duplicate")
        ? "A meme with this exact title already exists. Try a slightly different title."
        : `Could not save the analysis: ${insertError.message}`,
    );
  }

  const memeId = inserted?.id as string;

  const sdgRows = (result.sdgs ?? [])
    .filter((sdg) => SDG_NAMES[sdg.number])
    .slice(0, 3)
    .map((sdg) => ({
      meme_id: memeId,
      sdg_number: sdg.number,
      sdg_name: SDG_NAMES[sdg.number]!,
      relevance: clamp01(sdg.relevance) ?? 0,
      explanation: sdg.explanation ?? null,
    }));

  if (sdgRows.length > 0) {
    await supabaseAdmin.from("meme_sdgs").insert(sdgRows);
  }

  await supabaseAdmin.from("analysis_runs").insert({
    meme_id: memeId,
    status: "completed",
    provider: "lovable-ai",
    model: MODEL,
    media_type: input.mediaType,
    moderation_status: moderationStatus,
    moderation_reason: moderationReason,
    moderation_confidence: memeRow.moderation_confidence,
    detected_categories: categories,
    raw_result: JSON.parse(JSON.stringify(result)),
    duration_ms: Date.now() - startedAt,
  });

  return {
    memeId,
    blocked,
    moderationStatus,
    moderationReason,
    isAdvertisement: isAd,
    analysis: result,
  };
}
