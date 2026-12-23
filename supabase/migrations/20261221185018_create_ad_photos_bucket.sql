INSERT INTO storage.buckets (id, name, public)
VALUES ('ad-photos', 'ad-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view ad photos"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'ad-photos');

CREATE POLICY "Users can upload own ad photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'ad-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete own ad photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'ad-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
