export const APP_NAME = "My Wardrobe";

export type Category = "tshirt" | "pant" | "hoodie" | "shirt" | "jacket" | "other";

export interface Item {
  id: string;
  name: string;
  category: Category;
  color: string;
  size?: string;
  brand?: string;
  notes?: string;
  image?: string;
  wornCount: number;
  lastWorn?: string;
  favorite?: boolean;
}

export interface Outfit {
  id: string;
  name: string;
  topId: string;
  bottomId: string;
  wornCount: number;
}

export const categoryNames: Record<Category, string> = {
  tshirt: "T-shirts",
  shirt: "Shirts",
  hoodie: "Knits",
  jacket: "Outerwear",
  pant: "Trousers",
  other: "Other",
};

export const categories = Object.keys(categoryNames) as Category[];

export const isTop = (item: Item) =>
  ["tshirt", "hoodie", "shirt", "jacket"].includes(item.category);

export const seedItems: Item[] = [
  // T-shirts (5)
  {
    id: "white-supima-tee",
    name: "White Sea Island Cotton Tee",
    category: "tshirt",
    color: "#f6f5f1",
    size: "M",
    brand: "Sunspel",
    notes: "Heavyweight long-staple cotton essential.",
    image: "/garments/white-supima-tee.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "charcoal-merino-tee",
    name: "Charcoal Merino Knit Tee",
    category: "tshirt",
    color: "#36383b",
    size: "M",
    brand: "Brunello Cucinelli",
    notes: "Extra-fine gauge merino with ribbed trim.",
    image: "/garments/charcoal-merino-tee.png",
    wornCount: 0,
  },
  {
    id: "navy-heavy-tee",
    name: "Midnight Heavyweight Tee",
    category: "tshirt",
    color: "#1c2336",
    size: "M",
    brand: "The Row",
    notes: "Structured boxy drape in deep midnight navy.",
    image: "/garments/navy-heavy-tee.png",
    wornCount: 0,
  },
  {
    id: "espresso-rib-tee",
    name: "Espresso Ribbed Crew Tee",
    category: "tshirt",
    color: "#3c2d25",
    size: "M",
    brand: "Zegna",
    notes: "Warm espresso cotton-silk knit jersey.",
    image: "/garments/espresso-rib-tee.png",
    wornCount: 0,
  },
  {
    id: "black-supima-tee",
    name: "Jet Black Sea Island Tee",
    category: "tshirt",
    color: "#1b1c1e",
    size: "M",
    brand: "Sunspel",
    notes: "Timeless matte-black luxury base layer.",
    image: "/garments/black-supima-tee.png",
    wornCount: 0,
    favorite: true,
  },

  // Shirts & Knit Polos (6)
  {
    id: "white-poplin-shirt",
    name: "Crisp White Oxford Shirt",
    category: "shirt",
    color: "#fafaf8",
    size: "M",
    brand: "Turnbull & Asser",
    notes: "Mother-of-pearl buttons, structured spread collar.",
    image: "/garments/white-poplin-shirt.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "sky-linen-shirt",
    name: "Sky Blue Irish Linen Shirt",
    category: "shirt",
    color: "#9ec0dc",
    size: "M",
    brand: "Loro Piana",
    notes: "Breathable washed coastal linen.",
    image: "/garments/sky-linen-shirt.png",
    wornCount: 0,
  },
  {
    id: "oatmeal-linen-shirt",
    name: "Oatmeal Washed Linen Shirt",
    category: "shirt",
    color: "#dfd7c8",
    size: "M",
    brand: "Loro Piana",
    notes: "Warm natural ecru-sand Riviera linen.",
    image: "/garments/oatmeal-linen-shirt.png",
    wornCount: 0,
  },
  {
    id: "olive-linen-shirt",
    name: "Sage Olive Linen Shirt",
    category: "shirt",
    color: "#707a62",
    size: "M",
    brand: "Brunello Cucinelli",
    notes: "Soft washed sage linen for smart casual days.",
    image: "/garments/olive-linen-shirt.png",
    wornCount: 0,
  },
  {
    id: "ivory-cashmere-polo",
    name: "Ivory Cashmere Knit Polo",
    category: "shirt",
    color: "#ece7dc",
    size: "M",
    brand: "Brunello Cucinelli",
    notes: "Open Johnny collar, brushed cashmere finish.",
    image: "/garments/ivory-cashmere-polo.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "black-silk-polo",
    name: "Black Silk-Cotton Polo",
    category: "shirt",
    color: "#1b1c1e",
    size: "M",
    brand: "Tom Ford",
    notes: "Fine lustrous evening knit polo.",
    image: "/garments/black-silk-polo.png",
    wornCount: 0,
    favorite: true,
  },

  // Outerwear & Tailoring (4)
  {
    id: "camel-wool-overcoat",
    name: "Camel Double-Faced Overcoat",
    category: "jacket",
    color: "#b28d64",
    size: "40",
    brand: "Loro Piana",
    notes: "Hand-finished double-faced cashmere wool.",
    image: "/garments/camel-wool-overcoat.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "charcoal-overcoat",
    name: "Charcoal Double-Faced Overcoat",
    category: "jacket",
    color: "#383a3e",
    size: "40",
    brand: "Zegna",
    notes: "Architectural tailored charcoal cashmere coat.",
    image: "/garments/charcoal-overcoat.png",
    wornCount: 0,
  },
  {
    id: "navy-tailored-blazer",
    name: "Navy Wool-Cashmere Blazer",
    category: "jacket",
    color: "#1a2234",
    size: "40",
    brand: "Tom Ford",
    notes: "Single-breasted tailoring with horn buttons.",
    image: "/garments/navy-tailored-blazer.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "espresso-tailored-blazer",
    name: "Espresso Cashmere Blazer",
    category: "jacket",
    color: "#563e30",
    size: "40",
    brand: "Brunello Cucinelli",
    notes: "Rich espresso unstructured tailored jacket.",
    image: "/garments/espresso-tailored-blazer.png",
    wornCount: 0,
    favorite: true,
  },

  // Trousers (5)
  {
    id: "charcoal-flannel-trousers",
    name: "Charcoal Wool Trousers",
    category: "pant",
    color: "#3e4044",
    size: "32",
    brand: "Brunello Cucinelli",
    notes: "Fine virgin wool drape with pressed front crease.",
    image: "/garments/charcoal-flannel-trousers.png",
    wornCount: 0,
    favorite: true,
  },
  {
    id: "sand-pleated-chinos",
    name: "Sand Cotton Trousers",
    category: "pant",
    color: "#c6b69c",
    size: "32",
    brand: "Incotex",
    notes: "Tailored garment-dyed sand twill.",
    image: "/garments/sand-pleated-chinos.png",
    wornCount: 0,
  },
  {
    id: "navy-tailored-trousers",
    name: "Navy Tropical Wool Trousers",
    category: "pant",
    color: "#222a40",
    size: "32",
    brand: "Zegna",
    notes: "Breathable crease-resistant high-twist wool.",
    image: "/garments/navy-tailored-trousers.png",
    wornCount: 0,
  },
  {
    id: "ecru-linen-trousers",
    name: "Ecru Linen Trousers",
    category: "pant",
    color: "#e8e2d4",
    size: "32",
    brand: "Loro Piana",
    notes: "Relaxed ivory coastal linen drape.",
    image: "/garments/ecru-linen-trousers.png",
    wornCount: 0,
  },
  {
    id: "raw-indigo-denim",
    name: "Indigo Tailored Trousers",
    category: "pant",
    color: "#243452",
    size: "32",
    brand: "Tom Ford",
    notes: "Deep indigo straight-leg weave.",
    image: "/garments/raw-indigo-denim.png",
    wornCount: 0,
  },
];

