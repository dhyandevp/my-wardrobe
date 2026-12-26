"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  Layers,
  Mountain,
  Plus,
  RotateCcw,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from "lucide-react";

export type BackdropTheme = "meadow" | "alpine";

interface WardrobeMenuProps {
  open: boolean;
  onClose: () => void;
  itemCount: number;
  outfitCount: number;
  theme: BackdropTheme;
  onSetTheme: (theme: BackdropTheme) => void;
  buildOpen: boolean;
  onToggleBuild: () => void;
  onAddItem: () => void;
  onGoOutfits: () => void;
  onExport: () => void;
  onReset: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Floating Liquid Glass dropdown menu with detached header pill,
 * crystal beveled refraction, gliding glass hover pill, and a clean
 * 2-scene switcher between Meadow (Swaledale Valley) and Alpine (Pyrenees).
 */
export function WardrobeMenu({
  open,
  onClose,
  itemCount,
  outfitCount,
  theme,
  onSetTheme,
  buildOpen,
  onToggleBuild,
  onAddItem,
  onGoOutfits,
  onExport,
  onReset,
  anchorRef,
}: WardrobeMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [pillStyle, setPillStyle] = useState<{ top: number; height: number; opacity: number }>({
    top: 8,
    height: 44,
    opacity: 0,
  });

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        (!anchorRef.current || !anchorRef.current.contains(target))
      ) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, onClose, anchorRef]);

  useEffect(() => {
    if (hoveredIdx === null) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const row = rowRefs.current[hoveredIdx];
    if (row) {
      setPillStyle({
        top: row.offsetTop,
        height: row.offsetHeight,
        opacity: 1,
      });
    }
  }, [hoveredIdx]);

  if (!open) return null;

  const setRowRef = (idx: number) => (el: HTMLButtonElement | null) => {
    rowRefs.current[idx] = el;
  };

  return (
    <div className="lg-menu-popover" ref={menuRef} role="menu" aria-label="Wardrobe menu">
      <div className="lg-menu-header">
        <div className="lg-menu-avatar" aria-hidden="true">
          <Shirt size={18} strokeWidth={1.6} />
        </div>
        <div className="lg-menu-meta">
          <div className="lg-menu-title-row">
            <span className="lg-menu-name">My Wardrobe</span>
            <span className="lg-pro-badge">{itemCount} PCS</span>
          </div>
          <span className="lg-menu-sub">
            {outfitCount} saved {outfitCount === 1 ? "outfit" : "outfits"} · Local &amp; private
          </span>
        </div>
      </div>

      <div className="lg-menu-body" onMouseLeave={() => setHoveredIdx(null)}>
        <div className="lg-menu-refract-layer" aria-hidden="true" />
        <div className="lg-menu-list">
          <div
            className="lg-menu-hover-pill"
            aria-hidden="true"
            style={{
              transform: `translateY(${pillStyle.top}px)`,
              height: `${pillStyle.height}px`,
              opacity: pillStyle.opacity,
            }}
          />

          <button
            ref={setRowRef(0)}
            type="button"
            role="menuitem"
            className="lg-menu-row"
            onMouseEnter={() => setHoveredIdx(0)}
            onFocus={() => setHoveredIdx(0)}
            onClick={() => {
              onClose();
              onAddItem();
            }}
          >
            <Plus size={16} strokeWidth={1.7} />
            <span>Add New Item</span>
          </button>

          <button
            ref={setRowRef(1)}
            type="button"
            role="menuitemcheckbox"
            aria-checked={theme === "alpine"}
            className="lg-menu-row"
            onMouseEnter={() => setHoveredIdx(1)}
            onFocus={() => setHoveredIdx(1)}
            onClick={() => onSetTheme(theme === "alpine" ? "meadow" : "alpine")}
          >
            {theme === "alpine" ? (
              <Mountain size={16} strokeWidth={1.7} />
            ) : (
              <Sun size={16} strokeWidth={1.7} />
            )}
            <span>{theme === "alpine" ? "Alpine Valley" : "Meadow Valley"}</span>
            <span className={`lg-switch ${theme === "alpine" ? "on" : ""}`} aria-hidden="true">
              <span className="lg-switch-thumb" />
            </span>
          </button>

          <div className="lg-theme-segmented two-col" role="group" aria-label="Backdrop style">
            <button
              type="button"
              className={`lg-theme-chip ${theme === "meadow" ? "active" : ""}`}
              aria-pressed={theme === "meadow"}
              onClick={() => onSetTheme("meadow")}
            >
              Meadow
            </button>
            <button
              type="button"
              className={`lg-theme-chip ${theme === "alpine" ? "active" : ""}`}
              aria-pressed={theme === "alpine"}
              onClick={() => onSetTheme("alpine")}
            >
              Alpine
            </button>
          </div>

          <button
            ref={setRowRef(2)}
            type="button"
            role="menuitemcheckbox"
            aria-checked={buildOpen}
            className="lg-menu-row"
            onMouseEnter={() => setHoveredIdx(2)}
            onFocus={() => setHoveredIdx(2)}
            onClick={() => {
              onToggleBuild();
              onClose();
            }}
          >
            <Sparkles size={16} strokeWidth={1.7} />
            <span>Outfit Builder</span>
            <span className={`lg-switch ${buildOpen ? "on" : ""}`} aria-hidden="true">
              <span className="lg-switch-thumb" />
            </span>
          </button>

          <button
            ref={setRowRef(3)}
            type="button"
            role="menuitem"
            className="lg-menu-row"
            onMouseEnter={() => setHoveredIdx(3)}
            onFocus={() => setHoveredIdx(3)}
            onClick={() => {
              onGoOutfits();
              onClose();
            }}
          >
            <Layers size={16} strokeWidth={1.7} />
            <span>Saved Outfits</span>
          </button>

          <button
            ref={setRowRef(4)}
            type="button"
            role="menuitem"
            className="lg-menu-row"
            onMouseEnter={() => setHoveredIdx(4)}
            onFocus={() => setHoveredIdx(4)}
            onClick={() => {
              onExport();
              onClose();
            }}
          >
            <Download size={16} strokeWidth={1.7} />
            <span>Export Wardrobe</span>
          </button>

          <button
            ref={setRowRef(5)}
            type="button"
            role="menuitem"
            className="lg-menu-row lg-menu-row-subtle"
            onMouseEnter={() => setHoveredIdx(5)}
            onFocus={() => setHoveredIdx(5)}
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            <RotateCcw size={16} strokeWidth={1.7} />
            <span>Restore Original Rail</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MenuTriggerIcon({ open }: { open: boolean }) {
  return (
    <SlidersHorizontal
      size={15}
      strokeWidth={1.8}
      style={{
        transform: open ? "rotate(90deg)" : "rotate(0deg)",
        transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    />
  );
}
