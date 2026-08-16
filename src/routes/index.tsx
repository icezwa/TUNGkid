import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Activity, AlertTriangle, Database, Sparkles, Target } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { InferenceNote, MemeCard, PageHeader, StatCard } from "@/components/tk/bits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { memesQuery } from "@/lib/memes.queries";
import { pct, score, severityBand } from "@/lib/tk";

const title = "TUNGkid — AI Meme Analytics Dashboard";
const description =
  "TUNGkid turns memes into structured cultural data: topics, emotions, problems, severity, SDG alignment and life cycle, with confidence scores on every inference.";

export const Route = createFileRoute("/")({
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
  component: Dashboard,
});

function Dashboard() {
  const { data: memes } = useSuspenseQuery(memesQuery);

  const count = memes.length;
  const avgSeverity = count
    ? memes.reduce((sum, meme) => sum + (meme.severity ?? 0), 0) / count
    : 0;
  const avgConfidence = count
    ? memes.reduce((sum, meme) => sum + (meme.analysis_confidence ?? 0), 0) / count
    : 0;
  const criticalCount = memes.filter((meme) => (meme.severity ?? 0) >= 0.75).length;

  const topicCounts = new Map<string, number>();
  const emotionTotals = new Map<string, { total: number; hits: number }>();
  const severityBuckets = [
    { name: "Low", range: "0–25%", value: 0 },
    { name: "Moderate", range: "25–50%", value: 0 },
    { name: "High", range: "50–75%", value: 0 },
    { name: "Critical", range: "75–100%", value: 0 },
  ];

  for (const meme of memes) {
    if (meme.topic) topicCounts.set(meme.topic, (topicCounts.get(meme.topic) ?? 0) + 1);
    for (const emotion of meme.emotions ?? []) {
      const current = emotionTotals.get(emotion.label) ?? { total: 0, hits: 0 };
      emotionTotals.set(emotion.label, {
        total: current.total + score(emotion),
        hits: current.hits + 1,
      });
    }
    const band = severityBand(meme.severity).label;
    const bucket = severityBuckets.find((item) => item.name === band);
    if (bucket) bucket.value += 1;
  }

  const topicData = [...topicCounts.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const emotionData = [...emotionTotals.entries()]
    .map(([name, stat]) => ({
      name,
      intensity: Math.round((stat.total / stat.hits) * 100),
      mentions: stat.hits,
    }))
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 8);

  const severityColors = ["var(--chart-2)", "var(--chart-1)", "var(--chart-3)", "var(--chart-4)"];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Phase 1 · Live dataset"
        title="Meme intelligence dashboard"
        description={description}
        actions={
          <>
            <Button asChild>
              <Link to="/upload">Analyze a meme</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/explorer">Browse the corpus</Link>
            </Button>
          </>
        }
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Memes analyzed"
          value={String(count)}
          hint="Approved records in the corpus"
          icon={<Database className="size-5" />}
        />
        <StatCard
          label="Avg. problem severity"
          value={pct(avgSeverity)}
          hint="Weighted across all records"
          icon={<Activity className="size-5" />}
        />
        <StatCard
          label="Critical-severity memes"
          value={String(criticalCount)}
          hint="Severity at or above 75%"
          icon={<AlertTriangle className="size-5" />}
        />
        <StatCard
          label="Avg. model confidence"
          value={pct(avgConfidence)}
          hint="Self-reported by the analyzer"
          icon={<Sparkles className="size-5" />}
        />
      </div>

      <InferenceNote className="mt-4" />

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Topic distribution</CardTitle>
            <CardDescription>What the corpus is actually about</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicData} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis type="number" allowDecimals={false} stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="value" name="Memes" fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Severity mix</CardTitle>
            <CardDescription>How serious the underlying problems are</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityBuckets}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {severityBuckets.map((bucket, index) => (
                    <Cell key={bucket.name} fill={severityColors[index]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--popover-foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Emotion intensity</CardTitle>
          <CardDescription>
            Average detected intensity per emotion, across every analyzed meme
          </CardDescription>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={emotionData} margin={{ left: 0, right: 16 }}>
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis unit="%" stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  color: "var(--popover-foreground)",
                }}
              />
              <Bar dataKey="intensity" name="Avg intensity" fill="var(--chart-6)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Target className="size-5 text-primary" />
              Latest analyses
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The most recently processed records in the corpus
            </p>
          </div>
          <Button asChild variant="ghost">
            <Link to="/explorer">View all</Link>
          </Button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {memes.slice(0, 6).map((meme) => (
            <MemeCard key={meme.id} meme={meme} />
          ))}
        </div>
      </section>
    </div>
  );
}
