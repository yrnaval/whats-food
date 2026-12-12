import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DishCard from "../components/DishCard";
import Lightbox from "../components/Lightbox";
import dishImagesData from "../data/dish-images.json";
import { DF, M, T, DAY_MS, idx } from "../data/menu";
import { getMealSections, parseDayParam, parseMealParam } from "../utils/dishes";

export default function ImagesPage() {
  const [searchParams] = useSearchParams();
  const [lightboxItem, setLightboxItem] = useState(null);

  const dayIdx = parseDayParam(searchParams.get("day"));
  const cycleRaw = searchParams.get("cycle");
  const cycleNum = cycleRaw === "1" || cycleRaw === "2" ? Number(cycleRaw) : -1;
  const mealMeta = parseMealParam(searchParams.get("meal"));
  const selParam = searchParams.get("sel");

  const backHref = useMemo(() => {
    if (selParam !== null && /^\d+$/.test(selParam)) {
      const s = Number(selParam);
      if (s >= 0 && s < 14) return s === 0 ? "/" : `/?sel=${s}`;
    }
    if (dayIdx >= 0 && (cycleNum === 1 || cycleNum === 2)) {
      const targetMenuIdx = (cycleNum - 1) * 7 + dayIdx;
      const now = new Date();
      const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      for (let j = 0; j < 14; j++) {
        const d = new Date(t0.getTime() + j * DAY_MS);
        if (idx(d) === targetMenuIdx) {
          return j === 0 ? "/" : `/?sel=${j}`;
        }
      }
    }
    return "/";
  }, [selParam, dayIdx, cycleNum]);

  const dishMap = dishImagesData.dishes || dishImagesData || {};
  const isValidSelection = dayIdx >= 0 && cycleNum > 0 && Boolean(mealMeta);
  const menuIndex = isValidSelection ? (cycleNum - 1) * 7 + dayIdx : -1;
  const menuRow = isValidSelection ? M[menuIndex] : null;
  const dayName = isValidSelection ? DF[dayIdx] : "";
  const mealTimings = isValidSelection
    ? (dayIdx === 0 ? T.h : T.w)[mealMeta.timingIndex]
    : "";
  const titleText = isValidSelection
    ? `${mealMeta.label} - ${dayName} (Cycle ${cycleNum})`
    : "Meal Images";

  useEffect(() => {
    document.title = isValidSelection ? `${titleText} · Mess Menu` : "Meal Images · Mess Menu";
  }, [isValidSelection, titleText]);

  const sections = useMemo(
    () => (isValidSelection ? getMealSections(menuRow, mealMeta.key) : []),
    [isValidSelection, menuRow, mealMeta]
  );

  const usedCredits = useMemo(() => {
    const out = [];
    const seen = Object.create(null);
    for (const sec of sections) {
      for (const item of sec.items) {
        const entry = dishMap[item.slug];
        const displayName = entry?.name || item.raw;
        if (entry && Array.isArray(entry.credits)) {
          for (const cr of entry.credits) {
            if (cr?.url && !seen[cr.url]) {
              seen[cr.url] = true;
              out.push({ dish: displayName, credit: cr });
            }
          }
        }
      }
    }
    return out;
  }, [sections, dishMap]);

  return (
    <main>
      <div className="topbar">
        <Link className="back-btn" to={backHref}>
          ← Back to Menu
        </Link>
        {isValidSelection && (
          <span className="cycle-pill">
            Menu {cycleNum} of 2 · {dayName}
          </span>
        )}
      </div>

      <h1 className="images-title">{titleText}</h1>
      <p className="sub sub-sm">
        {isValidSelection && sections.length > 0
          ? `Serving hours: ${mealTimings} · Tap any photo to enlarge`
          : ""}
      </p>

      {!isValidSelection ? (
        <div className="tray-wrap">
          <div className="state-card">
            <h2>Invalid or missing meal selection</h2>
            <p>
              Please open this page from one of the meals on the mess menu so we know which day,
              cycle, and meal to display.
            </p>
            <Link className="back-btn" to={backHref}>
              ← Back to Menu
            </Link>
          </div>
        </div>
      ) : sections.length === 0 ? (
        <div className="tray-wrap">
          <div className="state-card">
            <h2>No dishes listed</h2>
            <p>
              No dishes were listed for {mealMeta.label.toLowerCase()} on {dayName} (Cycle{" "}
              {cycleNum}).
            </p>
            <Link className="back-btn" to={backHref}>
              ← Back to Menu
            </Link>
          </div>
        </div>
      ) : (
        <div className="tray-wrap">
          {sections.map((sec) => (
            <div className="section-block" key={sec.title}>
              <h2 className="section-title">{sec.title}</h2>
              <div className="grid">
                {sec.items.map((dish) => (
                  <DishCard
                    key={dish.slug}
                    dish={dish}
                    entry={dishMap[dish.slug]}
                    onEnlarge={(src, title) => setLightboxItem({ src, title })}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {usedCredits.length > 0 && (
        <p className="credits">
          <strong>Image credits:</strong>{" "}
          {usedCredits.map((u, idxNum) => (
            <span key={u.credit.url}>
              {idxNum > 0 ? " · " : ""}
              <a href={u.credit.url} target="_blank" rel="noopener noreferrer">
                {u.dish} ({u.credit.author || u.credit.source || "Source"}
                {u.credit.license ? `, ${u.credit.license}` : ""})
              </a>
            </span>
          ))}
        </p>
      )}

      <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </main>
  );
}
