import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart, Pencil, Trash2, X } from "lucide-react";
import { z } from "zod";
import {
  APP_NAME,
  categories,
  categoryNames,
  isTop,
  seedItems,
  includeAdditionalItems,
  shuffleOutfit,
  wearItems,
  wearOutfit,
  type Item,
  type Outfit,
} from "@/data/wardrobe";
import { OutfitFigure } from "@/components/wardrobe/Garment";
import { Rail } from "@/components/wardrobe/Rail";
import { ItemDialog } from "@/components/wardrobe/ItemDialog";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { suggestOutfits } from "@/lib/outfit-suggestions.functions";
import { toSuggestionItem, type OutfitSuggestion } from "@/lib/outfit-suggestions";
export const Route = createFileRoute("/")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: APP_NAME },
      {
        name: "description",
        content: "Your clothes, on one rail. Put together and save your everyday outfits.",
      },
      { property: "og:title", content: APP_NAME },
      { property: "og:description", content: "Your personal wardrobe and outfit builder." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Wardrobe,
});
function Wardrobe() {
  const { tab: rawTab } = Route.useSearch();
  const tab = rawTab === "outfits" || categories.includes(rawTab as never) ? rawTab : "all";
  const [items, setItems] = useState<Item[]>(seedItems),
    [outfits, setOutfits] = useState<Outfit[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [focus, setFocus] = useState(seedItems[0]?.id ?? ""),
    [build, setBuild] = useState(false),
    [slots, setSlots] = useState({ topId: "", bottomId: "" });
  const [editing, setEditing] = useState<Item | undefined>(),
    [itemOpen, setItemOpen] = useState(false),
    [saveOpen, setSaveOpen] = useState(false),
    [outfitName, setOutfitName] = useState("");
  const [remove, setRemove] = useState<{
    kind: "item" | "outfit";
    id: string;
    name: string;
  } | null>(null);
  const [suggestions, setSuggestions] = useState<OutfitSuggestion[]>([]),
    [suggestionMessage, setSuggestionMessage] = useState("");
  const suggest = useServerFn(suggestOutfits);
  const suggestionMutation = useMutation({
    mutationFn: suggest,
    onSuccess: (result) => {
      setSuggestions(result.suggestions);
      setSuggestionMessage(result.error ?? "");
      const first = result.suggestions[0];
      if (first) setSlots({ topId: first.topId, bottomId: first.bottomId });
    },
    onError: () => {
      setSuggestions([]);
      setSuggestionMessage("AI suggestions are unavailable right now. Please try again.");
    },
  });
  useEffect(() => {
    try {
      const saved = localStorage.getItem("wardrobe-v1"),
        looks = localStorage.getItem("outfits-v1");
      if (saved) {
        const data: unknown = JSON.parse(saved);
        if (Array.isArray(data)) {
          const upgraded = localStorage.getItem("wardrobe-photos-dec25");
          setItems(upgraded ? data : includeAdditionalItems(data));
        }
      }
      if (looks) {
        const data: unknown = JSON.parse(looks);
        if (Array.isArray(data)) setOutfits(data);
      }
    } catch {
      setError("Saved clothes could not be opened. Your original wardrobe is shown.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("wardrobe-v1", JSON.stringify(items));
      localStorage.setItem("outfits-v1", JSON.stringify(outfits));
      localStorage.setItem("wardrobe-photos-dec25", "1");
      setError("");
    } catch {
      setError(
        "Your browser storage is full or unavailable. These changes could not be saved. Try a smaller photo.",
      );
    }
  }, [items, outfits, ready]);
  const visible =
    tab === "all" || tab === "outfits" ? items : items.filter((i) => i.category === tab);
  const focused = visible.find((i) => i.id === focus) ?? visible[0];
  const top = items.find((i) => i.id === slots.topId),
    bottom = items.find((i) => i.id === slots.bottomId);
  function choose(item: Item) {
    setFocus(item.id);
    if (build) {
      if (isTop(item)) setSlots((s) => ({ ...s, topId: item.id }));
      else if (item.category === "pant") setSlots((s) => ({ ...s, bottomId: item.id }));
    }
  }
  function add() {
    setEditing(undefined);
    setItemOpen(true);
  }
  function wear(o: Outfit) {
    const result = wearOutfit(items, outfits, o, new Date().toISOString());
    setItems(result.items);
    setOutfits(result.outfits);
  }
  function requestSuggestions() {
    setSuggestionMessage("");
    suggestionMutation.mutate({ data: { items: items.map(toSuggestionItem) } });
  }
  const canSuggest = ready && items.some(isTop) && items.some((item) => item.category === "pant");
  const panel = build || tab === "outfits";
  return (
    <main className={`wardrobe-app ${panel ? "with-builder" : ""}`}>
      <header className="top-bar">
        <Link to="/" search={{}} className="wordmark">
          {APP_NAME}
        </Link>
        <nav aria-label="Wardrobe categories" className="category-tabs">
          <Link to="/" search={{}} className={tab === "all" ? "active" : ""}>
            ALL <span>({items.length})</span>
          </Link>
          {categories
            .filter((c) => items.some((i) => i.category === c))
            .map((c) => (
              <Link key={c} to="/" search={{ tab: c }} className={tab === c ? "active" : ""}>
                {categoryNames[c]} <span>({items.filter((i) => i.category === c).length})</span>
              </Link>
            ))}
          <Link to="/" search={{ tab: "outfits" }} className={tab === "outfits" ? "active" : ""}>
            OUTFITS <span>({outfits.length})</span>
          </Link>
        </nav>
        <div className="header-actions">
          <button
            className={build ? "toggle active" : "toggle"}
            aria-pressed={build}
            onClick={() => setBuild(!build)}
          >
            BUILD OUTFIT
            <span className="toggle-track">
              <span />
            </span>
          </button>
          <button className="primary" onClick={add}>
            + ADD ITEM
          </button>
        </div>
      </header>
      <div className="wardrobe-body">
        <section className="wardrobe-stage">
          <div className="stage-caption">
            <span>{tab === "outfits" ? "SAVED OUTFITS" : "YOUR WARDROBE"}</span>
            <span>
              {tab === "outfits" ? `${outfits.length} OUTFITS` : `${visible.length} PIECES`}
            </span>
          </div>
          {tab === "outfits" ? (
            <div className="outfit-grid">
              {outfits.length === 0 ? (
                <div className="empty-state">
                  <p>Nothing here yet</p>
                  <button className="secondary" onClick={() => setBuild(true)}>
                    BUILD OUTFIT
                  </button>
                </div>
              ) : (
                outfits.map((o) => (
                  <article className="outfit-card" key={o.id}>
                    <button
                      className="outfit-load"
                      aria-label={`Load ${o.name}`}
                      onClick={() => {
                        setSlots({ topId: o.topId, bottomId: o.bottomId });
                        setBuild(true);
                      }}
                    >
                      <OutfitFigure
                        top={items.find((i) => i.id === o.topId)}
                        bottom={items.find((i) => i.id === o.bottomId)}
                      />
                      <h2>{o.name}</h2>
                    </button>
                    <p>
                      Worn {o.wornCount} {o.wornCount === 1 ? "time" : "times"}
                    </p>
                    <div className="card-actions">
                      <button className="secondary" onClick={() => wear(o)}>
                        WEAR TODAY
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete ${o.name}`}
                        onClick={() => setRemove({ kind: "outfit", id: o.id, name: o.name })}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          ) : visible.length ? (
            <>
              <Rail
                items={visible}
                focusedId={focused?.id ?? ""}
                onFocus={setFocus}
                onChoose={choose}
                build={build}
                selected={[slots.topId, slots.bottomId]}
              />
              {focused && (
                <div className="item-details">
                  <h1>{focused.name}</h1>
                  <p>
                    {[
                      categoryNames[focused.category].replace(/s$/, ""),
                      colorName(focused.color),
                      focused.size,
                      focused.brand,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <div className="detail-actions">
                    <button
                      className="secondary"
                      onClick={() =>
                        setItems((current) =>
                          wearItems(current, [focused.id], new Date().toISOString()),
                        )
                      }
                    >
                      WEAR TODAY
                    </button>
                    <div className="item-icons">
                      <button
                        className="icon-button"
                        aria-label={`Edit ${focused.name}`}
                        onClick={() => {
                          setEditing(focused);
                          setItemOpen(true);
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Favourite ${focused.name}`}
                        aria-pressed={!!focused.favorite}
                        onClick={() =>
                          setItems((current) =>
                            current.map((i) =>
                              i.id === focused.id ? { ...i, favorite: !i.favorite } : i,
                            ),
                          )
                        }
                      >
                        <Heart size={16} fill={focused.favorite ? "currentColor" : "none"} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete ${focused.name}`}
                        onClick={() =>
                          setRemove({ kind: "item", id: focused.id, name: focused.name })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p className="worn-count" aria-live="polite">
                    Worn {focused.wornCount} {focused.wornCount === 1 ? "time" : "times"}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <p>Nothing here yet</p>
              <button className="primary" onClick={add}>
                + ADD ITEM
              </button>
            </div>
          )}
          <footer className="stage-footer">
            <span>
              {tab === "outfits" ? "SELECT AN OUTFIT TO PREVIEW" : "DRAG TO EXPLORE YOUR WARDROBE"}
            </span>
            <span>{APP_NAME.toUpperCase()}</span>
          </footer>
        </section>
        {panel && (
          <aside className="builder-panel" aria-label="Outfit builder">
            <div className="builder-heading">
              <h2>YOUR OUTFIT</h2>
              {tab !== "outfits" && (
                <button
                  className="icon-button"
                  aria-label="Close outfit builder"
                  onClick={() => setBuild(false)}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <OutfitFigure top={top} bottom={bottom} />
            <div className="outfit-names">
              <p>{top?.name ?? "Choose a top"}</p>
              <p>{bottom?.name ?? "Choose a bottom"}</p>
            </div>
            <div className="builder-buttons">
              <button className="secondary" onClick={() => setSlots(shuffleOutfit(items))}>
                SHUFFLE
              </button>
              <button className="secondary" onClick={() => setSlots({ topId: "", bottomId: "" })}>
                CLEAR
              </button>
              <button
                className="primary"
                disabled={!top || !bottom}
                onClick={() => {
                  setOutfitName("");
                  setSaveOpen(true);
                }}
              >
                SAVE OUTFIT
              </button>
            </div>
            <button
              className="secondary suggestion-button"
              disabled={!canSuggest || suggestionMutation.isPending}
              onClick={requestSuggestions}
            >
              {suggestionMutation.isPending ? "SUGGESTING..." : "SUGGEST OUTFITS"}
            </button>
            <div
              className="suggestion-results"
              aria-live="polite"
              aria-busy={suggestionMutation.isPending}
            >
              {suggestionMessage && <p className="suggestion-message">{suggestionMessage}</p>}
              {suggestions.length > 0 && (
                <>
                  <h3>AI SUGGESTIONS</h3>
                  <div className="suggestion-list" data-testid="outfit-suggestions">
                    {suggestions.map((suggestion) => {
                      const active =
                        slots.topId === suggestion.topId && slots.bottomId === suggestion.bottomId;
                      return (
                        <button
                          key={`${suggestion.topId}:${suggestion.bottomId}`}
                          className="suggestion-card"
                          aria-label={`Preview ${suggestion.name}`}
                          aria-pressed={active}
                          onClick={() =>
                            setSlots({ topId: suggestion.topId, bottomId: suggestion.bottomId })
                          }
                        >
                          <span>{suggestion.name}</span>
                          <small>{suggestion.reason}</small>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <p className="builder-hint">
              {tab === "outfits"
                ? "Choose a saved outfit to see it here."
                : "Select a top and a bottom from the rail."}
            </p>
          </aside>
        )}
      </div>
      {error && (
        <p className="storage-error" role="alert">
          {error}
        </p>
      )}
      {ready && (
        <span className="sr-only" data-testid="wardrobe-ready">
          Wardrobe ready
        </span>
      )}
      {itemOpen && (
        <ItemDialog
          key={editing?.id ?? "new"}
          item={editing}
          open={itemOpen}
          onClose={() => setItemOpen(false)}
          onSave={(item) => {
            setItems((current) =>
              editing ? current.map((i) => (i.id === item.id ? item : i)) : [...current, item],
            );
            setFocus(item.id);
            setItemOpen(false);
          }}
        />
      )}
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent className="wardrobe-dialog">
          <DialogTitle>Save outfit</DialogTitle>
          <DialogDescription>Give this combination a name.</DialogDescription>
          <form
            className="item-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!outfitName.trim() || !top || !bottom) return;
              setOutfits((current) => [
                ...current,
                {
                  id: crypto.randomUUID(),
                  name: outfitName.trim(),
                  topId: top.id,
                  bottomId: bottom.id,
                  wornCount: 0,
                },
              ]);
              setSaveOpen(false);
            }}
          >
            <label>
              Outfit name
              <input
                required
                maxLength={100}
                value={outfitName}
                onChange={(e) => setOutfitName(e.target.value)}
              />
            </label>
            <button className="primary" disabled={!outfitName.trim()}>
              SAVE OUTFIT
            </button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!remove}
        onOpenChange={(v) => {
          if (!v) setRemove(null);
        }}
      >
        <DialogContent className="wardrobe-dialog">
          <DialogTitle>Delete {remove?.kind === "item" ? "item" : "outfit"}?</DialogTitle>
          <DialogDescription>
            {remove?.name} will be removed.
            {remove?.kind === "item" ? " Saved outfits will keep an empty slot for this item." : ""}
          </DialogDescription>
          <div className="confirmation-actions">
            <button className="secondary" onClick={() => setRemove(null)}>
              CANCEL
            </button>
            <button
              className="primary"
              onClick={() => {
                if (remove?.kind === "item")
                  setItems((current) => current.filter((i) => i.id !== remove.id));
                else if (remove) setOutfits((current) => current.filter((o) => o.id !== remove.id));
                setRemove(null);
              }}
            >
              DELETE
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
function colorName(hex: string) {
  const names: Record<string, string> = {
    "#cc1822": "Red",
    "#e4e1cf": "Cream",
    "#1855cc": "Blue",
    "#202020": "Black",
    "#252525": "Black",
    "#626b49": "Olive",
    "#99916e": "Khaki",
    "#202438": "Navy",
    "#ffffff": "White",
    "#000000": "Black",
  };
  return names[hex.toLowerCase()] ?? hex.toUpperCase();
}
