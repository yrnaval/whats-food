import { getHighlightParts } from "../utils/search";

function cap(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed[0].toUpperCase() + trimmed.slice(1) : "";
}

function HighlightedText({ text, highlightTerms }) {
  if (!highlightTerms || highlightTerms.length === 0) return text;
  const parts = getHighlightParts(text, highlightTerms);
  return parts.map((part, idx) =>
    part.match ? (
      <mark key={idx} className="hl">
        {part.text}
      </mark>
    ) : (
      <span key={idx}>{part.text}</span>
    )
  );
}

function CommaList({ str, highlightTerms }) {
  return (
    <ul>
      {str.split(", ").map((item, i) => (
        <li key={i}>
          <HighlightedText text={cap(item)} highlightTerms={highlightTerms} />
        </li>
      ))}
    </ul>
  );
}

function BreakfastList({ str, highlightTerms }) {
  const parts = str
    .replace(/(mooli|aloo|gobhi)\/(onion|mooli)/g, "$1 or $2")
    .split("/");
  return (
    <ul>
      {parts.map((item, i) => (
        <li key={i}>
          <HighlightedText text={cap(item)} highlightTerms={highlightTerms} />
        </li>
      ))}
    </ul>
  );
}

export default function MealBody({ mealKey, menuRow, date, highlightTerms }) {
  const cof = [9, 10, 11, 0, 1, 2].includes(date.getMonth())
    ? "Tea and coffee"
    : "Tea and a cold drink";

  if (mealKey === "breakfast") {
    return (
      <>
        <BreakfastList str={menuRow[0]} highlightTerms={highlightTerms} />
        <p className="t">Jam, masala tea, coffee</p>
      </>
    );
  }

  if (mealKey === "lunch") {
    const lunchParts = menuRow[2].split(";");
    return (
      <>
        <div className="k">South Indian</div>
        <CommaList str={lunchParts[0]} highlightTerms={highlightTerms} />
        <div className="k">North Indian</div>
        <CommaList str={lunchParts[1]} highlightTerms={highlightTerms} />
      </>
    );
  }

  if (mealKey === "snacks") {
    return (
      <>
        <CommaList str={menuRow[1]} highlightTerms={highlightTerms} />
        <p className="t">{cof}</p>
      </>
    );
  }

  if (mealKey === "dinner") {
    const dinnerParts = menuRow[3].split(";");
    return (
      <>
        <div className="dd">
          <div>
            <div className="k">South Indian</div>
            <CommaList str={dinnerParts[0]} highlightTerms={highlightTerms} />
          </div>
          <div>
            <div className="k">North Indian</div>
            <CommaList str={dinnerParts[1]} highlightTerms={highlightTerms} />
          </div>
        </div>
        <div className="k">Dessert</div>
        <CommaList str={menuRow[4]} highlightTerms={highlightTerms} />
      </>
    );
  }

  return null;
}
