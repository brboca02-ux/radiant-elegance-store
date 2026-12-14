INSERT INTO public.categories (slug, name, description, sort_order, status, show_home, show_menu)
VALUES
  ('plus-size-feminino', 'Plus Size Feminino', 'Moda feminina Plus Size na J&S Store.', 3, 'ativo', true, true),
  ('plus-size-masculino', 'Plus Size Masculino', 'Moda masculina Plus Size na J&S Store.', 4, 'ativo', true, true)
ON CONFLICT (slug) DO NOTHING;
