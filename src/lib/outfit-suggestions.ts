import { z } from "zod";
import type { Item } from "@/data/wardrobe";

export const suggestionItemSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(120),
  category: z.enum(["tshirt", "pant", "hoodie", "shirt", "jacket", "other"]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  brand: z.string().max(80).optional(),
  wornCount: z.number().int().nonnegative(),
  favorite: z.boolean().optional(),
});
export const suggestionRequestSchema = z.object({
  items: z.array(suggestionItemSchema).min(2).max(100),
});
export type SuggestionWardrobeItem = z.infer<typeof suggestionItemSchema>;
export const outfitSuggestionSchema = z.object({
  name: z.string().min(1).max(80),
  topId: z.string().min(1),
  bottomId: z.string().min(1),
  reason: z.string().min(1).max(240),
});
export type OutfitSuggestion = z.infer<typeof outfitSuggestionSchema>;
export interface OutfitSuggestionResult {
  suggestions: OutfitSuggestion[];
  error: string | null;
}

export function toSuggestionItem(item: Item): SuggestionWardrobeItem {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    color: item.color,
    wornCount: item.wornCount,
    ...(item.brand ? { brand: item.brand } : {}),
    ...(item.favorite !== undefined ? { favorite: item.favorite } : {}),
  };
}

export function sanitizeOutfitSuggestions(
  value: unknown,
  items: SuggestionWardrobeItem[],
): OutfitSuggestion[] {
  const parsed = z.object({ suggestions: z.array(z.unknown()).min(1).max(12) }).safeParse(value);
  if (!parsed.success) return [];
  const seen = new Set<string>();
  const valid: OutfitSuggestion[] = [];
  for (const candidate of parsed.data.suggestions) {
    const result = outfitSuggestionSchema.safeParse(candidate);
    if (!result.success) continue;
    const suggestion = result.data;
    const top = items.find((item) => item.id === suggestion.topId);
    const bottom = items.find((item) => item.id === suggestion.bottomId);
    if (
      !top ||
      !["tshirt", "hoodie", "shirt", "jacket"].includes(top.category) ||
      !bottom ||
      bottom.category !== "pant"
    )
      continue;
    const key = `${suggestion.topId}:${suggestion.bottomId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    valid.push(suggestion);
  }
  return valid.slice(0, 3);
}