export const seedOutfits: Outfit[] = [
  {
    id: "mayfair-boardroom",
    name: "Mayfair Boardroom",
    topId: "navy-tailored-blazer",
    bottomId: "charcoal-flannel-trousers",
    wornCount: 0,
  },
  {
    id: "amalfi-weekend",
    name: "Amalfi Weekend",
    topId: "sky-linen-shirt",
    bottomId: "ecru-linen-trousers",
    wornCount: 0,
  },
  {
    id: "milan-evening",
    name: "Milan Evening",
    topId: "black-silk-polo",
    bottomId: "charcoal-flannel-trousers",
    wornCount: 0,
  },
  {
    id: "alpine-cashmere",
    name: "Alpine Cashmere",
    topId: "camel-wool-overcoat",
    bottomId: "navy-tailored-trousers",
    wornCount: 0,
  },
  {
    id: "quiet-luxury-sunday",
    name: "Quiet Luxury Sunday",
    topId: "ivory-cashmere-polo",
    bottomId: "sand-pleated-chinos",
    wornCount: 0,
  },
  {
    id: "solomeo-espresso",
    name: "Solomeo Espresso",
    topId: "espresso-tailored-blazer",
    bottomId: "ecru-linen-trousers",
    wornCount: 0,
  },
  {
    id: "savile-minimal",
    name: "Savile Minimal",
    topId: "charcoal-overcoat",
    bottomId: "charcoal-flannel-trousers",
    wornCount: 0,
  },
  {
    id: "riviera-olive",
    name: "Riviera Olive",
    topId: "olive-linen-shirt",
    bottomId: "sand-pleated-chinos",
    wornCount: 0,
  },
];

