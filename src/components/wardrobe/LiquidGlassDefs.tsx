"use client";

/**
 * Real SVG optical filters for Liquid Glass refraction, chromatic prism dispersion,
 * and smooth gelatinous pill morphing.
 *
 * Uses a mathematically generated convex rounded-rectangle displacement map
 * (/images/lg-bevel-map.png) where the center stays flat & readable while the outer
 * curved bezel refracts Red, Green, and Blue channels at slightly different indices
 * of refraction (matching real optical glass & the user's reference video).
 */
export function LiquidGlassDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{
        position: "absolute",
        width: 0,
        height: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <defs>
        {/* Convex bevel liquid-glass refraction + RGB chromatic edge dispersion */}
        <filter
          id="lg-refract-menu"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href="/images/lg-bevel-map.png"
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="bevelMap"
          />
          {/* Red channel (strongest index shift) */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="bevelMap"
            scale="38"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="chanR"
          />
          {/* Green channel */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="bevelMap"
            scale="30"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="chanG"
          />
          {/* Blue channel */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="bevelMap"
            scale="22"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="chanB"
          />
          <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
          <feBlend in="rg" in2="chanB" mode="screen" result="prism" />
          <feColorMatrix in="prism" type="saturate" values="1.18" />
        </filter>

        {/* Gentler optical bevel refraction for top bar & side panels */}
        <filter
          id="lg-refract-soft"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href="/images/lg-bevel-map.png"
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="softMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softMap"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Smooth gooey metaball threshold for morphing pill clusters */}
        <filter id="lg-gooey">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}
