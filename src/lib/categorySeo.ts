// SEO textual único por categoria — títulos, descrições e copy de intro
// usados na página /colecao?c=<id> para reforçar ranqueamento long-tail.
import { resolveCollection } from "@/lib/collections";


export interface CategorySeo {
  id: string;
  name: string;
  title: string;         // <title>
  description: string;   // meta description (≤160)
  h1: string;            // H1 na página
  eyebrow: string;       // "olho" acima do H1
  intro: string;         // parágrafo de contexto (rico em keywords, natural)
  keywords: string[];    // palavras-chave alvo (para <meta name="keywords">)
}

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  feminino: {
    id: "feminino",
    name: "Feminino",
    title: "Moda Feminina em Joinville — T-Shirts e Calças Jeans | J&S Store",
    description:
      "Moda feminina em Joinville: t-shirts em algodão e calças jeans importadas na J&S Store. Compre online com envio para todo o Brasil.",
    h1: "Moda Feminina",
    eyebrow: "Coleção Feminina",
    intro: "",
    keywords: ["moda feminina joinville", "roupa feminina", "calça jeans feminina importada", "t-shirt feminina"],
  },
  masculino: {
    id: "masculino",
    name: "Masculino",
    title: "Moda Masculina em Joinville — Camisas, Bermudas e Calças | J&S Store",
    description:
      "Roupas masculinas na J&S Store: camisas polo, camisetas peruanas, bermudas, shorts e calças jeans e sarja. Loja em Joinville com envio para todo o Brasil.",
    h1: "Moda Masculina",
    eyebrow: "Coleção Masculina",
    intro: "",
    keywords: ["moda masculina joinville", "camisa polo importada", "camiseta peruana", "bermuda de sarja"],
  },
  "plus-size-masculino": {
    id: "plus-size-masculino",
    name: "Plus Size Masculino",
    title: "Moda Plus Size Masculina em Joinville — G1 ao G3 e 50 ao 56 | J&S Store",
    description:
      "Moda Plus Size Masculina na J&S Store: camisas polo, camisetas, bermudas e calças do G1 ao G3 e 50 ao 56 em Joinville com envio para todo o Brasil.",
    h1: "Plus Size Masculino",
    eyebrow: "Estilo em todas as versões",
    intro: "Peças masculinas selecionadas do G1 ao G3 e numeração 50 ao 56 com caimento impecável e conforto.",
    keywords: ["plus size masculino joinville", "camisa polo plus size", "calça plus size masculina", "bermuda plus size"],
  },
  "plus-size-feminino": {
    id: "plus-size-feminino",
    name: "Plus Size Feminino",
    title: "Moda Plus Size Feminina em Joinville — J&S Store",
    description:
      "Moda Plus Size Feminina na J&S Store: shorts, calças e peças exclusivas com caimento confortável e elegante em Joinville/SC.",
    h1: "Plus Size Feminino",
    eyebrow: "Estilo em todas as versões",
    intro: "Curadoria feminina Plus Size pensada para valorizar cada detalhe com sofisticação e conforto.",
    keywords: ["plus size feminino joinville", "roupa plus size feminina", "shorts plus size feminino"],
  },
  promocoes: {
    id: "promocoes",
    name: "Promoções",
    title: "Promoções J&S Store — Moda com Desconto em Joinville",
    description:
      "Peças selecionadas com desconto na J&S Store. Aproveite as promoções de moda masculina e feminina enquanto durar o estoque.",
    h1: "Promoções",
    eyebrow: "Ofertas da semana",
    intro: "",
    keywords: ["promoção de roupas joinville", "moda com desconto", "roupas em promoção", "outlet de moda joinville"],
  },
  "recebidos-da-semana": {
    id: "recebidos-da-semana",
    name: "Recebidos da Semana",
    title: "Recebidos da Semana — Novidades J&S Store Joinville",
    description:
      "Confira os recebidos da semana na J&S Store: novidades de moda masculina e feminina que acabaram de chegar em Joinville.",
    h1: "Recebidos da Semana",
    eyebrow: "Acabou de chegar",
    intro: "",
    keywords: ["novidades moda joinville", "recebidos da semana", "roupas novas joinville", "lançamentos de moda"],
  },
};


export function getCategorySeo(id?: string): CategorySeo | null {
  if (!id) return null;
  const direct = CATEGORY_SEO[id];
  if (direct) return direct;

  // Apelidos de coleção (ex.: "ultimas", "novidades") reaproveitam o SEO canônico.
  const kind = resolveCollection(id);
  if (kind === "promo") return CATEGORY_SEO["promocoes"] ?? null;
  if (kind === "recent") return CATEGORY_SEO["recebidos-da-semana"] ?? null;
  return null;
}

