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
  pant: "Pants",
  hoodie: "Hoodies",
  shirt: "Shirts",
  jacket: "Jackets",
  other: "Other",
};

export const categories = Object.keys(categoryNames) as Category[];

export const isTop = (item: Item) =>
  ["tshirt", "hoodie", "shirt", "jacket"].includes(item.category);

export const additionalItems: Item[] = [
  {
    id: "red-graphic-tee",
    name: "Red Abarth graphic tee",
    category: "tshirt",
    color: "#cc1822",
    image: "/garments/red-graphic-tee.png",
    wornCount: 0,
  },
  {
    id: "black-logo-trousers",
    name: "Black Under Armour logo trousers",
    category: "pant",
    color: "#202020",
    brand: "Under Armour",
    image: "/garments/black-logo-trousers.png",
    wornCount: 0,
  },
];

export const seedItems: Item[] = [
  {
    id: "striped-tee",
    name: "Striped ringer tee",
    category: "tshirt",
    color: "#e4e1cf",
    image: "/garments/striped-tee.png",
    wornCount: 0,
  },
  {
    id: "france-jersey",
    name: "Blue France jersey",
    category: "tshirt",
    color: "#1855cc",
    brand: "Adidas",
    image: "/garments/france-jersey.png",
    wornCount: 0,
  },
  {
    id: "black-polo",
    name: "Black polo",
    category: "shirt",
    color: "#202020",
    image: "/garments/black-polo.png",
    wornCount: 0,
  },
  {
    id: "black-red-tee",
    name: "Black tee with red trim",
    category: "tshirt",
    color: "#202020",
    image: "/garments/black-red-tee.png",
    wornCount: 0,
  },
  {
    id: "black-ua-pants",
    name: "Black Under Armour track pants",
    category: "pant",
    color: "#252525",
    brand: "Under Armour",
    image: "/garments/black-ua-pants.png",
    wornCount: 0,
  },
  {
    id: "olive-ua-pants",
    name: "Olive Under Armour track pants",
    category: "pant",
    color: "#626b49",
    brand: "Under Armour",
    image: "/garments/olive-ua-pants.png",
    wornCount: 0,
  },
  {
    id: "black-adidas-pants",
    name: "Black Adidas stripe track pants",
    category: "pant",
    color: "#202020",
    brand: "Adidas",
    image: "/garments/black-adidas-pants.png",
    wornCount: 0,
  },
  {
    id: "khaki-ua-pants",
    name: "Khaki Under Armour track pants",
    category: "pant",
    color: "#99916e",
    brand: "Under Armour",
    image: "/garments/khaki-ua-pants.png",
    wornCount: 0,
  },
  {
    id: "navy-ua-pants",
    name: "Navy Under Armour track pants",
    category: "pant",
    color: "#202438",
    brand: "Under Armour",
    image: "/garments/navy-ua-pants.png",
    wornCount: 0,
  },
  ...additionalItems,
];

const seedImageById = new Map(seedItems.map((item) => [item.id, item.image]));

/**
 * Ensures older saved wardrobes receive the latest static /garments/*.png paths
 * (so images always load from this app rather than any removed proxy URL).
 */
export function normalizeSavedItems(items: Item[]): Item[] {
  return items.map((item) => {
    const canonical = seedImageById.get(item.id);
    if (canonical && (!item.image || item.image.includes("/__l5e/"))) {
      return { ...item, image: canonical };
    }
    return item;
  });
}

export function includeAdditionalItems(items: Item[]): Item[] {
  const normalized = normalizeSavedItems(items);
  return [
    ...normalized,
    ...additionalItems.filter((extra) => !normalized.some((item) => item.id === extra.id)),
  ];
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
