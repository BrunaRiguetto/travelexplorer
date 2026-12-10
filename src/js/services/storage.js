// Safe wrapper around localStorage (it can fail in private mode or when full)

/**
 * Load any saved value.
 * @param {string} key
 * @param {*} fallback Returned if nothing valid is saved
 * @returns {*}
 */
export function loadItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Save any value.
 * @param {string} key
 * @param {*} value
 * @returns {boolean} True if the value was saved
 */
export function saveItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load a saved list.
 * @param {string} key
 * @returns {object[]} The list, or an empty list if nothing valid is saved
 */
export function loadList(key) {
  const value = loadItem(key, []);
  return Array.isArray(value) ? value : [];
}

/**
 * Save a list.
 * @param {string} key
 * @param {object[]} list
 * @returns {boolean} True if the list was saved
 */
export function saveList(key, list) {
  return saveItem(key, list);
}