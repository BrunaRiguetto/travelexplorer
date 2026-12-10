// Remembers recent searches and shows them as quick-search buttons
import { loadItem, saveItem } from "../services/storage.js";

const RECENT_KEY = "travelexplorer-recent-searches";
const MAX_RECENT = 5;

/**
 * @returns {string[]} Recent search terms, newest first
 */
export function getRecentSearches() {
  const list = loadItem(RECENT_KEY, []);
  return Array.isArray(list) ? list : [];
}

/**
 * Remember a search term (most recent first, no duplicates, max 5).
 * @param {string} query
 */
export function addRecentSearch(query) {
  const term = query.trim();
  if (!term) return;

  const others = getRecentSearches().filter(
    (item) => item.toLowerCase() !== term.toLowerCase()
  );

  saveItem(RECENT_KEY, [term, ...others].slice(0, MAX_RECENT));
}

/**
 * Show the recent searches as buttons.
 * @param {HTMLElement} container
 * @param {(term: string) => void} onSelect Called when a term is clicked
 */
export function renderRecentSearches(container, onSelect) {
  container.replaceChildren();

  const searches = getRecentSearches();
  if (!searches.length) return;

  const label = document.createElement("p");
  label.className = "recent-label";
  label.textContent = "Recent searches:";

  const list = document.createElement("ul");
  list.className = "recent-list";

  searches.forEach((term) => {
    const item = document.createElement("li");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "button-secondary recent-button";
    button.textContent = term;
    button.addEventListener("click", () => onSelect(term));

    item.append(button);
    list.append(item);
  });

  container.append(label, list);
}