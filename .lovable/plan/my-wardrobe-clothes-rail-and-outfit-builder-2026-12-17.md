# My Wardrobe: clothes rail and outfit builder

This project has no app yet, so the wardrobe and the outfit builder are built together in one pass.

## What you get

A single page called "My Wardrobe" (the name lives in one constant) showing your nine photographed clothes hanging on a rail, in the bright, quiet gallery style of your reference screenshot, plus an outfit builder on top of it.

## Your clothes

Each photo is cut out from the bedsheet, straightened so it hangs upright, and placed on the rail. Names and colours are taken from what the photos show; you can rename anything in the app.

| # | Name | Category | Colour |
|---|------|----------|--------|
| 1 | Striped ringer tee | tshirt | cream |
| 2 | Blue France jersey | tshirt | blue |
| 3 | Black polo | shirt | black |
| 4 | Black tee with red trim | tshirt | black |
| 5 | Black Under Armour track pants | pant | black |
| 6 | Olive Under Armour track pants | pant | olive |
| 7 | Black Adidas stripe track pants | pant | black |
| 8 | Khaki Under Armour track pants | pant | khaki |
| 9 | Navy Under Armour track pants | pant | navy |

Items 6 and 8 look very similar and may be the same pair in different light. They are kept as two items unless you say otherwise. No other items are added.

## Wardrobe page

- Top bar, 48px, white with a thin grey bottom line: wordmark on the left, centred tabs (ALL, T-SHIRTS, SHIRTS, PANTS, each with its real count, then OUTFITS), and on the right the BUILD OUTFIT toggle and the black "+ ADD ITEM" button. On a 390px screen the tabs scroll sideways inside the bar.
- Stage on flat #F2F2F2: a thin rail with end brackets, wire hangers for tops, clip hangers for pants, a small random vertical offset per item, and a soft elliptical floor shadow.
- Items show their photo when they have one; otherwise a drawn shape (t-shirt, hoodie, shirt, jacket, pants) in the item's colour with fold lines and a soft shadow. Hovering sways the item slightly.
- Rail movement: drag or swipe, mouse wheel, snap to centre, arrow keys, and two chevron buttons bottom right. The centred item is larger and fully opaque; the others are smaller and slightly faded. About 3 items visible on mobile, about 6 on desktop.
- Under the rail: the focused item's name, a grey detail line that skips missing fields, WEAR TODAY with "Worn N times", and edit, favourite and delete (with confirmation) buttons.
- Add/Edit dialog: Name (required), Category, Colour (picker plus hex field), Size, Brand, Notes, and optional Photo (resized to 600px).
- Empty tab: "Nothing here yet" and the add button.
- Style: Inter Tight 400/500, text #111 and #6B6B6B, rectangular buttons with 2px radius, black primary, outlined secondary, no gradients, no accent colour, visible focus rings, labels on icon buttons, page title "My Wardrobe" and a hanger favicon.

## Outfit builder

- BUILD OUTFIT toggle in the top bar. While on, clicking a t-shirt, hoodie, shirt or jacket fills the TOP slot; clicking a pant fills the BOTTOM slot. Items in "other" do nothing.
- Preview panel: a strip along the bottom on mobile, a column on the right on desktop. The top sits above the bottom as one figure, overlapping the waist by about 12%. Empty slots show a thin dashed outline labelled TOP or BOTTOM.
- SHUFFLE picks a random top and bottom from the items in the current tab's wardrobe, CLEAR empties both slots, SAVE OUTFIT asks for a name and saves it.
- OUTFITS tab: small cards with a mini preview, the name and how many times the outfit was worn. Clicking a card loads it into the preview. Each card has WEAR TODAY, which adds one to the worn count of both items and of the outfit, and a delete button.
- If an item in a saved outfit is later deleted, its slot shows as empty on the card.

## Checks before handing over

- 390px width: no sideways page scroll, only the rail and tab strip scroll.
- Desktop: about six items visible, preview on the right.
- Add, edit, delete, wear, favourite, shuffle, save, load and delete outfit all work and survive a reload.
- Small tests for the two counting rules: WEAR TODAY on an item, and WEAR TODAY on an outfit adding one to both items.

## Technical details

- Scaffold a web app (React, TypeScript, Tailwind, shadcn/ui). No backend, sign-in or outside services; nothing added beyond what the scaffold ships with.
- `src/data/wardrobe.ts`: `APP_NAME`, the `Category` and `Item` types exactly as specified, and the nine seed items.
- Items persist in localStorage `wardrobe-v1`, seeded from that file on first load. Outfits persist in `outfits-v1` as `{ id, name, topId, bottomId, wornCount }`, a separate record so `Item` is unchanged.
- Seed photos: the nine cutouts are produced once with image editing (background removed, rotated upright, transparent PNG) and hosted as app assets; the seed `image` field holds that address rather than a long inline data URL. Photos uploaded in the dialog are stored as data URLs as specified.
- Rail: native horizontal scroll with scroll-snap; the focused item is whichever is nearest the centre on scroll. Wheel is mapped to horizontal scroll, drag uses pointer events.
- Garment shapes and hangers are inline SVG, reused at small size in the outfit preview and outfit cards.
