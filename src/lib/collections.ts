// Coleções dinâmicas da home/menu e filtros de categoria.
// Diferente das categorias (feminino/masculino), estas são calculadas a partir
// dos próprios produtos — assim um item em promoção ou plus size continua
// aparecendo também na sua categoria de gênero.
import type { Product } from "@/stores/productsStore";

export type CollectionKind = "promo" | "recent" | null;

const PROMO_SLUGS = new Set([
  "promocoes",
  "promocao",
  "50-off",
  "ultimas",
  "recebidos-promo",
  "mais-vendidos",
]);

const RECENT_SLUGS = new Set([
  "recebidos-da-semana",
  "recebidos",
  "novidades",
  "lancamentos",
]);

const PLUS_SIZE_TEXT_RE = /plus[\s-]*size/i;
const PLUS_SIZE_VARIANT_RE = /^(G[1-4]|EXG|XGG|50|52|54|56)$/i;

export function resolveCollection(slug?: string): CollectionKind {
  if (!slug) return null;
  const s = slug.toLowerCase();
  if (PROMO_SLUGS.has(s)) return "promo";
  if (RECENT_SLUGS.has(s)) return "recent";
  return null;
}

export function isPlusSizeProduct(product: Pick<Product, "category_id" | "name" | "description" | "variants">): boolean {
  const cat = product.category_id.toLowerCase();
  if (cat === "plus-size" || cat === "plus-size-masculino" || cat === "plus-size-feminino") {
    return true;
  }
  if (PLUS_SIZE_TEXT_RE.test(`${product.name} ${product.description}`)) {
    return true;
  }
  return product.variants.some((v) => PLUS_SIZE_VARIANT_RE.test(v.size.trim()));
}

export function matchesProductQuery(
  product: Pick<Product, "category_id" | "name" | "description" | "variants">,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const cat = product.category_id.toLowerCase();
  if (q === "masculino") {
    return cat === "masculino" || cat === "plus-size-masculino";
  }
  if (q === "feminino") {
    return cat === "feminino" || cat === "plus-size-feminino";
  }
  if (q === "plus-size-masculino") {
    return cat === "plus-size-masculino" || (cat === "masculino" && isPlusSizeProduct(product));
  }
  if (q === "plus-size-feminino") {
    return cat === "plus-size-feminino" || (cat === "feminino" && isPlusSizeProduct(product));
  }

  return (
    product.name.toLowerCase().includes(q) ||
    cat.includes(q) ||
    product.description.toLowerCase().includes(q)
  );
}

export const COLLECTION_CHIPS = [
  { id: "recebidos-da-semana", name: "Recebidos da Semana" },
  { id: "promocoes", name: "Promoções" },
] as const;
