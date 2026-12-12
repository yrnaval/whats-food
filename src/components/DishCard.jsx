import { useState } from "react";

function PlatePlaceholder({ dishName }) {
  return (
    <div className="placeholder" role="img" aria-label={`No photo available for ${dishName}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="34" r="20" />
        <circle cx="32" cy="34" r="12" />
        <path d="M12 16v34M9 16v10c0 3 6 3 6 0V16M52 16v34M52 16c4 4 4 12 0 16" />
      </svg>
      <span>Photo unavailable</span>
    </div>
  );
}

export default function DishCard({ dish, entry, onEnlarge }) {
  const [failedSrcs, setFailedSrcs] = useState({});
  const displayName = entry?.name || dish.raw;
  const imgs = Array.isArray(entry?.images)
    ? entry.images.filter((src) => !failedSrcs[src])
    : [];
  const showSub = displayName.toLowerCase() !== dish.raw.toLowerCase() ? dish.raw : "";

  return (
    <article className="card">
      {imgs.length > 0 ? (
        <div className={imgs.length > 1 ? "media-stack multi" : "media-stack"}>
          {imgs.map((src, i) => {
            const altText = imgs.length > 1 ? `${displayName} (photo ${i + 1})` : displayName;
            return (
              <button
                key={src}
                type="button"
                className="dish-img-btn"
                onClick={() => onEnlarge(src, displayName)}
                aria-label={`Enlarge photo of ${displayName}`}
              >
                <img
                  src={src}
                  alt={altText}
                  loading="lazy"
                  decoding="async"
                  onError={() => setFailedSrcs((prev) => ({ ...prev, [src]: true }))}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <PlatePlaceholder dishName={displayName} />
      )}
      <div className="card-body">
        <h3 className="dish-name">{displayName}</h3>
        {showSub && <span className="dish-sub">Menu: {showSub}</span>}
      </div>
    </article>
  );
}
