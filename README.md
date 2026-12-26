# My Wardrobe

A calm, liquid-glass digital wardrobe and outfit builder. Browse your clothes on a tactile hanging rail, mix tops and bottoms into saved outfits, track what you wear, and switch smoothly between **Meadow** (Swaledale Valley) and **Alpine** (Parc national des Pyrénées) backdrops.

## Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (strict)
- **Styling:** Tailwind CSS v4 + custom Liquid Glass CSS & SVG optical refraction filters
- **UI Primitives:** Radix UI
- **Hosting:** Cloudflare Workers via `@opennextjs/cloudflare` (deployed through GitHub + Cloudflare Workers Builds)
- **Testing:** Vitest + Testing Library

## Local development

Requires Node.js 20+ (22 recommended) and Bun.

```sh
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `bun run dev` — start the Next.js development server
- `bun run build` — build the production Next.js app
- `bun run preview` — build for Cloudflare Workers via OpenNext and preview locally
- `bun run lint` — run ESLint
- `bun run typecheck` — run TypeScript strict checking
- `bun run test` — run unit tests with Vitest

## Environment variables

Copy `.env.example` if you want to override defaults locally:

- `NEXT_PUBLIC_SITE_URL` *(optional, BUILD)* — canonical base URL used for SEO metadata, Open Graph tags, `robots.txt`, and `sitemap.xml` (defaults to `https://my-wardrobe.dhyandev.sbs`).

## Deployment

Production builds run automatically via **Cloudflare Workers Builds** connected to the `main` branch of this repository.

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

Every wardrobe item image is bundled statically inside `public/garments/` and served directly from Cloudflare edge assets. User edits, wear counts, favorites, saved outfits, and theme preference are persisted privately in browser `localStorage`.
