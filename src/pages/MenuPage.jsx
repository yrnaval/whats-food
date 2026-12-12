import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import MealCard from "../components/MealCard";
import { D, DF, M, T, R, hol, DAY_MS, idx } from "../data/menu";

const MEAL_SLUGS = ["breakfast", "lunch", "snacks", "dinner"];
const MEAL_NAMES = ["Breakfast", "Lunch", "Evening snacks", "Dinner"];

function cap(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed[0].toUpperCase() + trimmed.slice(1) : "";
}

function renderCommaList(str) {
  return (
    <ul>
      {str.split(", ").map((item, i) => (
        <li key={i}>{cap(item)}</li>
      ))}
    </ul>
  );
}

function renderBreakfastList(str) {
  const parts = str
    .replace(/(mooli|aloo|gobhi)\/(onion|mooli)/g, "$1 or $2")
    .split("/");
  return (
    <ul>
      {parts.map((item, i) => (
        <li key={i}>{cap(item)}</li>
      ))}
    </ul>
  );
}

function formatDuration(mins) {
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sq = searchParams.get("sel");
  const sel = sq !== null && /^\d+$/.test(sq) && +sq >= 0 && +sq < 14 ? Number(sq) : 0;

  useEffect(() => {
    document.title = "Mess Menu";
  }, []);

  const now = new Date();
  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const d = new Date(t0.getTime() + sel * DAY_MS);
  const i = idx(d);
  const m = M[i];
  const dw = i % 7;
  const sun = dw === 0;
  const tm = sun ? T.h : T.w;
  const rg = sun ? hol : R;
  const cy = Math.floor(i / 7) + 1;
  const dnSlug = DF[dw].toLowerCase();

  const mins = now.getHours() * 60 + now.getMinutes();
  let cur = -1;
  if (sel === 0) {
    for (let k = 0; k < 4; k++) {
      if (mins < rg[k][1]) {
        cur = k;
        break;
      }
    }
  }

  const cof = [9, 10, 11, 0, 1, 2].includes(d.getMonth())
    ? "Tea and coffee"
    : "Tea and a cold drink";
  const lunchParts = m[2].split(";");
  const dinnerParts = m[3].split(";");

  const imagesHref = (mealKey) =>
    `/images?day=${dnSlug}&cycle=${cy}&meal=${mealKey}&sel=${sel}`;

  return (
    <main>
      <h1>
        What’s in
        <br />
        the mess
      </h1>
      <p className="sub">Boys hostel mess, 2026–27. Pick a day to see all four meals.</p>

      <div className="strip" role="group" aria-label="Pick a day">
        {Array.from({ length: 14 }, (_, j) => {
          const dayDate = new Date(t0.getTime() + j * DAY_MS);
          return (
            <button
              key={j}
              type="button"
              aria-label={`${DF[dayDate.getDay()]} ${dayDate.getDate()}`}
              aria-pressed={j === sel}
              onClick={() =>
                setSearchParams(j ? { sel: String(j) } : {}, { replace: true })
              }
            >
              {j ? D[dayDate.getDay()] : "Today"}
              <b>{dayDate.getDate()}</b>
            </button>
          );
        })}
      </div>

      <div className="title">
        <h2>
          {DF[d.getDay()]}, {d.getDate()} {d.toLocaleString("en", { month: "long" })}
        </h2>
        <span className="t">
          Menu {cy} of 2 · {DF[dw]}
        </span>
      </div>

      {sel === 0 && cur >= 0 && (
        <div>
          <span className="live">
            {mins >= rg[cur][0]
              ? `${MEAL_NAMES[cur]} is on, closes in ${formatDuration(rg[cur][1] - mins)}`
              : `${MEAL_NAMES[cur]} opens in ${formatDuration(rg[cur][0] - mins)}`}
          </span>
        </div>
      )}

      <div className="tray">
        <MealCard
          mealIndex={0}
          areaClass="b"
          title="Breakfast"
          timing={tm[0]}
          isCurrent={cur === 0}
          imagesHref={imagesHref(MEAL_SLUGS[0])}
        >
          {renderBreakfastList(m[0])}
          <p className="t">Jam, masala tea, coffee</p>
        </MealCard>

        <MealCard
          mealIndex={1}
          areaClass="l"
          title="Lunch"
          timing={tm[1]}
          isCurrent={cur === 1}
          imagesHref={imagesHref(MEAL_SLUGS[1])}
        >
          <div className="k">South Indian</div>
          {renderCommaList(lunchParts[0])}
          <div className="k">North Indian</div>
          {renderCommaList(lunchParts[1])}
        </MealCard>

        <MealCard
          mealIndex={2}
          areaClass="s"
          title="Evening snacks"
          timing={tm[2]}
          isCurrent={cur === 2}
          imagesHref={imagesHref(MEAL_SLUGS[2])}
        >
          {renderCommaList(m[1])}
          <p className="t">{cof}</p>
        </MealCard>

        <MealCard
          mealIndex={3}
          areaClass="d"
          title="Dinner"
          timing={tm[3]}
          isCurrent={cur === 3}
          imagesHref={imagesHref(MEAL_SLUGS[3])}
        >
          <div className="dd">
            <div>
              <div className="k">South Indian</div>
              {renderCommaList(dinnerParts[0])}
            </div>
            <div>
              <div className="k">North Indian</div>
              {renderCommaList(dinnerParts[1])}
            </div>
          </div>
          <div className="k">Dessert</div>
          {renderCommaList(m[4])}
        </MealCard>
      </div>

      <p className="note">
        Lunch and dinner were typed in from a PDF whose layout was scrambled, so check anything odd
        against the printed menu. The seasonal vegetable is listed in the menu’s Nov–Feb column.
        Menu can change after student committee feedback.
      </p>

      <details>
        <summary>Special food services 2026–27</summary>
        <ul>
          <li>
            Soft food facility, packed breakfast option and lunch box delivery: opt in through UMS →
            Administrative → Residential Services → Special Food Services.
          </li>
          <li>Fasting and satvik meals during fasting periods.</li>
          <li>Warm drinking water at the mess in winters.</li>
          <li>Extra milk and fresh fruit at the café, cash only.</li>
        </ul>
      </details>
    </main>
  );
}
