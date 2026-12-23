CREATE TABLE IF NOT EXISTS public.ad_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_id uuid NOT NULL REFERENCES public.ads(id) ON DELETE CASCADE,
  url text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ad_images_ad ON public.ad_images(ad_id);

ALTER TABLE public.ad_images ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.ad_images TO anon, authenticated;
GRANT INSERT, DELETE ON public.ad_images TO authenticated;

CREATE POLICY "Public can view ad images"
ON public.ad_images FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Users can insert images to own ads"
ON public.ad_images FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = (SELECT user_id FROM public.ads WHERE ads.id = ad_id)
);

CREATE POLICY "Users can delete images from own ads"
ON public.ad_images FOR DELETE
TO authenticated
USING (
  auth.uid() = (SELECT user_id FROM public.ads WHERE ads.id = ad_id)
);
