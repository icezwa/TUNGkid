import { createFileRoute } from "@tanstack/react-router";
import { Brain, ShieldCheck, Workflow } from "lucide-react";

import { PageHeader } from "@/components/tk/bits";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SDG_NAMES } from "@/lib/tk";

const title = "About TUNGkid — methodology and SDG framework";
const description =
  "How TUNGkid analyzes memes: the nine analytical dimensions, the moderation and advertisement layers, confidence scoring, and the UN SDG mapping framework.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const DIMENSIONS = [
  {
    name: "Topic",
    detail:
      "The domain the meme operates in — work, education, economy, politics, environment and others. Used as the primary grouping axis.",
  },
  {
    name: "Emotion",
    detail:
      "A weighted set of affective labels (humour, frustration, sarcasm, anxiety, hope…) with per-emotion intensity, plus a single summary stance toward the problem.",
  },
  {
    name: "Problem",
    detail:
      "The underlying real-world issue the joke is built on, phrased as a researchable statement rather than a punchline.",
  },
  {
    name: "Severity",
    detail:
      "A 0–1 estimate of how serious that problem is — scale of people affected and permanence of harm. It never measures how funny the meme is.",
  },
  {
    name: "Context",
    detail:
      "The cultural and situational background required to understand the meme, including local references.",
  },
  {
    name: "SDG",
    detail:
      "Up to three UN Sustainable Development Goals with a relevance weight and a written justification each.",
  },
  {
    name: "Objective",
    detail:
      "What the meme is trying to do: satire, criticism, protest, awareness, community bonding, entertainment, storytelling or emotional expression.",
  },
  {
    name: "Social Group",
    detail:
      "Who plausibly created it and who it speaks to — students, office workers, gamers, parents, and other communities.",
  },
  {
    name: "Life Cycle",
    detail:
      "Stage of circulation (emerging, growing, viral, peak, declining, dormant, resurfacing, evergreen) with an estimated origin date.",
  },
];

function About() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Methodology"
        title="About TUNGkid"
        description="Serious data analysis powered by internet culture. TUNGkid treats memes as primary evidence of what people are actually worried about — then structures that evidence so it can be counted, compared and questioned."
      />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <ShieldCheck className="size-5 text-primary" />
            <CardTitle className="text-base">Layer 1 — Moderation</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Every submission is screened for sexual content involving minors, graphic violence, hate
            speech, targeted harassment, self-harm promotion and illegal activity. Clear violations
            are rejected; borderline items are held for review and never enter the public corpus.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Workflow className="size-5 text-primary" />
            <CardTitle className="text-base">Layer 2 — Advertisement detection</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Commercial promotion imitating meme formats is detected and excluded, so brand campaigns
            cannot inflate the cultural signal. Detected signals are stored with the record.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Brain className="size-5 text-primary" />
            <CardTitle className="text-base">Layer 3 — Structured analysis</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Only clean, organic memes reach analysis. The model returns a fixed JSON schema so every
            record is comparable, and each field carries its own confidence score.
          </CardContent>
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold">The nine dimensions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DIMENSIONS.map((dimension) => (
            <Card key={dimension.name}>
              <CardContent className="p-5">
                <Badge variant="outline" className="border-primary/30 text-primary">
                  {dimension.name}
                </Badge>
                <p className="mt-2 text-sm text-muted-foreground">{dimension.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">SDG framework</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          TUNGkid maps each meme onto the 17 UN Sustainable Development Goals. A mapping is a
          relevance weight, not a claim of impact: it says "this joke is evidence of pressure
          related to this goal", which lets an otherwise unstructured cultural corpus be compared
          against a recognised development framework.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(SDG_NAMES).map(([number, name]) => (
            <div
              key={number}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/12 font-mono text-xs font-bold text-primary">
                {number}
              </span>
              <span className="text-sm">{name}</span>
            </div>
          ))}
        </div>
      </section>

      <Card className="mt-10 border-primary/30 bg-primary/6">
        <CardHeader>
          <CardTitle className="text-base">Limitations we state up front</CardTitle>
          <CardDescription>Read this before citing anything from TUNGkid.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            · All analytical fields are model inferences. Confidence scores are the model's own
            estimate and are not calibrated against ground truth.
          </p>
          <p>
            · Origin dates and life-cycle stages are usually estimated from indirect evidence and
            should be treated as approximate.
          </p>
          <p>
            · The corpus is not a random sample of the internet, so distributions describe what has
            been submitted, not global meme culture.
          </p>
          <p>· Cultural readings can miss local nuance, irony inversion and in-group meaning.</p>
        </CardContent>
      </Card>
    </div>
  );
}
