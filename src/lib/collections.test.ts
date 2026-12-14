import { describe, expect, it } from "vitest";
import { isPlusSizeProduct, matchesProductQuery } from "./collections";

const sampleProducts = [
  {
    category_id: "masculino",
    name: "POLO MALHA CHINESA",
    description: "Polo masculina tradicional",
    variants: [{ size: "P" }, { size: "M" }, { size: "G" }, { size: "GG" }],
  },
  {
    category_id: "masculino",
    name: "POLO PLUS SIZE",
    description: "Polo masculina plus size",
    variants: [{ size: "G1" }, { size: "G2" }, { size: "G3" }],
  },
  {
    category_id: "masculino",
    name: "BERMUDA SARJA PLUS SIZE MASC",
    description: "Bermuda masculina sarja",
    variants: [{ size: "50" }, { size: "52" }, { size: "54" }],
  },
  {
    category_id: "feminino",
    name: "BLUSA GOLA V",
    description: "Blusa feminina",
    variants: [{ size: "P" }, { size: "M" }],
  },
  {
    category_id: "feminino",
    name: "SHORTS PLUS SIZE FEMININO",
    description: "Shorts feminino conforto",
    variants: [{ size: "48" }, { size: "50" }, { size: "52" }],
  },
] as const;

describe("category and plus size product matching", () => {
  it("detects plus size products by name, category, or plus size variants", () => {
    expect(isPlusSizeProduct(sampleProducts[0] as never)).toBe(false);
    expect(isPlusSizeProduct(sampleProducts[1] as never)).toBe(true);
    expect(isPlusSizeProduct(sampleProducts[2] as never)).toBe(true);
    expect(isPlusSizeProduct(sampleProducts[3] as never)).toBe(false);
    expect(isPlusSizeProduct(sampleProducts[4] as never)).toBe(true);
  });

  it("filters plus-size-masculino and plus-size-feminino exclusively by gender", () => {
    const plusMasc = sampleProducts.filter((p) => matchesProductQuery(p as never, "plus-size-masculino"));
    expect(plusMasc.map((p) => p.name)).toEqual(["POLO PLUS SIZE", "BERMUDA SARJA PLUS SIZE MASC"]);

    const plusFem = sampleProducts.filter((p) => matchesProductQuery(p as never, "plus-size-feminino"));
    expect(plusFem.map((p) => p.name)).toEqual(["SHORTS PLUS SIZE FEMININO"]);
  });

  it("filters masculino and feminino by gender", () => {
    const masc = sampleProducts.filter((p) => matchesProductQuery(p as never, "masculino"));
    expect(masc).toHaveLength(3);

    const fem = sampleProducts.filter((p) => matchesProductQuery(p as never, "feminino"));
    expect(fem).toHaveLength(2);
  });
});
