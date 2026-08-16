import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Ban,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload as UploadIcon,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { InferenceNote, PageHeader } from "@/components/tk/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { analyzeMeme } from "@/lib/analysis.functions";
import { MEDIA_TYPES, pct, type MediaType } from "@/lib/tk";

const title = "Upload & Analyze — TUNGkid meme analysis pipeline";
const description =
  "Submit an image, video, text or mixed-format meme and get a moderated, structured cultural analysis with SDG mapping and confidence scores.";

export const Route = createFileRoute("/upload")({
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
  component: UploadPage,
});

const STAGES = [
  "Reading submission",
  "Content moderation",
  "Advertisement detection",
  "Structured analysis",
  "Saving record",
];

function UploadPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const analyze = useServerFn(analyzeMeme);
  const fileInput = useRef<HTMLInputElement>(null);

  const [memeTitle, setMemeTitle] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [textContent, setTextContent] = useState("");
  const [source, setSource] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [stage, setStage] = useState(0);

  const mutation = useMutation({
    mutationFn: async () => {
      setStage(1);
      const timers = [
        window.setTimeout(() => setStage(2), 1200),
        window.setTimeout(() => setStage(3), 2600),
        window.setTimeout(() => setStage(4), 6000),
      ];
      try {
        return await analyze({
          data: {
            title: memeTitle.trim(),
            mediaType,
            textContent: textContent.trim() || null,
            source: source.trim() || null,
            mediaDataUrl: preview,
          },
        });
      } finally {
        timers.forEach((timer) => window.clearTimeout(timer));
      }
    },
    onSuccess: async (result) => {
      setStage(STAGES.length);
      await queryClient.invalidateQueries({ queryKey: ["memes"] });
      if (result.blocked) {
        toast.error(
          result.isAdvertisement
            ? "Blocked: detected as an advertisement, not an organic meme."
            : "Blocked by content moderation.",
        );
      } else {
        toast.success("Analysis complete");
      }
    },
    onError: (error: unknown) => {
      setStage(0);
      toast.error(error instanceof Error ? error.message : "Analysis failed");
    },
  });

  async function onFileChange(file: File | undefined) {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      toast.error("Please use an image under 6 MB.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Attach a still image. For videos, describe the clip in the text field.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  const result = mutation.data;
  const canSubmit =
    memeTitle.trim().length >= 2 && (preview !== null || textContent.trim().length > 5);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        eyebrow="Pipeline"
        title="Upload & Analyze"
        description={description}
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Submission</CardTitle>
            <CardDescription>
              Attach an image, or paste the meme text. Everything passes moderation before analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                className="mt-1.5"
                value={memeTitle}
                onChange={(event) => setMemeTitle(event.target.value)}
                placeholder="Short label for this meme"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Media type</Label>
                <Select
                  value={mediaType}
                  onValueChange={(value) => setMediaType(value as MediaType)}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDIA_TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="source">Source (optional)</Label>
                <Input
                  id="source"
                  className="mt-1.5"
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                  placeholder="Platform, link or community"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="text">Meme text / caption / description</Label>
              <Textarea
                id="text"
                className="mt-1.5 min-h-28"
                value={textContent}
                onChange={(event) => setTextContent(event.target.value)}
                placeholder="Paste the caption, or describe what happens in the clip."
              />
            </div>

            <div>
              <Label>Image (optional, under 6 MB)</Label>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => onFileChange(event.target.files?.[0])}
              />
              {preview ? (
                <div className="relative mt-1.5 overflow-hidden rounded-xl border border-border">
                  <img src={preview} alt="Meme preview" className="max-h-72 w-full object-contain" />
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute right-2 top-2"
                    onClick={() => setPreview(null)}
                    aria-label="Remove image"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="mt-1.5 grid w-full place-items-center gap-2 rounded-xl border border-dashed border-border bg-secondary/40 p-8 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  <UploadIcon className="size-6" />
                  Click to attach an image
                </button>
              )}
            </div>

            <Button
              className="w-full"
              disabled={!canSubmit || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" /> Run AI analysis
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pipeline</CardTitle>
              <CardDescription>Moderation and ad detection are mandatory stages.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Progress value={(stage / STAGES.length) * 100} className="h-2" />
              <ul className="space-y-2">
                {STAGES.map((label, index) => {
                  const state =
                    stage > index + 1 || stage === STAGES.length
                      ? "done"
                      : stage === index + 1
                        ? "active"
                        : "idle";
                  return (
                    <li key={label} className="flex items-center gap-2 text-sm">
                      {state === "done" ? (
                        <CheckCircle2 className="size-4 text-success" />
                      ) : state === "active" ? (
                        <Loader2 className="size-4 animate-spin text-primary" />
                      ) : (
                        <span className="size-4 rounded-full border border-border" />
                      )}
                      <span
                        className={
                          state === "idle" ? "text-muted-foreground" : "text-foreground"
                        }
                      >
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <InferenceNote />

          {result ? (
            <Card className={result.blocked ? "border-destructive/40" : "border-success/40"}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  {result.blocked ? (
                    <>
                      <Ban className="size-4 text-destructive" /> Submission blocked
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="size-4 text-success" /> Passed all layers
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  Moderation status: {result.moderationStatus}
                  {result.isAdvertisement ? " · advertisement detected" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {result.moderationReason ? (
                  <p className="flex gap-2 text-muted-foreground">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                    {result.moderationReason}
                  </p>
                ) : null}

                {result.blocked ? null : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline" className="border-primary/30 text-primary">
                        {result.analysis.topic?.label}
                      </Badge>
                      <Badge variant="secondary">
                        Severity {pct(result.analysis.severity?.score)}
                      </Badge>
                      <Badge variant="secondary">
                        Confidence {pct(result.analysis.overall_confidence)}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">{result.analysis.summary}</p>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() =>
                        navigate({ to: "/memes/$memeId", params: { memeId: result.memeId } })
                      }
                    >
                      Open full analysis
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
