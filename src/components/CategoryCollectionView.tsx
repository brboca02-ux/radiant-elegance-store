import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductGrid } from "@/components/ProductGrid";
import { getCategorySeo } from "@/lib/categorySeo";
import { matchesProductQuery } from "@/lib/collections";
import { useProductsStore } from "@/stores/productsStore";

export type CategoryRouteSlug =
  | "masculino"
  | "feminino"
  | "plus-size-masculino"
  | "plus-size-feminino";

type SortMode = "recent" | "price-asc" | "price-desc" | "title-asc";

const CATEGORY_LINKS: { slug: CategoryRouteSlug; to: `/${CategoryRouteSlug}`; label: string }[] = [
  { slug: "masculino", to: "/masculino", label: "Masculino" },
  { slug: "feminino", to: "/feminino", label: "Feminino" },
  { slug: "plus-size-masculino", to: "/plus-size-masculino", label: "Plus Size Masculino" },
  { slug: "plus-size-feminino", to: "/plus-size-feminino", label: "Plus Size Feminino" },
];

export function CategoryCollectionView({ category }: { category: CategoryRouteSlug }) {
  const seo = getCategorySeo(category)!;
  const products = useProductsStore((s) => s.products);
  const [textFilter, setTextFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState<string>("");
  const [sort, setSort] = useState<SortMode>("recent");

  const categoryProducts = useMemo(
    () => products.filter((p) => p.status === "ativo" && matchesProductQuery(p, category)),
    [products, category],
  );

  const availableSizes = useMemo(() => {
    const seen = new Set<string>();
    for (const p of categoryProducts) {
      for (const v of p.variants) {
        if (v.stock > 0 && v.size.trim()) seen.add(v.size.trim());
      }
    }
    return Array.from(seen);
  }, [categoryProducts]);

  const sortConfig = useMemo<{ sortKey: "CREATED_AT" | "PRICE" | "TITLE"; reverse: boolean }>(() => {
    switch (sort) {
      case "price-asc":
        return { sortKey: "PRICE", reverse: false };
      case "price-desc":
        return { sortKey: "PRICE", reverse: true };
      case "title-asc":
        return { sortKey: "TITLE", reverse: false };
      default:
        return { sortKey: "CREATED_AT", reverse: true };
    }
  }, [sort]);

  const chipClass = (active: boolean) =>
    `inline-flex items-center min-h-11 px-4 py-2 rounded-full text-sm border transition-colors ${
      active
        ? "bg-gold text-primary-foreground border-gold font-semibold"
        : "bg-background text-foreground border-border hover:border-gold/60"
    }`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: "https://www.jesstorejoinville.com.br/" },
      { "@type": "ListItem", position: 2, name: seo.name, item: `https://www.jesstorejoinville.com.br/${category}` },
    ],
  };

  return (
    <div className="bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <nav aria-label="breadcrumb" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-2 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link to="/" className="min-h-11 inline-flex items-center px-1.5 -mx-1.5 hover:text-foreground transition">
              Início
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/colecao" search={{}} className="min-h-11 inline-flex items-center px-1.5 -mx-1.5 hover:text-foreground transition">
              Coleção
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-foreground" aria-current="page">
            {seo.name}
          </li>
        </ol>
      </nav>

      <div className="bg-background py-10 md:py-16 border-b border-border">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 text-center">
          <span className="eyebrow">{seo.eyebrow}</span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl mt-3">{seo.h1}</h1>
          <span className="gold-rule mt-5" />
          {seo.intro && (
            <p className="mt-6 text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {seo.intro}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 space-y-5">
        <nav aria-label="Navegar entre categorias" className="flex flex-wrap gap-2 justify-center">
          <Link to="/colecao" search={{}} className={chipClass(false)}>
            Todos
          </Link>
          {CATEGORY_LINKS.map((item) => (
            <Link key={item.slug} to={item.to} className={chipClass(item.slug === category)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border border-border rounded-xl p-3 sm:p-4 bg-card/50">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={textFilter}
              onChange={(e) => setTextFilter(e.target.value)}
              placeholder={`Filtrar em ${seo.name}...`}
              aria-label={`Filtrar produtos em ${seo.name}`}
              className="w-full h-11 rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-gold/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              aria-label="Ordenar produtos"
              className="h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-gold/50"
            >
              <option value="recent">Mais recentes</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
              <option value="title-asc">Nome (A–Z)</option>
            </select>
          </div>
        </div>

        {availableSizes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por tamanho">
            <span className="text-xs uppercase tracking-widest text-muted-foreground mr-1">Tamanho:</span>
            <button
              type="button"
              onClick={() => setSizeFilter("")}
              className={`min-h-11 px-3.5 rounded-md text-xs font-semibold border transition ${
                !sizeFilter
                  ? "bg-gold text-primary-foreground border-gold"
                  : "border-border text-foreground hover:border-gold/60"
              }`}
            >
              Todos
            </button>
            {availableSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeFilter((prev) => (prev === sz ? "" : sz))}
                className={`min-w-11 min-h-11 px-3 rounded-md text-xs font-semibold border transition ${
                  sizeFilter === sz
                    ? "bg-gold text-primary-foreground border-gold"
                    : "border-border text-foreground hover:border-gold/60"
                }`}
              >
                {sz}
              </button>
            ))}
            {(sizeFilter || textFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSizeFilter("");
                  setTextFilter("");
                }}
                className="min-h-11 inline-flex items-center gap-1 px-3 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" /> Limpar
              </button>
            )}
          </div>
        )}
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <h2 className="sr-only">Produtos em {seo.name}</h2>
        <ProductGrid
          query={category}
          first={48}
          sortKey={sortConfig.sortKey}
          reverse={sortConfig.reverse}
          sizeFilter={sizeFilter || undefined}
          textFilter={textFilter || undefined}
          columns={{ mobile: 2, tablet: 3, lg: 4, desktop: 6 }}
        />
      </div>
    </div>
  );
}
