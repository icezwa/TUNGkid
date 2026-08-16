import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { InferenceNote, PageHeader } from "@/components/tk/bits";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { memesQuery } from "@/lib/memes.queries";
import { LIFE_CYCLE_STAGES, SDG_NAMES, pct, score } from "@/lib/tk";

const title = "Analytics — aggregate meme patterns and SDG heatmaps";
const description =
  "Cross-cut the TUNGkid corpus: topic-by-SDG heatmaps, emotion radar profiles, severity versus confidence, and life-cycle distribution.";

export const Route = createFileRoute("/analytics")({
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
  component: Analytics,
});

const EMOTION_AXES = ["Humor", "Frustration", "Sarcasm", "Anxiety", "Sadness", "Anger", "Hope", "Irony"];

function Analytics() {
  const { data: memes } = useSuspenseQuery(memesQuery);

  const topics = useMemo(
    () => [...new Set(memes.map((meme) => meme.topic).filter(Boolean) as string[])].sort(),
    [memes],
  );
  const [radarTopic, setRadarTopic] = useState("all");

  const sdgNumbers = useMemo(
    () =>
      [...new Set(memes.flatMap((meme) => (meme.meme_sdgs ?? []).map((s) => s.sdg_number)))].sort(
        (a, b) => a - b,
      ),
    [memes],
  );

  const heatmap = useMemo(() => {
    const grid = new Map<string, Map<number, number>>();
    for (const meme of memes) {
      if (!meme.topic) continue;
      const row = grid.get(meme.topic) ?? new Map<number, number>();
      for (const sdg of meme.meme_sdgs ?? []) {
        row.set(sdg.sdg_number, Math.max(row.get(sdg.sdg_number) ?? 0, sdg.relevance));
      }
      grid.set(meme.topic, row);
    }
    return grid;
  }, [memes]);

  const radarData = useMemo(() => {
    const pool =
      radarTopic === "all" ? memes : memes.filter((meme) => meme.topic === radarTopic);
    return EMOTION_AXES.map((axis) => {
      const hits = pool.flatMap((meme) =>
        (meme.emotions ?? []).filter((emotion) => emotion.label === axis).map(score),
      );
      const value = hits.length ? hits.reduce((a, b) => a + b, 0) / hits.length : 0;
      return { axis, value: Math.round(value * 100) };
    });
  }, [memes, radarTopic]);

  const scatterData = memes.map((meme) => ({
    x: Math.round((meme.severity ?? 0) * 100),
    y: Math.round((meme.analysis_confidence ?? 0) * 100),
    z: (meme.meme_sdgs ?? []).length + 1,
    name: meme.title,
  }));

  const lifeCycleData = LIFE_CYCLE_STAGES.map((stage) => ({
    name: stage,
    value: memes.filter((meme) => meme.life_cycle_status === stage).length,
  })).filter((item) => item.value > 0);

  const sdgTotals = useMemo(() => {
    const totals = new Map<number, { count: number; relevance: number }>();
    for (const meme of memes) {
      for (const sdg of meme.meme_sdgs ?? []) {
        const current = totals.get(sdg.sdg_number) ?? { count: 0, relevance: 0 };
        totals.set(sdg.sdg_number, {
          count: current.count + 1,
          relevance: current.relevance + sdg.relevance,
        });
      }
    }
    return [...totals.entries()]
      .map(([number, stat]) => ({
        name: `SDG ${number}`,
        full: SDG_NAMES[number] ?? "",
        memes: stat.count,
        avg: Math.round((stat.relevance / stat.count) * 100),
      }))
      .sort((a, b) => b.memes - a.memes);
  }, [memes]);

  const tooltipStyle = {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    color: "var(--popover-foreground)",
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Aggregate view" title="Analytics" description={description} />
      <InferenceNote className="mt-6" />

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Topic × SDG heatmap</CardTitle>
          <CardDescription>
            Peak SDG relevance per topic. Darker cells mean the topic maps more strongly onto that
            goal.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="w-40 text-left text-xs font-medium text-muted-foreground">Topic</th>
                {sdgNumbers.map((number) => (
                  <th
                    key={number}
                    className="text-center font-mono text-[10px] font-semibold text-muted-foreground"
                    title={SDG_NAMES[number]}
                  >
                    {number}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topics.map((topic) => (
                <tr key={topic}>
                  <td className="pr-2 text-sm font-medium">{topic}</td>
                  {sdgNumbers.map((number) => {
                    const relevance = heatmap.get(topic)?.get(number) ?? 0;
                    return (
                      <td key={number} className="p-0">
                        <div
                          className="grid h-9 place-items-center rounded-md border border-border/60 font-mono text-[10px]"
                          style={{
                            backgroundColor: relevance
                              ? `color-mix(in oklab, var(--chart-1) ${Math.round(relevance * 85)}%, var(--card))`
                              : "var(--card)",
                            color:
                              relevance > 0.55
                                ? "var(--primary-foreground)"
                                : "var(--muted-foreground)",
                          }}
                          title={`${topic} × SDG ${number} (${SDG_NAMES[number]}): ${pct(relevance)}`}
                        >
                          {relevance ? Math.round(relevance * 100) : ""}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Emotion radar</CardTitle>
              <CardDescription>Average intensity profile</CardDescription>
            </div>
            <Select value={radarTopic} onValueChange={setRadarTopic}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All topics</SelectItem>
                {topics.map((topic) => (
                  <SelectItem key={topic} value={topic}>
                    {topic}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} stroke="var(--border)" />
                <Radar
                  name="Intensity"
                  dataKey="value"
                  stroke="var(--chart-1)"
                  fill="var(--chart-1)"
                  fillOpacity={0.35}
                />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Severity vs. model confidence</CardTitle>
            <CardDescription>
              Each point is a meme; bubble size is the number of mapped SDGs
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="var(--border)" />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Severity"
                  unit="%"
                  domain={[0, 100]}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Confidence"
                  unit="%"
                  domain={[0, 100]}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                />
                <ZAxis type="number" dataKey="z" range={[60, 260]} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: "3 3" }} />
                <Scatter data={scatterData} fill="var(--chart-2)" fillOpacity={0.7} />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>SDG coverage</CardTitle>
            <CardDescription>Number of memes mapped to each goal</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sdgTotals}>
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="memes" name="Memes" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avg" name="Avg relevance %" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Life-cycle distribution</CardTitle>
            <CardDescription>Where memes sit in their circulation arc</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lifeCycleData} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Memes" fill="var(--chart-5)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {sdgTotals.slice(0, 6).map((sdg) => (
          <Badge key={sdg.name} variant="secondary" className="gap-1">
            {sdg.name} · {sdg.full} · {sdg.memes} memes
          </Badge>
        ))}
      </div>
    </div>
  );
}
