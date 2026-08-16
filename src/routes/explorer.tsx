import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

import { MemeCard, PageHeader } from "@/components/tk/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { memesQuery } from "@/lib/memes.queries";
import { MEDIA_TYPES, SDG_NAMES, score } from "@/lib/tk";

const title = "Meme Explorer — browse the TUNGkid corpus";
const description =
  "Search and filter analyzed memes by topic, media type, emotion, SDG alignment and problem severity.";

export const Route = createFileRoute("/explorer")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(memesQuery),
  component: Explorer,
});

const ALL = "all";

function Explorer() {
  const { data: memes } = useSuspenseQuery(memesQuery);

  const [term, setTerm] = useState("");
  const [topic, setTopic] = useState(ALL);
  const [media, setMedia] = useState(ALL);
  const [sdg, setSdg] = useState(ALL);
  const [minSeverity, setMinSeverity] = useState(0);
  const [sort, setSort] = useState("recent");

  const topics = useMemo(
    () => [...new Set(memes.map((meme) => meme.topic).filter(Boolean) as string[])].sort(),
    [memes],
  );
  const sdgNumbers = useMemo(
    () =>
      [
        ...new Set((memes.flatMap((meme) => meme.meme_sdgs ?? []) ?? []).map((s) => s.sdg_number)),
      ].sort((a, b) => a - b),
    [memes],
  );

  const results = useMemo(() => {
    const needle = term.trim().toLowerCase();
    const filtered = memes.filter((meme) => {
      if (topic !== ALL && meme.topic !== topic) return false;
      if (media !== ALL && meme.media_type !== media) return false;
      if ((meme.severity ?? 0) < minSeverity / 100) return false;
      if (sdg !== ALL && !(meme.meme_sdgs ?? []).some((s) => String(s.sdg_number) === sdg))
        return false;
      if (!needle) return true;
      const haystack = [
        meme.title,
        meme.problem,
        meme.context,
        meme.ai_summary,
        meme.topic,
        meme.text_content,
        ...(meme.emotions ?? []).map((e) => e.label),
        ...(meme.objectives ?? []).map((o) => o.label),
        ...(meme.social_groups?.target_groups ?? []),
        ...(meme.meme_sdgs ?? []).map((s) => s.sdg_name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return needle.split(/\s+/).every((token) => haystack.includes(token));
    });

    return filtered.sort((a, b) => {
      if (sort === "severity") return (b.severity ?? 0) - (a.severity ?? 0);
      if (sort === "confidence") return (b.analysis_confidence ?? 0) - (a.analysis_confidence ?? 0);
      if (sort === "emotion") {
        const peak = (row: typeof a) => Math.max(0, ...(row.emotions ?? []).map(score));
        return peak(b) - peak(a);
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [memes, term, topic, media, sdg, minSeverity, sort]);

  function reset() {
    setTerm("");
    setTopic(ALL);
    setMedia(ALL);
    setSdg(ALL);
    setMinSeverity(0);
    setSort("recent");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Corpus"
        title="Meme Explorer"
        description={description}
        actions={
          <Badge variant="secondary" className="h-9 gap-2 px-3 text-sm">
            <SlidersHorizontal className="size-3.5" />
            {results.length} of {memes.length} records
          </Badge>
        }
      />

      <Card className="mt-6">
        <CardContent className="grid gap-4 p-5 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label htmlFor="meme-search">Keyword / concept search</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="meme-search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="burnout, air pollution, students…"
                className="pl-9"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <Label>Topic</Label>
            <Select value={topic} onValueChange={setTopic}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All topics</SelectItem>
                {topics.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Label>Media type</Label>
            <Select value={media} onValueChange={setMedia}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All formats</SelectItem>
                {MEDIA_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Label>SDG</Label>
            <Select value={sdg} onValueChange={setSdg}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All goals</SelectItem>
                {sdgNumbers.map((number) => (
                  <SelectItem key={number} value={String(number)}>
                    SDG {number} · {SDG_NAMES[number]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Label>Sort by</Label>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most recent</SelectItem>
                <SelectItem value="severity">Highest severity</SelectItem>
                <SelectItem value="confidence">Highest confidence</SelectItem>
                <SelectItem value="emotion">Strongest emotion</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-10">
            <Label>Minimum severity · {minSeverity}%</Label>
            <Slider
              className="mt-4"
              value={[minSeverity]}
              onValueChange={([value]) => setMinSeverity(value ?? 0)}
              max={100}
              step={5}
            />
          </div>

          <div className="flex items-end lg:col-span-2">
            <Button variant="outline" className="w-full" onClick={reset}>
              Reset filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {results.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="p-12 text-center">
            <p className="font-display text-lg font-semibold">No memes match these filters</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Widen the severity range or clear the keyword search.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((meme) => (
            <MemeCard key={meme.id} meme={meme} />
          ))}
        </div>
      )}
    </div>
  );
}