const seedImageById = new Map(seedItems.map((item) => [item.id, item.image]));

export function normalizeSavedItems(items: Item[]): Item[] {
  return items.map((item) => {
    const canonical = seedImageById.get(item.id);
    if (canonical && (!item.image || item.image.includes("/__l5e/"))) {
      return { ...item, image: canonical };
    }
    return item;
  });
}

export function wearItems(items: Item[], ids: string[], date: string): Item[] {
  return items.map((item) =>
    ids.includes(item.id) ? { ...item, wornCount: item.wornCount + 1, lastWorn: date } : item,
  );
}

export function wearOutfit(items: Item[], outfits: Outfit[], outfit: Outfit, date: string) {
  return {
    items: wearItems(items, [outfit.topId, outfit.bottomId], date),
    outfits: outfits.map((o) => (o.id === outfit.id ? { ...o, wornCount: o.wornCount + 1 } : o)),
  };
}

export function shuffleOutfit(
  items: Item[],
  random = Math.random,
): { topId: string; bottomId: string } {
  const tops = items.filter(isTop);
  const bottoms = items.filter((i) => i.category === "pant");
  return {
    topId: tops[Math.floor(random() * tops.length)]?.id ?? "",
    bottomId: bottoms[Math.floor(random() * bottoms.length)]?.id ?? "",
  };
}

export function colorName(hex: string): string {
  const names: Record<string, string> = {
    "#f6f5f1": "Off-White",
    "#fafaf8": "Crisp White",
    "#ece7dc": "Ivory",
    "#e8e2d4": "Ecru",
    "#dfd7c8": "Oatmeal",
    "#c6b69c": "Sand",
    "#b28d64": "Camel",
    "#9ec0dc": "Sky Blue",
    "#707a62": "Sage Olive",
    "#36383b": "Charcoal",
    "#383a3e": "Charcoal",
    "#3e4044": "Charcoal",
    "#1c2336": "Midnight Navy",
    "#1a2234": "Navy",
    "#222a40": "Navy",
    "#243452": "Indigo",
    "#3c2d25": "Espresso",
    "#563e30": "Espresso",
    "#1b1c1e": "Black",
    "#202020": "Black",
    "#ffffff": "White",
    "#000000": "Black",
  };
  return names[hex.toLowerCase()] ?? hex.toUpperCase();
}
