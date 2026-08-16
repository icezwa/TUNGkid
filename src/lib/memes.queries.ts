import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { MemeRow } from "./tk";

const MEME_SELECT = "*, meme_sdgs(sdg_number, sdg_name, relevance, explanation)";

export const memesQuery = queryOptions({
  queryKey: ["memes"],
  queryFn: async (): Promise<MemeRow[]> => {
    const { data, error } = await supabase
      .from("memes")
      .select(MEME_SELECT)
      .eq("moderation_status", "approved")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as MemeRow[];
  },
});

export function memeQuery(id: string) {
  return queryOptions({
    queryKey: ["meme", id],
    queryFn: async (): Promise<MemeRow | null> => {
      const { data, error } = await supabase
        .from("memes")
        .select(MEME_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as MemeRow) ?? null;
    },
  });
}
