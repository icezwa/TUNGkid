import { createServerFn } from "@tanstack/react-start";

import { AnalyzeInputSchema, analyzeAndStore } from "./analysis.server";

export const analyzeMeme = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => AnalyzeInputSchema.parse(data))
  .handler(async ({ data }) => analyzeAndStore(data));
