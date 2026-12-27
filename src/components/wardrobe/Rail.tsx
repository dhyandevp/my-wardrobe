"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Item } from "@/data/wardrobe";
import { Garment, Hanger } from "./Garment";

export function Rail({
  items,
  focusedId,
  onFocus,
  onChoose,
  build,
  selected,
}: {
  items: Item[];
  focusedId: string;
  onFocus: (id: string) => void;
  onChoose: (item: Item) => void;
  build: boolean;
  selected: string[];
}) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, scroll: 0, active: false, moved: false });
  const itemIdsKey = items.map((i) => i.id).join(",");

  function center(index: number) {
    const el = rail.current;
    const child = el?.children[index] as HTMLElement | undefined;
    if (el && child) {
      el.scrollTo({
        left: child.offsetLeft + child.offsetWidth / 2 - el.clientWidth / 2,
        behavior: "smooth",
      });
    }
  }

  function nearest() {
    const el = rail.current;
    if (!el) return;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - el.scrollLeft - el.clientWidth / 2);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    const item = items[best];
    if (item) onFocus(item.id);
  }

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const existingIndex = items.findIndex((i) => i.id === focusedId);
    const initialIndex = existingIndex >= 0 ? existingIndex : Math.min(2, items.length - 1);
    const child = el.children[initialIndex] as HTMLElement | undefined;
    const initial = items[initialIndex];
    if (initial) onFocus(initial.id);
    if (child) el.scrollLeft = child.offsetLeft + child.offsetWidth / 2 - el.clientWidth / 2;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemIdsKey]);

  const move = (dir: number) =>
    center(
      Math.max(0, Math.min(items.length - 1, items.findIndex((i) => i.id === focusedId) + dir)),
    );

  const focusedIdx = Math.max(
    0,
    items.findIndex((i) => i.id === focusedId),
  );

  return (
    <div className="rail-area">
      <div className="rail-line" aria-hidden="true" />
      <div
        className="rail-scroll"
        ref={rail}
        role="region"
        aria-label="Clothes rail"
        tabIndex={0}
        onScroll={nearest}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") {
            drag.current = {
              x: e.clientX,
              scroll: e.currentTarget.scrollLeft,
              active: true,
              moved: false,
            };
          }
        }}
        onPointerMove={(e) => {
          if (drag.current.active) {
            const delta = e.clientX - drag.current.x;
            if (Math.abs(delta) > 5) {
              drag.current.moved = true;
              e.currentTarget.classList.add("dragging");
              e.currentTarget.scrollLeft = drag.current.scroll - delta;
            }
          }
        }}
        onPointerUp={(e) => {
          drag.current.active = false;
          e.currentTarget.classList.remove("dragging");
        }}
        onPointerLeave={(e) => {
          drag.current.active = false;
          e.currentTarget.classList.remove("dragging");
        }}
      >
        {items.map((item, i) => (
          <div className={`rail-item ${focusedId === item.id ? "focused" : ""}`} key={item.id}>
            <button
              type="button"
              aria-label={`Select ${item.name}`}
              aria-pressed={build ? selected.includes(item.id) : focusedId === item.id}
              className="garment-button"
              style={{ marginTop: `${((i * 7) % 15) - 7}px` }}
              onClick={() => {
                if (drag.current.moved) {
                  drag.current.moved = false;
                  return;
                }
                onChoose(item);
                center(i);
              }}
            >
              <Hanger pants={item.category === "pant"} />
              <div className={`hanging-garment ${item.category === "pant" ? "pants" : ""}`}>
                <Garment item={item} priority={focusedId === item.id} />
              </div>
              {build && selected.includes(item.id) && (
                <span className="selected-label lg-pill">
                  {item.category === "pant" ? "BOTTOM" : "TOP"}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>
      <div className="floor-shadow" aria-hidden="true" />
      <div className="rail-controls">
        <span className="rail-counter lg-pill" aria-live="polite">
          {String(focusedIdx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          className="lg-circle-btn"
          aria-label="Previous item"
          disabled={focusedId === items[0]?.id}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          className="lg-circle-btn"
          aria-label="Next item"
          disabled={focusedId === items.at(-1)?.id}
          onClick={() => move(1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
