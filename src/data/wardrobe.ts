import striped from "../assets/striped-tee.png.asset.json";
import jersey from "../assets/france-jersey.png.asset.json";
import polo from "../assets/black-polo.png.asset.json";
import red from "../assets/black-red-tee.png.asset.json";
import black from "../assets/black-ua-pants.png.asset.json";
import olive from "../assets/olive-ua-pants.png.asset.json";
import adidas from "../assets/black-adidas-pants.png.asset.json";
import khaki from "../assets/khaki-ua-pants.png.asset.json";
import navy from "../assets/navy-ua-pants.png.asset.json";
import redGraphic from "../assets/red-graphic-tee.png.asset.json";
import logoTrousers from "../assets/black-logo-trousers.png.asset.json";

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
    image: redGraphic.url,
    wornCount: 0,
  },
  {
    id: "black-logo-trousers",
    name: "Black Under Armour logo trousers",
    category: "pant",
    color: "#202020",
    brand: "Under Armour",
    image: logoTrousers.url,
    wornCount: 0,
  },
];
export function includeAdditionalItems(items: Item[]): Item[] {
  return [
    ...items,
    ...additionalItems.filter((extra) => !items.some((item) => item.id === extra.id)),
  ];
}
export const seedItems: Item[] = [
  {
    id: "striped-tee",
    name: "Striped ringer tee",
    category: "tshirt",
    color: "#e4e1cf",
    image: striped.url,
    wornCount: 0,
  },
  {
    id: "france-jersey",
    name: "Blue France jersey",
    category: "tshirt",
    color: "#1855cc",
    brand: "Adidas",
    image: jersey.url,
    wornCount: 0,
  },
  {
    id: "black-polo",
    name: "Black polo",
    category: "shirt",
    color: "#202020",
    image: polo.url,
    wornCount: 0,
  },
  {
    id: "black-red-tee",
    name: "Black tee with red trim",
    category: "tshirt",
    color: "#202020",
    image: red.url,
    wornCount: 0,
  },
  {
    id: "black-ua-pants",
    name: "Black Under Armour track pants",
    category: "pant",
    color: "#252525",
    brand: "Under Armour",
    image: black.url,
    wornCount: 0,
  },
  {
    id: "olive-ua-pants",
    name: "Olive Under Armour track pants",
    category: "pant",
    color: "#626b49",
    brand: "Under Armour",
    image: olive.url,
    wornCount: 0,
  },
  {
    id: "black-adidas-pants",
    name: "Black Adidas stripe track pants",
    category: "pant",
    color: "#202020",
    brand: "Adidas",
    image: adidas.url,
    wornCount: 0,
  },
  {
    id: "khaki-ua-pants",
    name: "Khaki Under Armour track pants",
    category: "pant",
    color: "#99916e",
    brand: "Under Armour",
    image: khaki.url,
    wornCount: 0,
  },
  {
    id: "navy-ua-pants",
    name: "Navy Under Armour track pants",
    category: "pant",
    color: "#202438",
    brand: "Under Armour",
    image: navy.url,
    wornCount: 0,
  },
  ...additionalItems,
];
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
  const tops = items.filter(isTop),
    bottoms = items.filter((i) => i.category === "pant");
  return {
    topId: tops[Math.floor(random() * tops.length)]?.id ?? "",
    bottomId: bottoms[Math.floor(random() * bottoms.length)]?.id ?? "",
  };
}
