DROP POLICY IF EXISTS "Imagens de produto sao publicas para leitura" ON storage.objects;
CREATE POLICY "Admins leem imagens de produto" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND (select public.has_role((select auth.uid()), 'admin')));