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
  const focusedRef = useRef(focusedId);
  focusedRef.current = focusedId;
  const onFocusRef = useRef(onFocus);
  onFocusRef.current = onFocus;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const centersRef = useRef<number[]>([]);
  const scrollRafRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);
  const itemIdsKey = items.map((i) => i.id).join(",");

  function measureCenters() {
    const el = rail.current;
    if (!el) return;
    const halfViewport = el.clientWidth / 2;
    centersRef.current = Array.from(el.children).map((child) => {
      const c = child as HTMLElement;
      return c.offsetLeft + c.offsetWidth / 2 - halfViewport;
    });
  }

  function center(index: number) {
    const el = rail.current;
    if (!el) return;
    if (centersRef.current.length !== itemsRef.current.length) measureCenters();
    const targetLeft = centersRef.current[index];
    if (targetLeft !== undefined) {
      el.scrollTo({
        left: targetLeft,
        behavior: "smooth",
      });
    }
  }

  function syncNearestFromScroll() {
    scrollRafRef.current = null;
    const el = rail.current;
    if (!el) return;
    const list = itemsRef.current;
    if (centersRef.current.length !== list.length) measureCenters();
    const currentScroll = el.scrollLeft;
    let best = 0;
    let dist = Infinity;
    const centers = centersRef.current;
    for (let i = 0; i < centers.length; i++) {
      const c = centers[i];
      if (c === undefined) continue;
      const d = Math.abs(c - currentScroll);
      if (d < dist) {
        dist = d;
        best = i;
      }
    }
    const item = list[best];
    if (item && item.id !== focusedRef.current) {
      onFocusRef.current(item.id);
    }
  }

  function handleScroll() {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(syncNearestFromScroll);
  }

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    measureCenters();
    const existingIndex = items.findIndex((i) => i.id === focusedRef.current);
    const initialIndex = existingIndex >= 0 ? existingIndex : Math.min(2, items.length - 1);
    const initial = items[initialIndex];
    if (initial && initial.id !== focusedRef.current) onFocusRef.current(initial.id);
    const targetLeft = centersRef.current[initialIndex];
    if (targetLeft !== undefined) {
      el.scrollLeft = targetLeft;
    }

    const onResize = () => measureCenters();
    window.addEventListener("resize", onResize, { passive: true });

    const onWheel = (e: WheelEvent) => {
      // Translate vertical wheel / mouse wheel into smooth horizontal rail scrolling
      // while temporarily suspending scroll-snap so small wheel ticks never snap back.
      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;
      e.preventDefault();
      const px = e.deltaMode === 1 ? delta * 36 : e.deltaMode === 2 ? delta * 300 : delta;
      el.classList.add("wheel-scrolling");
      el.scrollLeft += px;
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        el.classList.remove("wheel-scrolling");
      }, 150);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("resize", onResize);
      el.removeEventListener("wheel", onWheel);
      if (scrollRafRef.current !== null) window.cancelAnimationFrame(scrollRafRef.current);
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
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
        onScroll={handleScroll}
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
            if (Math.abs(delta) > 4) {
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
