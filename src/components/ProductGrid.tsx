import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PRODUCTS_QUERY, storefrontApiRequest, type ShopifyProduct } from "@/lib/shopify";
import { useProductsStore } from "@/stores/productsStore";
import { productToShopify } from "@/lib/mockProducts";
import { ProductCard } from "./ProductCard";
import { matchesProductQuery, resolveCollection } from "@/lib/collections";


interface FetchOpts {
  query?: string;
  first?: number;
  sortKey?: "CREATED_AT" | "BEST_SELLING" | "PRICE" | "TITLE" | "UPDATED_AT" | "RELEVANCE";
  reverse?: boolean;
}

async function fetchShopify({ query, first = 12, sortKey, reverse }: FetchOpts): Promise<ShopifyProduct[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const data = await Promise.race([
      storefrontApiRequest(PRODUCTS_QUERY, {
        first, query: query ?? null,
        sortKey: sortKey ?? null, reverse: reverse ?? null,
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4000)),
    ]);
    clearTimeout(timeout);
    return (((data as { data?: { products?: { edges?: ShopifyProduct[] } } })?.data?.products?.edges) ?? []) as ShopifyProduct[];
  } catch {
    return [];
  }
}

export function ProductGrid({
  query, first = 12, sortKey, reverse, emptyHint = true, size = "default",
  columns = { mobile: 2, lg: 5 },
  excludeShowcase = false,
  sizeFilter,
  textFilter,
}: { 
  query?: string; 
  first?: number; 
  sortKey?: FetchOpts["sortKey"]; 
  reverse?: boolean; 
  emptyHint?: boolean; 
  size?: "default" | "compact";
  columns?: { mobile?: number; tablet?: number; desktop?: number; lg?: number };
  /** Quando true, exclui produtos marcados como showcase (já exibidos no carrossel). */
  excludeShowcase?: boolean;
  sizeFilter?: string;
  textFilter?: string;
}) {
  // Fonte primária: Supabase (via store). Reativo: re-renderiza ao hidratar/CRUD.
  const products = useProductsStore((s) => s.products);
  const loading = useProductsStore((s) => s.loading);
  const loaded = useProductsStore((s) => s.loaded);

  const hasSupabaseProducts = products.some((p) => p.status === "ativo");

  // Shopify só como fallback quando não há produtos no Supabase.
  const { data: shopifyData } = useQuery({
    queryKey: ["shopify-products", query ?? "all", first, sortKey ?? "default", reverse ?? false],
    queryFn: () => fetchShopify({ query, first, sortKey, reverse }),
    staleTime: 60_000,
    enabled: loaded && !hasSupabaseProducts,
  });

  const items = useMemo<ShopifyProduct[]>(() => {
    const q = (query ?? "").toLowerCase();
    const collection = resolveCollection(q);
    let active = products.filter((p) => p.status === "ativo");

    // Exclui produtos já exibidos no ShowcaseCarousel, se solicitado;
    // se todos os produtos ativos estiverem marcados como vitrine, mantém todos como fallback
    // para não deixar a seção "Recebidos da Semana" vazia.
    if (excludeShowcase) {
      const nonShowcase = active.filter((p) => !p.showcase);
      if (nonShowcase.length > 0) active = nonShowcase;
    }

    let filtered = active;
    if (collection === "promo") {
      filtered = active.filter((p) => p.sale_price != null && p.sale_price > 0 && p.sale_price < p.price);
    } else if (collection === "recent") {
      filtered = [...active].sort((a, b) => b.created_at.localeCompare(a.created_at));
    } else if (q) {
      filtered = active.filter((p) => matchesProductQuery(p, q));
    }

    const tf = (textFilter ?? "").trim().toLowerCase();
    if (tf) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(tf) ||
          p.description.toLowerCase().includes(tf) ||
          p.variants.some((v) => v.color?.toLowerCase().includes(tf)),
      );
    }

    if (sizeFilter) {
      const sf = sizeFilter.trim().toLowerCase();
      filtered = filtered.filter((p) =>
        p.variants.some((v) => v.size.trim().toLowerCase() === sf && v.stock > 0),
      );
    }

    if (!collection) {
      if (sortKey === "CREATED_AT") {
        filtered = [...filtered].sort((a, b) => (reverse ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at)));
      } else if (sortKey === "PRICE") {
        filtered = [...filtered].sort((a, b) => (reverse ? (b.sale_price ?? b.price) - (a.sale_price ?? a.price) : (a.sale_price ?? a.price) - (b.sale_price ?? b.price)));
      } else if (sortKey === "TITLE") {
        filtered = [...filtered].sort((a, b) => (reverse ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)));
      }
    }

    const fromSupabase = filtered.slice(0, first).map(productToShopify);
    if (fromSupabase.length > 0) return fromSupabase;
    if (tf || sizeFilter) return [];
    return shopifyData ?? [];
  }, [products, query, first, sortKey, reverse, shopifyData, excludeShowcase, sizeFilter, textFilter]);


  // Mapa estático de classes para evitar que o Tailwind purgue classes geradas dinamicamente.
  const COL_MAP: Record<number, string> = {
    1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3",
    4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6",
  };
  const MD_COL_MAP: Record<number, string> = {
    1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3",
    4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6",
  };
  const LG_COL_MAP: Record<number, string> = {
    1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3",
    4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6",
  };
  const XL_COL_MAP: Record<number, string> = {
    1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3",
    4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6",
  };

  const gridCols = useMemo(() => {
    const mobile = columns.mobile ?? 2;
    const tablet = columns.tablet ?? 3;
    const lg = columns.lg ?? 4;
    const desktop = columns.desktop ?? lg;

    return [
      COL_MAP[mobile] ?? "grid-cols-2",
      MD_COL_MAP[tablet] ?? "md:grid-cols-3",
      LG_COL_MAP[lg] ?? "lg:grid-cols-4",
      XL_COL_MAP[desktop] ?? "xl:grid-cols-4",
      desktop >= 6 ? "2xl:grid-cols-6" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }, [columns]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loaded && loading) {
    return (
      <div className={`grid ${gridCols} gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 md:gap-x-6 md:gap-y-12`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-md bg-secondary animate-pulse" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return emptyHint ? (
      <div className="py-16 text-center border border-dashed border-border rounded-md">
        <p className="font-display text-2xl mb-2">
          {query ? "Nenhum produto encontrado" : "Coleção em preparação"}
        </p>
        <p className="text-sm text-muted-foreground max-w-md mx-auto px-4">
          {query ? "Tente outro termo, categoria ou cor." : "Em breve novidades. Volte mais tarde ou fale com a gente no WhatsApp."}
        </p>
      </div>
    ) : null;
  }

  return (
    <div className={`grid ${gridCols} gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 md:gap-x-6 md:gap-y-12 items-start`}>
      {items.map((p) => (
        <div key={p.node.id} className="flex min-w-0">
          <ProductCard product={p} size={size} />
        </div>
      ))}
    </div>
  );
}
