DROP POLICY IF EXISTS "Categorias visiveis publicamente" ON public.categories;
CREATE POLICY "Categorias visiveis publicamente" ON public.categories FOR SELECT TO anon, authenticated USING (status = 'ativo');
DROP POLICY IF EXISTS "Produtos visiveis publicamente" ON public.products;
CREATE POLICY "Produtos visiveis publicamente" ON public.products FOR SELECT TO anon, authenticated USING (status = 'ativo');
DROP POLICY IF EXISTS site_config_public_read ON public.site_config;
CREATE POLICY site_config_public_read ON public.site_config FOR SELECT TO anon, authenticated USING (key IN ('home'));
DROP POLICY IF EXISTS leads_insert_public ON public.leads;
CREATE POLICY leads_insert_public ON public.leads FOR INSERT TO anon, authenticated WITH CHECK (
  (email IS NOT NULL OR phone IS NOT NULL)
  AND (email IS NULL OR (length(email) <= 254 AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'))
  AND (phone IS NULL OR length(phone) <= 32)
  AND (name IS NULL OR length(name) <= 120)
  AND (source IS NULL OR length(source) <= 64)
);