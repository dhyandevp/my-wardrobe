import { describe, it, expect } from "vitest";
import {
  seedItems,
  seedOutfits,
  normalizeSavedItems,
  wearItems,
  wearOutfit,
  shuffleOutfit,
  colorName,
  isTop,
  type Outfit,
} from "@/data/wardrobe";

describe("Luxury men's wardrobe rules", () => {
  it("seeds 20 essential menswear pieces with static local garment paths", () => {
    expect(seedItems).toHaveLength(20);
    for (const item of seedItems) {
      expect(item.image).toMatch(/^\/garments\/[a-z0-9-]+\.png$/);
    }
  });

  it("seeds 8 curated saved outfits referencing valid tops and trousers", () => {
    expect(seedOutfits).toHaveLength(8);
    for (const outfit of seedOutfits) {
      const top = seedItems.find((i) => i.id === outfit.topId);
      const bottom = seedItems.find((i) => i.id === outfit.bottomId);
      expect(top && isTop(top)).toBe(true);
      expect(bottom?.category).toBe("pant");
    }
  });

  it("migrates legacy proxy URLs to local static /garments/*.png paths", () => {
    const legacy = {
      ...seedItems[0]!,
      image: "/__l5e/assets-v1/old/white-supima-tee.png",
    };
    const result = normalizeSavedItems([legacy]);
    expect(result[0]?.image).toBe("/garments/white-supima-tee.png");
  });

  it("wearing an item increments only that item and sets lastWorn", () => {
    const first = seedItems[0]!;
    const result = wearItems(seedItems, [first.id], "2026-12-27");
    expect(result[0]?.wornCount).toBe(1);
    expect(result[0]?.lastWorn).toBe("2026-12-27");
    expect(result[1]?.wornCount).toBe(0);
  });

  it("wearing an outfit increments both garments and the outfit once", () => {
    const outfit: Outfit = { ...seedOutfits[0]!, wornCount: 2 };
    const result = wearOutfit(seedItems, [outfit], outfit, "2026-12-27");
    expect(result.items.find((i) => i.id === outfit.topId)?.wornCount).toBe(1);
    expect(result.items.find((i) => i.id === outfit.bottomId)?.wornCount).toBe(1);
    expect(result.items.find((i) => i.id === "white-supima-tee")?.wornCount).toBe(0);
    expect(result.outfits[0]?.wornCount).toBe(3);
  });

  it("shuffle chooses one top and one trouser from current items", () => {
    expect(shuffleOutfit(seedItems, () => 0)).toEqual({
      topId: "white-supima-tee",
      bottomId: "charcoal-flannel-trousers",
    });
    expect(
      shuffleOutfit(
        seedItems.filter((i) => i.category === "pant"),
        () => 0,
      ),
    ).toEqual({ topId: "", bottomId: "charcoal-flannel-trousers" });
  });

  it("formats luxury color hex values into human names", () => {
    expect(colorName("#b28d64")).toBe("Camel");
    expect(colorName("#3c2d25")).toBe("Espresso");
    expect(colorName("#123456")).toBe("#123456");
  });
});
