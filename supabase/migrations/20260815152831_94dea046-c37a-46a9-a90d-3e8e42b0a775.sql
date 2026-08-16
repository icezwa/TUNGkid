-- roles
CREATE TYPE public.app_role AS ENUM ('admin','curator','user');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles_select_own" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- reference: 17 SDGs
CREATE TABLE public.sdgs (
  number smallint PRIMARY KEY,
  name text NOT NULL
);
GRANT SELECT ON public.sdgs TO anon, authenticated;
GRANT ALL ON public.sdgs TO service_role;
ALTER TABLE public.sdgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sdgs_public_read" ON public.sdgs FOR SELECT TO anon, authenticated USING (true);

-- memes
CREATE TABLE public.memes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('image','video','text','mixed')),
  media_url text,
  thumbnail_url text,
  text_content text,
  source text,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  topic text,
  topic_confidence numeric(4,3),
  problem text,
  problem_confidence numeric(4,3),
  severity numeric(4,3) CHECK (severity IS NULL OR (severity >= 0 AND severity <= 1)),
  severity_explanation text,
  context text,
  context_confidence numeric(4,3),
  ai_summary text,
  emotions jsonb NOT NULL DEFAULT '[]'::jsonb,
  emotion_toward_problem text,
  emotion_toward_problem_confidence numeric(4,3),
  objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
  social_groups jsonb NOT NULL DEFAULT '{}'::jsonb,
  life_cycle jsonb NOT NULL DEFAULT '{}'::jsonb,
  life_cycle_status text,
  origin_date date,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  moderation_status text NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending','approved','rejected','needs_review')),
  moderation_reason text,
  moderation_confidence numeric(4,3),
  detected_categories text[] NOT NULL DEFAULT '{}',
  analysis_status text NOT NULL DEFAULT 'completed' CHECK (analysis_status IN ('pending','processing','completed','failed')),
  analysis_confidence numeric(4,3),
  ai_model text NOT NULL DEFAULT 'seed/curated',
  analysis_version text NOT NULL DEFAULT 'v1',
  is_ai_generated_analysis boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX memes_title_key ON public.memes (title);
CREATE INDEX memes_topic_idx ON public.memes (topic);
CREATE INDEX memes_severity_idx ON public.memes (severity);
CREATE INDEX memes_media_type_idx ON public.memes (media_type);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memes TO authenticated;
GRANT SELECT ON public.memes TO anon;
GRANT ALL ON public.memes TO service_role;
ALTER TABLE public.memes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "memes_public_read_approved" ON public.memes FOR SELECT TO anon, authenticated USING (moderation_status = 'approved');
CREATE POLICY "memes_read_own" ON public.memes FOR SELECT TO authenticated USING (uploaded_by = auth.uid());
CREATE POLICY "memes_admin_read" ON public.memes FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "memes_insert_own" ON public.memes FOR INSERT TO authenticated WITH CHECK (uploaded_by = auth.uid());
CREATE POLICY "memes_admin_update" ON public.memes FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "memes_admin_delete" ON public.memes FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.meme_sdgs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meme_id uuid NOT NULL REFERENCES public.memes(id) ON DELETE CASCADE,
  sdg_number smallint NOT NULL,
  sdg_name text NOT NULL,
  relevance numeric(4,3) NOT NULL CHECK (relevance >= 0 AND relevance <= 1),
  explanation text,
  UNIQUE (meme_id, sdg_number)
);
CREATE INDEX meme_sdgs_number_idx ON public.meme_sdgs (sdg_number);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meme_sdgs TO authenticated;
GRANT SELECT ON public.meme_sdgs TO anon;
GRANT ALL ON public.meme_sdgs TO service_role;
ALTER TABLE public.meme_sdgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "meme_sdgs_public_read" ON public.meme_sdgs FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.memes m WHERE m.id = meme_id AND (m.moderation_status = 'approved' OR m.uploaded_by = auth.uid())));
CREATE POLICY "meme_sdgs_insert_own" ON public.meme_sdgs FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.memes m WHERE m.id = meme_id AND m.uploaded_by = auth.uid()));
CREATE POLICY "meme_sdgs_admin_all" ON public.meme_sdgs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.analysis_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meme_id uuid REFERENCES public.memes(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  provider text,
  model text,
  media_type text,
  moderation_status text,
  moderation_reason text,
  moderation_confidence numeric(4,3),
  detected_categories text[] NOT NULL DEFAULT '{}',
  raw_result jsonb,
  error text,
  duration_ms integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.analysis_runs TO authenticated;
GRANT ALL ON public.analysis_runs TO service_role;
ALTER TABLE public.analysis_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "analysis_runs_own" ON public.analysis_runs FOR SELECT TO authenticated USING (created_by = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "analysis_runs_insert_own" ON public.analysis_runs FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());