import { Link } from "react-router-dom";

const MEAL_ART = [
  // Breakfast
  <>
    <path className="f" d="M19.6 31h24.8l-1.7 19a3 3 0 0 1-3 3H24.3a3 3 0 0 1-3-3z" />
    <path d="M18 22h28l-3 28a4 4 0 0 1-4 3H25a4 4 0 0 1-4-3z" />
    <path className="st" d="M26 8c-3 4 3 5 0 9M34 8c-3 4 3 5 0 9" />
  </>,
  // Lunch
  <>
    <circle cx="32" cy="36" r="22" />
    <circle className="f" cx="24" cy="31" r="6" />
    <circle className="g" cx="40" cy="31" r="6" />
    <path d="M22 46q10 6 20 0" />
    <path className="st" d="M30 6c-2 3 2 4 0 7" />
  </>,
  // Evening snacks
  <>
    <path d="M8 52 32 10l24 42z" />
    <path className="f" d="M32 24 22 42h20z" />
  </>,
  // Dinner
  <>
    <path d="M42 10a20 20 0 1 0 12 30 16 16 0 0 1-12-30z" />
    <circle className="f" cx="50" cy="50" r="6" />
  </>
];

export default function MealCard({
  mealIndex,
  areaClass,
  title,
  timing,
  isCurrent,
  imagesHref,
  canRemind = false,
  onRemind,
  children
}) {
  return (
    <section className={`c ${areaClass}${isCurrent ? " now" : ""}`}>
      <svg className="art" viewBox="0 0 64 64" aria-hidden="true">
        {MEAL_ART[mealIndex]}
      </svg>
      <div className="mh">
        <h3>{title}</h3>
        <Link className="vimg" to={imagesHref} aria-label={`View images for ${title}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8.5" cy="10.5" r="1.5" />
            <path d="M21 15l-5-5-6 6-3-3-4 4" />
          </svg>
          View Images
        </Link>
        {canRemind && onRemind && (
          <button
            type="button"
            className="rmd-btn"
            onClick={onRemind}
            aria-label={`Set iPhone reminder for ${title}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            Remind Me
          </button>
        )}
      </div>
      <p className="t">
        {timing}
        {isCurrent ? " · on now or next" : ""}
      </p>
      {children}
    </section>
  );
}
