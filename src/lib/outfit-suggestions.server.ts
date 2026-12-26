import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import {
  sanitizeOutfitSuggestions,
  type OutfitSuggestionResult,
  type SuggestionWardrobeItem,
} from "./outfit-suggestions";

const responseSchema = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          name: { type: "string", maxLength: 80 },
          topId: { type: "string" },
          bottomId: { type: "string" },
          reason: { type: "string", maxLength: 240 },
        },
        required: ["name", "topId", "bottomId", "reason"],
        additionalProperties: false,
      },
    },
  },
  required: ["suggestions"],
  additionalProperties: false,
};

export async function requestOutfitSuggestions(
  items: SuggestionWardrobeItem[],
): Promise<OutfitSuggestionResult> {
  const hasTop = items.some((item) =>
    ["tshirt", "hoodie", "shirt", "jacket"].includes(item.category),
  );
  const hasBottom = items.some((item) => item.category === "pant");
  if (!hasTop || !hasBottom)
    return {
      suggestions: [],
      error: "Add at least one top and one pair of pants to get suggestions.",
    };
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      reasoning: { effort: "low" },
      instructions:
        "You are a personal stylist. Suggest three distinct, practical everyday outfits. Use only the supplied wardrobe item IDs. Every outfit needs exactly one top from tshirt, hoodie, shirt or jacket and one bottom from pant. Coordinate colours, consider favourite items, and vary the combinations. Never invent garments. Give each outfit a short name and one concise reason.",
      input: [
        {
          role: "user",
          content: `Return JSON that matches the provided schema. Wardrobe items:\n${JSON.stringify(items)}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "outfit_suggestions",
          strict: true,
          schema: responseSchema,
        },
      },
    });
    let output = "";
    let completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
      if (event.type === "response.output_text.done") output = event.text;
      if (event.type === "response.completed") completed = event.response.status === "completed";
    }
    if (!completed)
      return { suggestions: [], error: "AI suggestions did not finish. Please try again." };
    const suggestions = sanitizeOutfitSuggestions(JSON.parse(output), items);
    return suggestions.length
      ? { suggestions, error: null }
      : { suggestions: [], error: "No usable outfits were suggested. Please try again." };
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("Outfit suggestion gateway error", {
        code: error.code,
        httpStatus: error.httpStatus,
        outcome: error.outcome,
        ids: error.ids,
      });
      return {
        suggestions: [],
        error:
          error.remote?.code === "content_filter"
            ? "AI could not suggest outfits for these clothes."
            : "AI suggestions are unavailable right now. Please try again.",
      };
    }
    console.error("Outfit suggestion response error", error);
    return { suggestions: [], error: "AI suggestions could not be read. Please try again." };
  }
}
