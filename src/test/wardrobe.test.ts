import { describe, it, expect } from "vitest";
import {
  seedItems,
  includeAdditionalItems,
  normalizeSavedItems,
  wearItems,
  wearOutfit,
  shuffleOutfit,
  colorName,
  type Outfit,
} from "@/data/wardrobe";

describe("Wardrobe rules", () => {
  it("seeds 11 studio wardrobe items with static local garment paths", () => {
    expect(seedItems).toHaveLength(11);
    for (const item of seedItems) {
      expect(item.image).toMatch(/^\/garments\/[a-z0-9-]+\.png$/);
    }
  });

  it("migrates legacy proxy URLs to local static /garments/*.png paths", () => {
    const legacy = {
      ...seedItems[0]!,
      image: "/__l5e/assets-v1/80c03636-e9d6-4ebb-9fd0-e901e4d21c5d/striped-tee.png",
    };
    const result = normalizeSavedItems([legacy]);
    expect(result[0]?.image).toBe("/garments/striped-tee.png");
  });

  it("adds both extra garments without duplicating or changing edited items", () => {
    const original = { ...seedItems[0]!, name: "My renamed tee", wornCount: 7 };
    const result = includeAdditionalItems([original]);
    expect(result).toHaveLength(3);
    expect(result[0]).toEqual(original);
    expect(result.map((i) => i.id)).toContain("red-graphic-tee");
    expect(result.map((i) => i.id)).toContain("black-logo-trousers");
    expect(includeAdditionalItems(result)).toHaveLength(3);
  });

  it("wearing an item increments only that item and sets lastWorn", () => {
    const first = seedItems[0]!;
    const result = wearItems(seedItems, [first.id], "2026-12-26");
    expect(result[0]?.wornCount).toBe(1);
    expect(result[0]?.lastWorn).toBe("2026-12-26");
    expect(result[1]?.wornCount).toBe(0);
  });

  it("wearing an outfit increments both garments and the outfit once", () => {
    const outfit: Outfit = {
      id: "look",
      name: "Daily",
      topId: "striped-tee",
      bottomId: "black-ua-pants",
      wornCount: 2,
    };
    const result = wearOutfit(seedItems, [outfit], outfit, "2026-12-26");
    expect(result.items.find((i) => i.id === outfit.topId)?.wornCount).toBe(1);
    expect(result.items.find((i) => i.id === outfit.bottomId)?.wornCount).toBe(1);
    expect(result.items.find((i) => i.id === "black-polo")?.wornCount).toBe(0);
    expect(result.outfits[0]?.wornCount).toBe(3);
  });

  it("shuffle chooses one top and one bottom from current items", () => {
    expect(shuffleOutfit(seedItems, () => 0)).toEqual({
      topId: "striped-tee",
      bottomId: "black-ua-pants",
    });
    expect(
      shuffleOutfit(
        seedItems.filter((i) => i.category === "pant"),
        () => 0,
      ),
    ).toEqual({ topId: "", bottomId: "black-ua-pants" });
  });

  it("formats known color hex values into human names", () => {
    expect(colorName("#cc1822")).toBe("Red");
    expect(colorName("#626b49")).toBe("Olive");
    expect(colorName("#123456")).toBe("#123456");
  });
});
