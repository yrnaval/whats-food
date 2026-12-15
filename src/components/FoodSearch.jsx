import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  findDishOccurrences,
  formatWaitSummary,
  getSearchSuggestions
} from "../utils/search";
import { triggerReminderDownload } from "../utils/reminders";
import MealBody from "./MealBody";

export default function FoodSearch({ now, onJumpToDay, onActiveMatchChange }) {
  const [inputValue, setInputValue] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [selectedOccIdx, setSelectedOccIdx] = useState(0);
  const containerRef = useRef(null);

  const suggestions = useMemo(
    () => getSearchSuggestions(inputValue, 8),
    [inputValue]
  );

  const nowMinuteKey = now ? Math.floor(now.getTime() / 60000) : 0;

  const occurrences = useMemo(
    () => (activeQuery ? findDishOccurrences(activeQuery, new Date(nowMinuteKey * 60000)) : []),
    [activeQuery, nowMinuteKey]
  );

  const selectedOcc = occurrences[selectedOccIdx] || occurrences[0] || null;

  useEffect(() => {
    onActiveMatchChange(selectedOcc);
  }, [selectedOcc, onActiveMatchChange]);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function runSearch(queryText, displayLabel) {
    const q = (queryText || "").trim();
    if (!q) return;
    setInputValue(displayLabel || q);
    setActiveQuery(q);
    setSelectedOccIdx(0);
    setIsOpen(false);
    setHighlightIdx(-1);
  }

  function clearSearch() {
    setInputValue("");
    setActiveQuery("");
    setSelectedOccIdx(0);
    setIsOpen(false);
    setHighlightIdx(-1);
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowDown" && suggestions.length > 0) {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length > 0) {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && highlightIdx >= 0 && suggestions[highlightIdx]) {
        const picked = suggestions[highlightIdx];
        runSearch(picked.query, picked.label);
      } else {
        runSearch(inputValue);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setHighlightIdx(-1);
    }
  }

  const waitInfo = selectedOcc ? formatWaitSummary(selectedOcc) : null;
  const formattedDate = selectedOcc
    ? `${selectedOcc.dayName}, ${selectedOcc.date.getDate()} ${selectedOcc.date.toLocaleString("en", { month: "long" })}`
    : "";
  const remindDishName = selectedOcc
    ? selectedOcc.matchedDishes.length === 1
      ? selectedOcc.matchedDishes[0].raw
      : activeQuery.trim()
    : "";

  function handleDishRemind() {
    if (!selectedOcc) return;
    triggerReminderDownload({
      date: selectedOcc.date,
      mealKey: selectedOcc.mealKey,
      menuRow: selectedOcc.menuRow,
      dishName: remindDishName,
      now
    });
  }

  return (
    <section className="search-box" ref={containerRef} aria-label="Search mess food">
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(inputValue);
        }}
      >
        <div className="search-input-wrap">
          <svg className="search-ico" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            className="search-input"
            placeholder="Search a dish (e.g. paneer, idli, biryani, gulab jamun)..."
            aria-label="Search food in mess menu"
            aria-autocomplete="list"
            aria-expanded={isOpen && suggestions.length > 0}
            value={inputValue}
            onFocus={() => {
              if (inputValue.trim()) setIsOpen(true);
            }}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val);
              setHighlightIdx(-1);
              setIsOpen(Boolean(val.trim()));
              if (!val.trim()) {
                setActiveQuery("");
                setSelectedOccIdx(0);
              }
            }}
            onKeyDown={handleKeyDown}
          />
          {inputValue && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              ×
            </button>
          )}
        </div>
        <button type="submit" className="search-btn">
          Find
        </button>
      </form>

      {isOpen && inputValue.trim().length > 0 && (
        <div className="suggest-pop" role="listbox" aria-label="Suggested dishes and keywords">
          {suggestions.length > 0 ? (
            <>
              <div className="suggest-hint">Tap a keyword to find the earliest meal:</div>
              <div className="suggest-list">
                {suggestions.map((item, idxNum) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idxNum === highlightIdx}
                    className={`suggest-pill${idxNum === highlightIdx ? " active" : ""}${item.kind === "keyword" ? " kw" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      runSearch(item.query, item.label);
                    }}
                  >
                    <span>{item.label}</span>
                    {item.kind === "keyword" && (
                      <small>{item.mealCount} meals</small>
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="suggest-empty">
              No matching keyword found for “{inputValue.trim()}”
            </div>
          )}
        </div>
      )}

      {activeQuery && (
        <div className="search-result" role="region" aria-live="polite">
          {selectedOcc && waitInfo ? (
            <>
              <div className="sr-head">
                <div>
                  <span className="wait-badge">{waitInfo.badge}</span>
                  <h3 className="sr-title">{waitInfo.headline}</h3>
                  <p className="sr-meta">
                    {formattedDate} · Menu {selectedOcc.cycle} of 2 · {selectedOcc.timing}
                  </p>
                </div>
                <div className="sr-actions">
                  <button
                    type="button"
                    className="sr-remind"
                    onClick={handleDishRemind}
                    aria-label={`Add iPhone reminder for ${remindDishName}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    Add Reminder · {remindDishName}
                  </button>
                  <Link
                    className="vimg"
                    to={`/images?day=${selectedOcc.dayName.toLowerCase()}&cycle=${selectedOcc.cycle}&meal=${selectedOcc.mealKey}&sel=${selectedOcc.dayOffset}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="8.5" cy="10.5" r="1.5" />
                      <path d="M21 15l-5-5-6 6-3-3-4 4" />
                    </svg>
                    View Images
                  </Link>
                  <button
                    type="button"
                    className="sr-jump"
                    onClick={() => onJumpToDay(selectedOcc.dayOffset)}
                  >
                    Show full day in menu
                  </button>
                  <button
                    type="button"
                    className="sr-close"
                    aria-label="Close search result"
                    onClick={clearSearch}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="sr-meal-wrap">
                <div className="sr-meal-label">
                  Full {selectedOcc.mealLabel} menu ({formattedDate}):
                </div>
                <div className="sr-meal-card">
                  <MealBody
                    mealKey={selectedOcc.mealKey}
                    menuRow={selectedOcc.menuRow}
                    date={selectedOcc.date}
                    highlightTerms={selectedOcc.highlightTerms}
                  />
                </div>
              </div>

              {occurrences.length > 1 && (
                <div className="sr-also">
                  <span className="sr-also-label">Also upcoming:</span>
                  {occurrences.slice(0, 6).map((occ, idxNum) => (
                    <button
                      key={occ.id}
                      type="button"
                      className={`sr-also-chip${idxNum === selectedOccIdx ? " active" : ""}`}
                      onClick={() => setSelectedOccIdx(idxNum)}
                    >
                      {occ.dayOffset === 0
                        ? `Today · ${occ.mealLabel}`
                        : occ.dayOffset === 1
                          ? `Tomorrow · ${occ.mealLabel}`
                          : `${occ.dayName.slice(0, 3)} ${occ.date.getDate()} · ${occ.mealLabel} (${occ.dayOffset}d)`}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="sr-empty">
              <p>
                No upcoming meals in the next 14 days match <strong>“{activeQuery}”</strong>.
              </p>
              <button type="button" className="sr-close" onClick={clearSearch}>
                Clear search
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
