import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FoodSearch from "../components/FoodSearch";
import MealBody from "../components/MealBody";
import MealCard from "../components/MealCard";
import { D, DF, M, T, R, hol, DAY_MS, idx } from "../data/menu";
import { triggerReminderDownload } from "../utils/reminders";

const MEAL_SLUGS = ["breakfast", "lunch", "snacks", "dinner"];
const MEAL_NAMES = ["Breakfast", "Lunch", "Evening snacks", "Dinner"];

function formatDuration(mins) {
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeMatch, setActiveMatch] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const trayRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const sq = searchParams.get("sel");
  const sel = sq !== null && /^\d+$/.test(sq) && +sq >= 0 && +sq < 14 ? Number(sq) : 0;

  useEffect(() => {
    document.title = "Mess Menu";
  }, []);

  const handleActiveMatchChange = useCallback((match) => {
    setActiveMatch(match);
  }, []);

  const handleJumpToDay = useCallback(
    (dayOffset) => {
      setSearchParams(dayOffset ? { sel: String(dayOffset) } : {}, { replace: true });
      requestAnimationFrame(() => {
        trayRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
    [setSearchParams]
  );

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

  const imagesHref = (mealKey) =>
    `/images?day=${dnSlug}&cycle=${cy}&meal=${mealKey}&sel=${sel}`;

  const mealHighlightTerms = (mealKey) => {
    if (activeMatch && activeMatch.dayOffset === sel && activeMatch.mealKey === mealKey) {
      return activeMatch.highlightTerms;
    }
    return null;
  };

  const canRemindMeal = (timingIndex) => sel > 0 || mins < rg[timingIndex][1];

  const handleMealRemind = (mealKey) => {
    triggerReminderDownload({
      date: d,
      mealKey,
      menuRow: m,
      now
    });
  };

  return (
    <main>
      <h1>
        What’s in
        <br />
        the mess
      </h1>
      <p className="sub">Boys hostel mess, 2026–27. Pick a day to see all four meals.</p>

      <FoodSearch
        now={now}
        onJumpToDay={handleJumpToDay}
        onActiveMatchChange={handleActiveMatchChange}
      />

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

      <div className="tray" ref={trayRef}>
        <MealCard
          mealIndex={0}
          areaClass="b"
          title="Breakfast"
          timing={tm[0]}
          isCurrent={cur === 0}
          imagesHref={imagesHref(MEAL_SLUGS[0])}
          canRemind={canRemindMeal(0)}
          onRemind={() => handleMealRemind("breakfast")}
        >
          <MealBody
            mealKey="breakfast"
            menuRow={m}
            date={d}
            highlightTerms={mealHighlightTerms("breakfast")}
          />
        </MealCard>

        <MealCard
          mealIndex={1}
          areaClass="l"
          title="Lunch"
          timing={tm[1]}
          isCurrent={cur === 1}
          imagesHref={imagesHref(MEAL_SLUGS[1])}
          canRemind={canRemindMeal(1)}
          onRemind={() => handleMealRemind("lunch")}
        >
          <MealBody
            mealKey="lunch"
            menuRow={m}
            date={d}
            highlightTerms={mealHighlightTerms("lunch")}
          />
        </MealCard>

        <MealCard
          mealIndex={2}
          areaClass="s"
          title="Evening snacks"
          timing={tm[2]}
          isCurrent={cur === 2}
          imagesHref={imagesHref(MEAL_SLUGS[2])}
          canRemind={canRemindMeal(2)}
          onRemind={() => handleMealRemind("snacks")}
        >
          <MealBody
            mealKey="snacks"
            menuRow={m}
            date={d}
            highlightTerms={mealHighlightTerms("snacks")}
          />
        </MealCard>

        <MealCard
          mealIndex={3}
          areaClass="d"
          title="Dinner"
          timing={tm[3]}
          isCurrent={cur === 3}
          imagesHref={imagesHref(MEAL_SLUGS[3])}
          canRemind={canRemindMeal(3)}
          onRemind={() => handleMealRemind("dinner")}
        >
          <MealBody
            mealKey="dinner"
            menuRow={m}
            date={d}
            highlightTerms={mealHighlightTerms("dinner")}
          />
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
