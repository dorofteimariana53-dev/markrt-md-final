CREATE TABLE IF NOT EXISTS public.ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_mdl numeric(12,2) NOT NULL,
  price_eur numeric(12,2),
  category text NOT NULL,
  subcategory text NOT NULL,
  city text NOT NULL,
  district text,
  condition text NOT NULL DEFAULT 'used',
  status text NOT NULL DEFAULT 'active',
  views integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ads_category ON public.ads(category);
CREATE INDEX IF NOT EXISTS idx_ads_city ON public.ads(city);
CREATE INDEX IF NOT EXISTS idx_ads_user ON public.ads(user_id);
CREATE INDEX IF NOT EXISTS idx_ads_created ON public.ads(created_at DESC);

ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.ads TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ads TO authenticated;

CREATE POLICY "Public can view ads"
ON public.ads FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Users can insert own ads"
ON public.ads FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ads"
ON public.ads FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own ads"
ON public.ads FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
