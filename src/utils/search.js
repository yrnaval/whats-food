import dishImagesData from "../data/dish-images.json" with { type: "json" };
import { DAY_MS, DF, M, R, T, hol, idx } from "../data/menu.js";
import { getMealSections, splitDishes } from "./dishes.js";

const DISH_MAP = dishImagesData.dishes || dishImagesData || {};

const SPELLING_NORMALIZATIONS = [
  [/\bpranthas?\b/g, "paratha"],
  [/\bparothas?\b/g, "paratha"],
  [/\bsambhars?\b/g, "sambar"],
  [/\bsambars?\b/g, "sambar"],
  [/\bburfi\b/g, "barfi"],
  [/\bchhole\b/g, "chole"],
  [/\bkachouri\b/g, "kachori"],
  [/\butthapam\b/g, "uttapam"],
  [/\bkurma\b/g, "korma"],
  [/\bmakhni\b/g, "makhani"],
  [/\bimly\b/g, "imli"],
  [/\brawa\b/g, "rava"],
  [/\bkhichri\b/g, "khichdi"],
  [/\bchilly\b/g, "chilli"],
  [/\bladoo\b/g, "laddu"],
  [/\bbhujiya\b/g, "bhujia"],
  [/\bpakora\b/g, "pakoda"]
];

const CHRONOLOGICAL_MEALS = [
  { key: "breakfast", label: "Breakfast", timingIndex: 0 },
  { key: "lunch", label: "Lunch", timingIndex: 1 },
  { key: "snacks", label: "Evening snacks", timingIndex: 2 },
  { key: "dinner", label: "Dinner", timingIndex: 3 }
];

const KEYWORD_STOPWORDS = new Set([
  "with", "and", "dry", "gravy", "masala", "curry", "fry", "veg", "mix",
  "plain", "white", "brown", "hot", "cold", "stuffed", "packed", "toasted",
  "indian", "south", "north", "style", "bath", "ka", "ki", "do"
]);

