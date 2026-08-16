import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, CalendarClock, Quote, Users } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { InferenceNote, SeverityBadge, mediaIcon } from "@/components/tk/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { memeQuery } from "@/lib/memes.queries";
import { formatDate, pct, score } from "@/lib/tk";

export const Route = createFileRoute("/memes/$memeId")({
  loader: async ({ context, params }) => {
    const meme = await context.queryClient.ensureQueryData(memeQuery(params.memeId));
    if (!meme) throw notFound();
    return { title: meme.title, summary: meme.ai_summary };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Meme not found — TUNGkid" }, { name: "robots", content: "noindex" }],
      };
    }
    const pageTitle = `${loaderData.title} — TUNGkid analysis`;
    const pageDescription =
      loaderData.summary ?? "Structured cultural analysis of a meme, with confidence scores.";
    return {
      meta: [
        { title: pageTitle },
        { name: "description", content: pageDescription },
        { property: "og:title", content: pageTitle },
        { property: "og:description", content: pageDescription },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: MemeDetail,
});

function Field({
  label,
  value,
  confidence,
}: {
  label: string;
  value: string;
  confidence?: number | null;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {confidence !== undefined ? (
          <Badge variant="secondary" className="font-mono text-[10px]">
            {pct(confidence)}
          </Badge>
        ) : null}
      </div>
      <p className="mt-2 text-sm">{value}</p>
    </div>
  );
}

function MemeDetail() {
  const { memeId } = Route.useParams();
  const { data: meme } = useSuspenseQuery(memeQuery(memeId));

  if (!meme) return null;
  const Icon = mediaIcon(meme.media_type);
  const emotions = [...(meme.emotions ?? [])].sort((a, b) => score(b) - score(a));
  const radarData = emotions.slice(0, 6).map((emotion) => ({
    axis: emotion.label,
    value: Math.round(score(emotion) * 100),
  }));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" className="mb-4 -ml-2">
        <Link to="/explorer">
          <ArrowLeft className="size-4" /> Back to explorer
        </Link>
      </Button>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="gap-1 font-mono text-[10px] uppercase">
          <Icon className="size-3" /> {meme.media_type}
        </Badge>
        {meme.topic ? (
          <Badge variant="outline" className="border-primary/30 text-primary">
            {meme.topic} · {pct(meme.topic_confidence)}
          </Badge>
        ) : null}
        <SeverityBadge severity={meme.severity} />
        <Badge variant="secondary" className="font-mono text-[10px]">
          {meme.ai_model} · {meme.analysis_version}
        </Badge>
      </div>

      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{meme.title}</h1>
      {meme.ai_summary ? (
        <p className="mt-3 max-w-3xl text-base text-muted-foreground">{meme.ai_summary}</p>
      ) : null}

      <InferenceNote className="mt-5" />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {meme.media_url ? (
            <Card className="overflow-hidden">
              <img src={meme.media_url} alt={meme.title} className="max-h-[420px] w-full object-contain" />
            </Card>
          ) : null}

          {meme.text_content ? (
            <Card>
              <CardContent className="flex gap-3 p-5">
                <Quote className="size-4 shrink-0 text-primary" />
                <p className="text-sm italic">{meme.text_content}</p>
              </CardContent>
            </Card>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Problem"
              value={meme.problem ?? "Not determined"}
              confidence={meme.problem_confidence}
            />
            <Field
              label="Emotion toward problem"
              value={meme.emotion_toward_problem ?? "Not determined"}
              confidence={meme.emotion_toward_problem_confidence}
            />
            <Field
              label="Context"
              value={meme.context ?? "Not determined"}
              confidence={meme.context_confidence}
            />
            <Field
              label="Severity reasoning"
              value={meme.severity_explanation ?? "Not provided"}
              confidence={meme.severity}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Research-style interpretation</CardTitle>
              <CardDescription>Generated narrative reading of the structured fields</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                This item circulates as a <strong className="text-foreground">{meme.media_type}</strong>{" "}
                meme within the <strong className="text-foreground">{meme.topic ?? "unclassified"}</strong>{" "}
                domain. Its comedic surface encodes a specific grievance:{" "}
                <strong className="text-foreground">{meme.problem ?? "an unclear problem"}</strong>. The
                analyzer rates the underlying issue at{" "}
                <strong className="text-foreground">{pct(meme.severity)}</strong> severity —{" "}
                {meme.severity_explanation ?? "no reasoning was recorded"}
              </p>
              <p>
                Affectively, the dominant registers are{" "}
                {emotions.slice(0, 3).map((emotion, index) => (
                  <span key={emotion.label}>
                    {index > 0 ? ", " : ""}
                    <strong className="text-foreground">{emotion.label.toLowerCase()}</strong> (
                    {pct(score(emotion))})
                  </span>
                ))}
                , with an overall stance of{" "}
                <strong className="text-foreground">
                  {meme.emotion_toward_problem ?? "unclear"}
                </strong>{" "}
                toward the problem. Humour here functions as a coping and signalling device rather
                than a dismissal of the issue.
              </p>
              <p>
                In circulation terms the meme is currently{" "}
                <strong className="text-foreground">
                  {(meme.life_cycle_status ?? "unclassified").toLowerCase()}
                </strong>
                , with an {meme.life_cycle?.estimated ? "estimated" : "attributed"} origin around{" "}
                {formatDate(meme.origin_date)}. Interpretation confidence overall:{" "}
                <strong className="text-foreground">{pct(meme.analysis_confidence)}</strong>. Treat
                these readings as hypotheses for further qualitative work.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Emotion profile</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="70%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} stroke="var(--border)" />
                  <Radar
                    dataKey="value"
                    stroke="var(--chart-1)"
                    fill="var(--chart-1)"
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">SDG alignment</CardTitle>
              <CardDescription>Relevance weights, not impact claims</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {(meme.meme_sdgs ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No SDG mapping recorded.</p>
              ) : (
                [...(meme.meme_sdgs ?? [])]
                  .sort((a, b) => b.relevance - a.relevance)
                  .map((sdg) => (
                    <div key={sdg.sdg_number}>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium">
                          SDG {sdg.sdg_number} · {sdg.sdg_name}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {pct(sdg.relevance)}
                        </span>
                      </div>
                      <Progress value={sdg.relevance * 100} className="mt-1.5 h-1.5" />
                      {sdg.explanation ? (
                        <p className="mt-1.5 text-xs text-muted-foreground">{sdg.explanation}</p>
                      ) : null}
                    </div>
                  ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Objectives</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {(meme.objectives ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">Not determined.</p>
              ) : (
                (meme.objectives ?? []).map((objective) => (
                  <Badge key={objective.label} variant="secondary">
                    {objective.label} · {pct(score(objective))}
                  </Badge>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="size-4 text-primary" /> Social groups
              </CardTitle>
              <CardDescription>
                Confidence {pct(meme.social_groups?.confidence ?? null)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Creators</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(meme.social_groups?.creator_groups ?? ["Unknown"]).map((group) => (
                    <Badge key={group} variant="outline">
                      {group}
                    </Badge>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Audience</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(meme.social_groups?.target_groups ?? ["Unknown"]).map((group) => (
                    <Badge key={group} variant="outline">
                      {group}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarClock className="size-4 text-primary" /> Life cycle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                Stage: <strong>{meme.life_cycle_status ?? "Unknown"}</strong>
              </p>
              <p className="text-muted-foreground">
                Origin: {formatDate(meme.origin_date)}
                {meme.life_cycle?.estimated ? " (estimated)" : ""}
              </p>
              <p className="text-muted-foreground">
                Stage confidence: {pct(meme.life_cycle?.confidence ?? null)}
              </p>
              {meme.source ? (
                <p className="text-muted-foreground">Source: {meme.source}</p>
              ) : null}
              <p className="text-muted-foreground">Added: {formatDate(meme.created_at)}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
