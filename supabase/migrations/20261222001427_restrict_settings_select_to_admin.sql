DROP POLICY IF EXISTS "Public can view settings" ON public.site_settings;

CREATE POLICY "Admin can view settings"
ON public.site_settings FOR SELECT
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.is_admin)
);