export function normalizeSearchText(text) {
  let s = (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  for (const [pattern, replacement] of SPELLING_NORMALIZATIONS) {
    s = s.replace(pattern, replacement);
  }
  return s.replace(/\s+/g, " ").trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchCatalog() {
  const dishEntries = new Map();
  const keywordCounts = new Map();

  for (let i = 0; i < M.length; i++) {
    for (const meal of CHRONOLOGICAL_MEALS) {
      const sections = getMealSections(M[i], meal.key);
      const seenKeywordsInMeal = new Set();
      for (const sec of sections) {
        for (const item of sec.items) {
          const canonName = DISH_MAP[item.slug]?.name || item.raw;
          const normRaw = normalizeSearchText(item.raw);
          const normCanon = normalizeSearchText(canonName);

          if (!dishEntries.has(item.slug)) {
            dishEntries.set(item.slug, {
              id: `dish:${item.slug}`,
              label: canonName,
              query: canonName,
              kind: "dish",
              slug: item.slug,
              searchTexts: new Set([normRaw, normCanon])
            });
          } else {
            const existing = dishEntries.get(item.slug);
            existing.searchTexts.add(normRaw);
            existing.searchTexts.add(normCanon);
          }

          const words = new Set([
            ...normRaw.split(" "),
            ...normCanon.split(" ")
          ]);
          for (const w of words) {
            if (w.length < 3 || KEYWORD_STOPWORDS.has(w)) continue;
            if (!seenKeywordsInMeal.has(w)) {
              seenKeywordsInMeal.add(w);
              keywordCounts.set(w, (keywordCounts.get(w) || 0) + 1);
            }
          }
        }
      }
    }
  }

  const catalog = [];

  for (const [word, count] of keywordCounts.entries()) {
    if (count >= 2) {
      const label = word[0].toUpperCase() + word.slice(1);
      catalog.push({
        id: `kw:${word}`,
        label,
        query: word,
        kind: "keyword",
        mealCount: count,
        searchTexts: [word]
      });
    }
  }

  for (const entry of dishEntries.values()) {
    catalog.push({
      id: entry.id,
      label: entry.label,
      query: entry.query,
      kind: "dish",
      slug: entry.slug,
      searchTexts: Array.from(entry.searchTexts)
    });
  }

  return catalog;
}

const SEARCH_CATALOG = buildSearchCatalog();

function dishMatchesQuery(dish, qNorm, qWords) {
  const canonName = DISH_MAP[dish.slug]?.name || dish.raw;
  const haystacks = [
    normalizeSearchText(dish.raw),
    normalizeSearchText(canonName)
  ];

  for (const h of haystacks) {
    if (!h) continue;
    if (h.includes(qNorm)) return true;
    if (qWords.length > 1 && qWords.every((w) => h.includes(w))) return true;
  }
  return false;
}

export function getSearchSuggestions(query, limit = 8) {
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return [];
  const qWords = qNorm.split(" ").filter(Boolean);
  const wordPrefixRe = new RegExp(`(?:^|\\s)${escapeRegExp(qNorm)}`);

  const scored = [];
  for (const item of SEARCH_CATALOG) {
    let bestScore = -1;
    for (const t of item.searchTexts) {
      if (t === qNorm) {
        bestScore = Math.max(bestScore, 100);
      } else if (t.startsWith(qNorm)) {
        bestScore = Math.max(bestScore, 80);
      } else if (wordPrefixRe.test(t)) {
        bestScore = Math.max(bestScore, 60);
      } else if (t.includes(qNorm)) {
        bestScore = Math.max(bestScore, 40);
      } else if (qWords.length > 1 && qWords.every((w) => t.includes(w))) {
        bestScore = Math.max(bestScore, 30);
      }
    }
    if (bestScore >= 0) {
      // Slight boost for broad multi-meal keywords on prefix matches
      const kindBoost = item.kind === "keyword" ? 5 : 0;
      scored.push({
        ...item,
        score: bestScore + kindBoost
      });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.kind !== b.kind) return a.kind === "keyword" ? -1 : 1;
    return a.label.localeCompare(b.label);
  });

  // Deduplicate identical labels (e.g. keyword "Rajma" vs dish "Rajma")
  const seenLabels = new Set();
  const out = [];
  for (const item of scored) {
    const key = item.label.toLowerCase();
    if (seenLabels.has(key)) continue;
    seenLabels.add(key);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export function findDishOccurrences(query, now = new Date()) {
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return [];
  const qWords = qNorm.split(" ").filter(Boolean);

  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const mins = now.getHours() * 60 + now.getMinutes();
  const occurrences = [];

  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const date = new Date(t0.getTime() + dayOffset * DAY_MS);
    const menuIndex = idx(date);
    const menuRow = M[menuIndex];
    const dw = menuIndex % 7;
    const isSunday = dw === 0;
    const timings = isSunday ? T.h : T.w;
    const ranges = isSunday ? hol : R;
    const cycle = Math.floor(menuIndex / 7) + 1;
    const dayName = DF[dw];

    for (const meal of CHRONOLOGICAL_MEALS) {
      if (dayOffset === 0 && mins >= ranges[meal.timingIndex][1]) {
        continue;
      }

      const sections = getMealSections(menuRow, meal.key);
      if (!sections.length) continue;

      const matchedDishes = [];
      for (const sec of sections) {
        for (const dish of sec.items) {
          if (dishMatchesQuery(dish, qNorm, qWords)) {
            matchedDishes.push(dish);
          }
        }
      }

      if (matchedDishes.length > 0) {
        const highlightTerms = new Set([query.trim(), qNorm, ...qWords]);
        for (const md of matchedDishes) {
          highlightTerms.add(md.raw);
          highlightTerms.add(md.norm);
        }

        const isOnNow =
          dayOffset === 0 &&
          mins >= ranges[meal.timingIndex][0] &&
          mins < ranges[meal.timingIndex][1];

        occurrences.push({
          id: `${dayOffset}-${meal.key}`,
          dayOffset,
          date,
          dayName,
          cycle,
          mealKey: meal.key,
          mealLabel: meal.label,
          timingIndex: meal.timingIndex,
          timing: timings[meal.timingIndex],
          isOnNow,
          menuIndex,
          menuRow,
          matchedDishes,
          highlightTerms: Array.from(highlightTerms).filter((t) => t.length >= 2)
        });
      }
    }
  }

  return occurrences;
}

export function formatWaitSummary(occ) {
  const mealText = `${occ.mealLabel}`;
  if (occ.dayOffset === 0) {
    return {
      badge: occ.isOnNow ? "Serving now · Today" : "Today (0 days wait)",
      headline: `The item you searched is on today's ${mealText}`,
      waitText: occ.isOnNow ? "On now" : "0 days to wait"
    };
  }
  if (occ.dayOffset === 1) {
    return {
      badge: "1 day to wait · Tomorrow",
      headline: `The item you searched is on tomorrow's ${mealText}`,
      waitText: "1 day to wait"
    };
  }
  return {
    badge: `${occ.dayOffset} days to wait`,
    headline: `The item you searched is on next ${occ.dayName}'s ${mealText}`,
    waitText: `${occ.dayOffset} days to wait`
  };
}

/**
 * Splits a rendered menu list item string into highlightable segments matching any term
 * (including spelling-normalized matches like "paratha" -> "prantha").
 */
export function getHighlightParts(text, terms) {
  if (!text || !terms || !terms.length) return [{ text, match: false }];

  // Expand terms with reverse spelling variants so "paratha" also highlights "prantha" in raw text
  const expanded = new Set();
  for (const rawTerm of terms) {
    const t = (rawTerm || "").trim();
    if (t.length < 2) continue;
    expanded.add(t);
    expanded.add(t.replace(/paratha/gi, "prantha"));
    expanded.add(t.replace(/sambar/gi, "sambhar"));
    expanded.add(t.replace(/barfi/gi, "burfi"));
    expanded.add(t.replace(/chole/gi, "chhole"));
    expanded.add(t.replace(/kachori/gi, "kachouri"));
    expanded.add(t.replace(/uttapam/gi, "utthapam"));
    expanded.add(t.replace(/korma/gi, "kurma"));
    expanded.add(t.replace(/makhani/gi, "makhni"));
    expanded.add(t.replace(/imli/gi, "imly"));
    expanded.add(t.replace(/rava/gi, "rawa"));
    expanded.add(t.replace(/chilli/gi, "chilly"));
    expanded.add(t.replace(/laddu/gi, "ladoo"));
    expanded.add(t.replace(/pakoda/gi, "pakora"));
  }

  const ordered = Array.from(expanded)
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length);

  if (!ordered.length) return [{ text, match: false }];

  const regex = new RegExp(`(${ordered.map(escapeRegExp).join("|")})`, "gi");
  const parts = [];
  let lastIndex = 0;
  let m;

  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, m.index), match: false });
    }
    parts.push({ text: m[0], match: true });
    lastIndex = m.index + m[0].length;
    if (m[0].length === 0) break;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), match: false });
  }

  return parts.length ? parts : [{ text, match: false }];
}
