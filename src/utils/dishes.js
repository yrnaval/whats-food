import { D, DF } from "../data/menu.js";

export const MEAL_META = {
  breakfast: { key: "breakfast", label: "Breakfast", index: 0, timingIndex: 0 },
  lunch: { key: "lunch", label: "Lunch", index: 2, timingIndex: 1 },
  snacks: { key: "snacks", label: "Evening Snacks", index: 1, timingIndex: 2 },
  "evening-snacks": { key: "snacks", label: "Evening Snacks", index: 1, timingIndex: 2 },
  "evening snacks": { key: "snacks", label: "Evening Snacks", index: 1, timingIndex: 2 },
  dinner: { key: "dinner", label: "Dinner", index: 3, timingIndex: 3 }
};

const ALIASES = {
  "besan burfi": "besan-barfi",
  "besan barfi": "besan-barfi",
  "rajma rasila": "rajma",
  "rajma": "rajma",
  "black chana": "black-chana-masala",
  "black chana masala": "black-chana-masala",
  "packed curd": "plain-curd",
  "plain curd": "plain-curd",
  "noodles": "hakka-noodles",
  "hakka noodles": "hakka-noodles",
  "aloo sabji": "aloo-curry",
  "aloo curry": "aloo-curry",
  "aloo matar dry": "aloo-matar",
  "aloo matar gravy": "aloo-matar",
  "veg sambhar": "sambhar",
  "sambhar": "sambhar",
  "tomato meal maker": "meal-maker-curry",
  "meal maker curry": "meal-maker-curry",
  "soya matar dum biryani": "soya-biryani",
  "soya biryani": "soya-biryani",
  "white chana": "chana-masala",
  "chana masala": "chana-masala",
  "pindi chhole": "pindi-chhole",
  "cucumber raita": "cucumber-raita",
  "ghiya raita": "lauki-raita",
  "lauki mint raita": "lauki-raita",
  "mix-veg raita": "mix-veg-raita",
  "pickled salad": "pickled-onion",
  "pickled onion": "pickled-onion",
  "coriander coconut chutney": "coconut-chutney",
  "mooli methi prantha": "mooli-prantha",
  "stuffed mix prantha": "stuffed-prantha",
  "aloo bhujia": "aloo-bhujia"
};

const SPLIT_REPLACEMENTS = [
  ["Stuffed mooli/onion prantha", "mooli prantha, onion prantha"],
  ["Stuffed aloo/mooli methi prantha", "aloo prantha, mooli methi prantha"],
  ["Stuffed gobhi/onion prantha", "gobhi prantha, onion prantha"],
  ["Kulcha (toasted), chana/matar gravy", "Kulcha, chana masala, matar gravy"],
  ["palak/kadai paneer", "palak paneer, kadai paneer"],
  ["matar paneer/matar mushroom", "matar paneer, matar mushroom"],
  ["mushroom matar/methi malai matar", "mushroom matar, methi malai matar"],
  ["veg 65/mirchi bajji", "veg 65, mirchi bajji"],
  ["Veg 65/cabbage 65", "veg 65, cabbage 65"],
  ["cucumber/ghiya raita", "cucumber raita, ghiya raita"],
  ["fried rice/noodles", "fried rice, noodles"],
  ["Moong dal halwa / ice cream", "moong dal halwa, ice cream"],
  ["Gajar ka halwa / ice cream", "gajar ka halwa, ice cream"],
  ["soya & matar dum biryani", "soya matar dum biryani"]
];

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function titleCase(text) {
  return text.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function splitDishes(raw) {
  let s = (raw || "").trim();
  if (!s || s.toLowerCase() === "not clear in the pdf") {
    return [];
  }
  for (const [target, replacement] of SPLIT_REPLACEMENTS) {
    s = s.replace(target, replacement);
  }
  s = s.replace(/ & /g, ", ").replace(/\//g, ", ");
  return s
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const norm = item.toLowerCase();
      const slug = ALIASES[norm] || slugify(norm);
      return {
        raw: titleCase(item),
        norm,
        slug
      };
    });
}

function dedupeItems(items) {
  const seen = Object.create(null);
  const out = [];
  for (const item of items) {
    if (!seen[item.slug]) {
      seen[item.slug] = true;
      out.push(item);
    }
  }
  return out;
}

export function getMealSections(menuRow, mealKey) {
  if (!menuRow) return [];
  if (mealKey === "breakfast") {
    const items = dedupeItems(splitDishes(menuRow[0]));
    return items.length ? [{ title: "Breakfast Options", items }] : [];
  }
  if (mealKey === "snacks") {
    const items = dedupeItems(splitDishes(menuRow[1]));
    return items.length ? [{ title: "Evening Snacks", items }] : [];
  }
  if (mealKey === "lunch") {
    const parts = menuRow[2].split(";");
    const sections = [];
    const south = dedupeItems(splitDishes(parts[0]));
    const north = dedupeItems(splitDishes(parts[1]));
    if (south.length) sections.push({ title: "South Indian", items: south });
    if (north.length) sections.push({ title: "North Indian", items: north });
    return sections;
  }
  if (mealKey === "dinner") {
    const parts = menuRow[3].split(";");
    const sections = [];
    const south = dedupeItems(splitDishes(parts[0]));
    const north = dedupeItems(splitDishes(parts[1]));
    const dessert = dedupeItems(splitDishes(menuRow[4]));
    if (south.length) sections.push({ title: "South Indian", items: south });
    if (north.length) sections.push({ title: "North Indian", items: north });
    if (dessert.length) sections.push({ title: "Dessert", items: dessert });
    return sections;
  }
  return [];
}

export function parseDayParam(dayParam) {
  if (!dayParam) return -1;
  const v = dayParam.trim().toLowerCase();
  if (/^[0-6]$/.test(v)) return Number(v);
  for (let i = 0; i < DF.length; i++) {
    if (DF[i].toLowerCase() === v || D[i].toLowerCase() === v) return i;
  }
  return -1;
}

export function parseMealParam(mealParam) {
  if (!mealParam) return null;
  return MEAL_META[mealParam.trim().toLowerCase()] || null;
}
