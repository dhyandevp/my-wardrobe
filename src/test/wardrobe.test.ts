import { describe, it, expect } from "vitest";
import {
  seedItems,
  includeAdditionalItems,
  wearItems,
  wearOutfit,
  shuffleOutfit,
  type Outfit,
} from "@/data/wardrobe";
import { sanitizeOutfitSuggestions, toSuggestionItem } from "@/lib/outfit-suggestions";
describe("Wardrobe rules", () => {
  it("adds both new clothes to an existing wardrobe without duplicating or changing edited items", () => {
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
    const result = wearItems(seedItems, [first.id], "2026-12-18");
    expect(result[0]?.wornCount).toBe(1);
    expect(result[0]?.lastWorn).toBe("2026-12-18");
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
    const result = wearOutfit(seedItems, [outfit], outfit, "2026-12-18");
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

  it("AI suggestions use only valid saved tops and pants, without duplicates", () => {
    const items = seedItems.map(toSuggestionItem);
    const valid = {
      name: "Everyday contrast",
      topId: "striped-tee",
      bottomId: "black-ua-pants",
      reason: "Cream and black make a simple everyday pair.",
    };
    const result = sanitizeOutfitSuggestions(
      {
        suggestions: [
          valid,
          { ...valid, name: "Invented item", topId: "not-in-wardrobe" },
          { ...valid, name: "Wrong slots", topId: "black-ua-pants", bottomId: "striped-tee" },
          { ...valid, name: "Duplicate" },
        ],
      },
      items,
    );
    expect(result).toEqual([valid]);
  });
  it("AI suggestions reject a malformed response", () => {
    expect(
      sanitizeOutfitSuggestions(
        { suggestions: [{ name: "Missing IDs" }] },
        seedItems.map(toSuggestionItem),
      ),
    ).toEqual([]);
  });
});
