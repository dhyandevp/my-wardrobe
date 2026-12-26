"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Pencil, Plus, Shuffle, Trash2, X } from "lucide-react";
import {
  APP_NAME,
  categories,
  categoryNames,
  colorName,
  includeAdditionalItems,
  isTop,
  normalizeSavedItems,
  seedItems,
  shuffleOutfit,
  wearItems,
  wearOutfit,
  type Item,
  type Outfit,
} from "@/data/wardrobe";
import { OutfitFigure } from "./Garment";
import { Rail } from "./Rail";
import { ItemDialog } from "./ItemDialog";
import { LiquidGlassDefs } from "./LiquidGlassDefs";
import { MenuTriggerIcon, WardrobeMenu, type BackdropTheme } from "./WardrobeMenu";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function WardrobeApp() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawTab = searchParams.get("tab") ?? undefined;
  const tab = rawTab === "outfits" || categories.includes(rawTab as never) ? rawTab : "all";

  const [items, setItems] = useState<Item[]>(seedItems);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<BackdropTheme>("sky");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [focus, setFocus] = useState(seedItems[2]?.id ?? seedItems[0]?.id ?? "");
  const [build, setBuild] = useState(false);
  const [slots, setSlots] = useState({ topId: "", bottomId: "" });
  const [editing, setEditing] = useState<Item | undefined>();
  const [itemOpen, setItemOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [remove, setRemove] = useState<{
    kind: "item" | "outfit" | "reset";
    id: string;
    name: string;
  } | null>(null);

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Hydrate persisted wardrobe & theme preference in browser only
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("wardrobe-theme-v1");
      if (savedTheme === "dark" || savedTheme === "studio" || savedTheme === "sky") {
        setTheme(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      } else {
        setTheme("sky");
        document.documentElement.dataset.theme = "sky";
        document.documentElement.classList.remove("dark");
      }

      const saved = localStorage.getItem("wardrobe-v1");
      const looks = localStorage.getItem("outfits-v1");
      if (saved) {
        const data: unknown = JSON.parse(saved);
        if (Array.isArray(data) && data.length > 0) {
          const upgraded = localStorage.getItem("wardrobe-photos-dec25");
          const migrated = upgraded
            ? normalizeSavedItems(data as Item[])
            : includeAdditionalItems(data as Item[]);
          setItems(migrated);
        }
      }
      if (looks) {
        const data: unknown = JSON.parse(looks);
        if (Array.isArray(data)) setOutfits(data as Outfit[]);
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

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("wardrobe-theme-v1", theme);
    } catch {
      // Ignore storage errors for theme preference
    }
  }, [theme, ready]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const visible =
    tab === "all" || tab === "outfits" ? items : items.filter((i) => i.category === tab);
  const focused = visible.find((i) => i.id === focus) ?? visible[0];
  const top = items.find((i) => i.id === slots.topId);
  const bottom = items.find((i) => i.id === slots.bottomId);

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
    setToast(`Logged "${o.name}" for today`);
  }

  function exportWardrobe() {
    const blob = new Blob([JSON.stringify({ items, outfits }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-wardrobe.json";
    a.click();
    URL.revokeObjectURL(url);
    setToast("Exported my-wardrobe.json");
  }

  const panel = build || tab === "outfits";

  return (
    <main className={`wardrobe-app ${panel ? "with-builder" : ""}`}>
      <LiquidGlassDefs />

      {/* Natural atmospheric backdrop (Sky Wildflowers / Botanical Limewash / Obsidian Arcs) */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="backdrop-layer backdrop-sky" />
        <div className="backdrop-layer backdrop-light" />
        <div className="backdrop-layer backdrop-dark" />
        <div className="backdrop-vignette" />
      </div>

      {/* Floating Liquid Glass Top Bar */}
      <header className="top-bar lg-panel-bar">
        <Link href="/" className="wordmark">
          {APP_NAME}
        </Link>

        <nav aria-label="Wardrobe categories" className="category-tabs">
          <Link href="/" className={tab === "all" ? "active" : ""}>
            All <span>{items.length}</span>
          </Link>
          {categories
            .filter((c) => items.some((i) => i.category === c))
            .map((c) => (
              <Link key={c} href={`/?tab=${c}`} className={tab === c ? "active" : ""}>
                {categoryNames[c]} <span>{items.filter((i) => i.category === c).length}</span>
              </Link>
            ))}
          <Link href="/?tab=outfits" className={tab === "outfits" ? "active" : ""}>
            Outfits <span>{outfits.length}</span>
          </Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`lg-toggle-pill ${build ? "active" : ""}`}
            aria-pressed={build}
            onClick={() => setBuild(!build)}
          >
            <span>Build</span>
            <span className={`lg-switch sm ${build ? "on" : ""}`} aria-hidden="true">
              <span className="lg-switch-thumb" />
            </span>
          </button>

          {/* Morphing liquid-glass button cluster inspired by Video 1 */}
          <div className="lg-pill-cluster">
            <button
              ref={menuButtonRef}
              type="button"
              className={`lg-circle-btn ${menuOpen ? "is-open" : ""}`}
              aria-label="Open wardrobe menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MenuTriggerIcon open={menuOpen} />
            </button>
            <button type="button" className="lg-pill-btn-solid add-btn" onClick={add}>
              <Plus size={14} strokeWidth={2} />
              <span>Add</span>
            </button>
          </div>

          <WardrobeMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            itemCount={items.length}
            outfitCount={outfits.length}
            theme={theme}
            onSetTheme={setTheme}
            buildOpen={build}
            onToggleBuild={() => setBuild((prev) => !prev)}
            onAddItem={add}
            onGoOutfits={() => router.push("/?tab=outfits")}
            onExport={exportWardrobe}
            onReset={() =>
              setRemove({
                kind: "reset",
                id: "reset",
                name: "your current changes",
              })
            }
            anchorRef={menuButtonRef}
          />
        </div>
      </header>

      <div className="wardrobe-body">
        <section className="wardrobe-stage">
          <div className="stage-caption">
            <span>{tab === "outfits" ? "SAVED OUTFITS" : "YOUR WARDROBE"}</span>
            <span className="lg-pill caption-pill">
              {tab === "outfits" ? `${outfits.length} OUTFITS` : `${visible.length} PIECES`}
            </span>
          </div>

          {tab === "outfits" ? (
            <div className="outfit-grid">
              {outfits.length === 0 ? (
                <div className="empty-state lg-panel">
                  <p>No saved outfits yet</p>
                  <button
                    type="button"
                    className="lg-pill-btn-solid"
                    onClick={() => setBuild(true)}
                  >
                    Build your first outfit
                  </button>
                </div>
              ) : (
                outfits.map((o) => (
                  <article className="outfit-card lg-panel" key={o.id}>
                    <button
                      type="button"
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
                      <button type="button" className="lg-pill-btn" onClick={() => wear(o)}>
                        Wear today
                      </button>
                      <button
                        type="button"
                        className="lg-circle-btn sm"
                        aria-label={`Delete ${o.name}`}
                        onClick={() => setRemove({ kind: "outfit", id: o.id, name: o.name })}
                      >
                        <Trash2 size={14} />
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
                <div className="item-details lg-details-card">
                  <h1>{focused.name}</h1>
                  <p className="item-meta">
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
                      type="button"
                      className="lg-pill-btn-solid"
                      onClick={() => {
                        setItems((current) =>
                          wearItems(current, [focused.id], new Date().toISOString()),
                        );
                        setToast(`Logged "${focused.name}"`);
                      }}
                    >
                      Wear today
                    </button>
                    <div className="item-icons">
                      <button
                        type="button"
                        className="lg-circle-btn"
                        aria-label={`Edit ${focused.name}`}
                        onClick={() => {
                          setEditing(focused);
                          setItemOpen(true);
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className={`lg-circle-btn ${focused.favorite ? "is-favorited" : ""}`}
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
                        <Heart size={15} fill={focused.favorite ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        className="lg-circle-btn"
                        aria-label={`Delete ${focused.name}`}
                        onClick={() =>
                          setRemove({ kind: "item", id: focused.id, name: focused.name })
                        }
                      >
                        <Trash2 size={14} />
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
            <div className="empty-state lg-panel">
              <p>Nothing here yet</p>
              <button type="button" className="lg-pill-btn-solid" onClick={add}>
                + Add item
              </button>
            </div>
          )}

          <footer className="stage-footer">
            <span>
              {tab === "outfits" ? "SELECT AN OUTFIT TO PREVIEW" : "DRAG OR SCROLL TO EXPLORE"}
            </span>
            <span>{APP_NAME.toUpperCase()}</span>
          </footer>
        </section>

        {/* Frosted Split Glass Outfit Builder Panel (inspired by Video 2) */}
        {panel && (
          <aside className="builder-panel lg-panel" aria-label="Outfit builder">
            <div className="builder-heading">
              <h2>Your outfit</h2>
              {tab !== "outfits" && (
                <button
                  type="button"
                  className="lg-circle-btn sm"
                  aria-label="Close outfit builder"
                  onClick={() => setBuild(false)}
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <OutfitFigure top={top} bottom={bottom} />
            <div className="outfit-names">
              <p>{top?.name ?? "Choose a top"}</p>
              <p>{bottom?.name ?? "Choose a bottom"}</p>
            </div>
            <div className="builder-buttons">
              <button
                type="button"
                className="lg-pill-btn"
                onClick={() => setSlots(shuffleOutfit(items))}
              >
                <Shuffle size={13} />
                <span>Shuffle</span>
              </button>
              <button
                type="button"
                className="lg-pill-btn"
                onClick={() => setSlots({ topId: "", bottomId: "" })}
              >
                Clear
              </button>
              <button
                type="button"
                className="lg-pill-btn-solid"
                disabled={!top || !bottom}
                onClick={() => {
                  setOutfitName("");
                  setSaveOpen(true);
                }}
              >
                Save outfit
              </button>
            </div>
            <p className="builder-hint">
              {tab === "outfits"
                ? "Choose a saved outfit to preview it here."
                : "Tap a top and a bottom on the rail."}
            </p>
          </aside>
        )}
      </div>

      {toast && (
        <div className="lg-toast lg-panel" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {error && (
        <p className="storage-error lg-panel" role="alert">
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
            setToast(editing ? `Updated "${item.name}"` : `Added "${item.name}"`);
          }}
        />
      )}

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent className="wardrobe-dialog lg-panel">
          <DialogTitle>Save outfit</DialogTitle>
          <DialogDescription>Give this combination a name.</DialogDescription>
          <form
            className="item-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!outfitName.trim() || !top || !bottom) return;
              const trimmed = outfitName.trim();
              setOutfits((current) => [
                ...current,
                {
                  id: crypto.randomUUID(),
                  name: trimmed,
                  topId: top.id,
                  bottomId: bottom.id,
                  wornCount: 0,
                },
              ]);
              setSaveOpen(false);
              setToast(`Saved "${trimmed}"`);
            }}
          >
            <label>
              Outfit name
              <input
                required
                maxLength={100}
                value={outfitName}
                onChange={(e) => setOutfitName(e.target.value)}
                placeholder="e.g. Weekend Classic"
              />
            </label>
            <div className="dialog-submit-row">
              <button type="button" className="lg-pill-btn" onClick={() => setSaveOpen(false)}>
                Cancel
              </button>
              <button className="lg-pill-btn-solid" disabled={!outfitName.trim()} type="submit">
                Save outfit
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!remove}
        onOpenChange={(v) => {
          if (!v) setRemove(null);
        }}
      >
        <DialogContent className="wardrobe-dialog lg-panel">
          <DialogTitle>
            {remove?.kind === "reset"
              ? "Restore original wardrobe?"
              : `Delete ${remove?.kind === "item" ? "item" : "outfit"}?`}
          </DialogTitle>
          <DialogDescription>
            {remove?.kind === "reset"
              ? "This restores the 11 studio wardrobe pieces and clears saved outfits."
              : `${remove?.name} will be removed.${
                  remove?.kind === "item"
                    ? " Saved outfits will keep an empty slot for this item."
                    : ""
                }`}
          </DialogDescription>
          <div className="confirmation-actions">
            <button type="button" className="lg-pill-btn" onClick={() => setRemove(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="lg-pill-btn-solid"
              onClick={() => {
                if (remove?.kind === "reset") {
                  setItems(seedItems);
                  setOutfits([]);
                  setSlots({ topId: "", bottomId: "" });
                  setFocus(seedItems[2]?.id ?? seedItems[0]?.id ?? "");
                  setToast("Restored original wardrobe");
                } else if (remove?.kind === "item") {
                  setItems((current) => current.filter((i) => i.id !== remove.id));
                  setToast(`Removed "${remove.name}"`);
                } else if (remove) {
                  setOutfits((current) => current.filter((o) => o.id !== remove.id));
                  setToast(`Removed "${remove.name}"`);
                }
                setRemove(null);
              }}
            >
              {remove?.kind === "reset" ? "Restore" : "Delete"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
