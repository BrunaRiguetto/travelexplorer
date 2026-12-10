// Manages the user's saved destinations and attractions
import { loadList, saveList } from "../services/storage.js";

const KEYS = {
  cities: "travelexplorer-saved-cities",
  attractions: "travelexplorer-saved-attractions",
};

/**
 * @param {"cities"|"attractions"} type
 * @returns {object[]} Saved items of that type
 */
export function getFavorites(type) {
  return loadList(KEYS[type]);
}

/**
 * @param {"cities"|"attractions"} type
 * @param {string|number} id
 * @returns {boolean} True if an item with this id is saved
 */
export function isFavorite(type, id) {
  return getFavorites(type).some((item) => item.id === id);
}

/**
 * Remove a saved item.
 * @param {"cities"|"attractions"} type
 * @param {string|number} id
 */
export function removeFavorite(type, id) {
  saveList(
    KEYS[type],
    getFavorites(type).filter((item) => item.id !== id)
  );
}

/**
 * Save the item, or remove it if it is already saved.
 * @param {"cities"|"attractions"} type
 * @param {{id: string|number}} item
 * @returns {boolean} True if the item is saved after the call
 */
export function toggleFavorite(type, item) {
  if (isFavorite(type, item.id)) {
    removeFavorite(type, item.id);
    return false;
  }

  saveList(KEYS[type], [...getFavorites(type), item]);
  return true;
}