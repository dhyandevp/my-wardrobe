import { createServerFn } from "@tanstack/react-start";
import { suggestionRequestSchema } from "./outfit-suggestions";
import { requestOutfitSuggestions } from "./outfit-suggestions.server";

export const suggestOutfits = createServerFn({ method: "POST" })
  .inputValidator((data) => suggestionRequestSchema.parse(data))
  .handler(async ({ data }) => requestOutfitSuggestions(data.items));
