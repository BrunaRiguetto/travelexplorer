// Safe wrapper around localStorage (it can fail in private mode or when full)

/**
 * Load a saved list.
 * @param {string} key
 * @returns {object[]} The list, or an empty list if nothing valid is saved
 */
export function loadList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/**
 * Save a list.
 * @param {string} key
 * @param {object[]} list
 * @returns {boolean} True if the list was saved
 */
export function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}