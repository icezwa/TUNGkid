import { Link } from "@tanstack/react-router";
import { FileText, Film, ImageIcon, Layers, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { pct, score, severityBand, severityToneClass, type MemeRow, type MediaType } from "@/lib/tk";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function InferenceNote({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/8 p-3 text-xs text-muted-foreground",
        className,
      )}
    >
      <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
      <p>
        <span className="font-semibold text-foreground">AI inference.</span> Every label below is
        produced by a model and carries a confidence score. Treat it as an interpretation, not a
        verified fact.
      </p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold leading-none">{value}</p>
          {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        {icon ? (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
            {icon}
          </span>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function mediaIcon(type: MediaType) {
  switch (type) {
    case "video":
      return Film;
    case "text":
      return FileText;
    case "mixed":
      return Layers;
    default:
      return ImageIcon;
  }
}

export function SeverityBadge({ severity }: { severity: number | null }) {
  const band = severityBand(severity);
  return (
    <Badge variant="outline" className={cn("gap-1", severityToneClass(band.tone))}>
      {band.label} · {pct(severity)}
    </Badge>
  );
}

export function MemeCard({ meme }: { meme: MemeRow }) {
  const Icon = mediaIcon(meme.media_type);
  const topEmotions = [...(meme.emotions ?? [])].sort((a, b) => score(b) - score(a)).slice(0, 3);

  return (
    <Link
      to="/memes/$memeId"
      params={{ memeId: meme.id }}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-lg">
        <CardContent className="flex h-full flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="gap-1 font-mono text-[10px] uppercase">
              <Icon className="size-3" />
              {meme.media_type}
            </Badge>
            <SeverityBadge severity={meme.severity} />
          </div>

          <h3 className="text-base font-semibold leading-snug group-hover:text-primary">
            {meme.title}
          </h3>

          <p className="line-clamp-2 text-sm text-muted-foreground">
            {meme.ai_summary ?? meme.problem ?? "No summary available."}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {meme.topic ? (
              <Badge variant="outline" className="border-primary/30 text-primary">
                {meme.topic}
              </Badge>
            ) : null}
            {topEmotions.map((emotion) => (
              <Badge key={emotion.label} variant="secondary" className="font-normal">
                {emotion.label} {pct(score(emotion))}
              </Badge>
            ))}
          </div>

          <div className="mt-auto space-y-2 pt-2">
            <div className="flex flex-wrap gap-1.5">
              {(meme.meme_sdgs ?? []).slice(0, 3).map((sdg) => (
                <span
                  key={sdg.sdg_number}
                  className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-foreground"
                  title={sdg.sdg_name}
                >
                  SDG {sdg.sdg_number}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Progress value={(meme.analysis_confidence ?? 0) * 100} className="h-1.5" />
              <span className="font-mono text-[10px] text-muted-foreground">
                {pct(meme.analysis_confidence)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
