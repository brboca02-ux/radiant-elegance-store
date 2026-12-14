import { createFileRoute } from "@tanstack/react-router";
import { CategoryCollectionView } from "@/components/CategoryCollectionView";
import { getCategorySeo } from "@/lib/categorySeo";

const seo = getCategorySeo("feminino")!;

export const Route = createFileRoute("/feminino")({
  head: () => ({
    meta: [
      { title: seo.title },
      { name: "description", content: seo.description },
      { name: "keywords", content: seo.keywords.join(", ") },
      { property: "og:title", content: seo.title },
      { property: "og:description", content: seo.description },
      { property: "og:url", content: "https://www.jesstorejoinville.com.br/feminino" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://www.jesstorejoinville.com.br/feminino" }],
  }),
  component: () => <CategoryCollectionView category="feminino" />,
});
