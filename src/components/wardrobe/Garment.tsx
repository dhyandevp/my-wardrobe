"use client";

import type { Item } from "@/data/wardrobe";

export function Garment({ item, priority = false }: { item: Item; priority?: boolean }) {
  if (item.image) {
    return (
      <img
        className="garment-photo"
        src={item.image}
        alt={item.name}
        width={600}
        height={800}
        fetchPriority={priority ? "high" : "auto"}
        loading="eager"
        decoding="async"
        draggable={false}
      />
    );
  }
  const pants = item.category === "pant";
  return (
    <svg className="garment-shape" viewBox="0 0 240 300" role="img" aria-label={item.name}>
      <path
        fill={item.color}
        stroke="black"
        strokeOpacity=".12"
        d={
          pants
            ? "M60 12H180L196 288H135L120 104L105 288H44Z"
            : "M76 30L40 44L6 100L47 123L62 96V276H178V96L193 123L234 100L200 44L164 30Q120 58 76 30Z"
        }
      />
      <g fill="none" stroke="black" strokeOpacity=".12" strokeWidth="2">
        {pants ? (
          <path d="M65 26H178M120 27V104M76 70L65 266M164 70L175 266" />
        ) : (
          <>
            <path d="M77 32Q120 79 163 32M76 112L85 248M163 120L155 255" />
            {item.category === "shirt" || item.category === "jacket" ? (
              <path d="M120 57V275M77 32L102 68L120 50L138 68L163 32" />
            ) : null}
            {item.category === "hoodie" ? (
              <path d="M82 35Q78 0 120 5Q162 0 158 35M84 229H156L150 192H90Z" />
            ) : null}
          </>
        )}
      </g>
    </svg>
  );
}

export function Hanger({ pants }: { pants: boolean }) {
  return (
    <svg className="hanger" viewBox="0 0 240 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M120 21V15C120 4 138 4 138 14C138 20 127 22 120 29V39" />
        {pants ? (
          <>
            <path d="M120 39L48 61H192L120 39M60 61V79M180 61V79" />
            <path strokeWidth="5" d="M60 71V82M180 71V82" />
          </>
        ) : (
          <path d="M120 39L18 81Q16 85 25 85H215Q224 85 222 81L120 39" />
        )}
      </g>
    </svg>
  );
}

export function OutfitFigure({
  top,
  bottom,
}: {
  top: Item | undefined;
  bottom: Item | undefined;
}) {
  return (
    <div className="outfit-figure">
      <div className={`outfit-top ${top ? "" : "empty-slot"}`}>
        {top ? <Garment item={top} /> : <span>TOP</span>}
      </div>
      <div className={`outfit-bottom ${bottom ? "" : "empty-slot"}`}>
        {bottom ? <Garment item={bottom} /> : <span>BOTTOM</span>}
      </div>
    </div>
  );
}
