// Application entry point: wires modules and event listeners together
import {
  getInitialView,
  showView,
  initNavigation,
} from "./modules/navigation.js";
import { searchCities } from "./api/geoapify.js";
import { getTopAttractions } from "./api/wikipedia.js";
import { getCountryInfo } from "./api/countries.js";
import {
  getFavorites,
  isFavorite,
  removeFavorite,
  toggleFavorite,
} from "./modules/favorites.js";
import { addRecentSearch, renderRecentSearches } from "./modules/history.js";
import { loadItem, saveItem } from "./services/storage.js";
import {
  renderAttractions,
  renderCityResults,
  renderCountryInfo,
  renderMessage,
  renderSavedList,
} from "./modules/rendering.js";

// HTML elements
const searchForm = document.querySelector("#search-form");
const citySearch = document.querySelector("#city-search");
const recentSearches = document.querySelector("#recent-searches");
const searchResults = document.querySelector("#search-results");
const cityName = document.querySelector("#city-name");
const cityLocation = document.querySelector("#city-location");
const countryInfo = document.querySelector("#country-info");
const attractionsContainer = document.querySelector("#attractions-list");
const favoriteButton = document.querySelector("#add-to-favorites");
const backButton = document.querySelector("#back-to-search");
const savedCitiesList = document.querySelector("#saved-cities-list");
const savedAttractionsList = document.querySelector("#saved-attractions-list");

const LAST_CITY_KEY = "travelexplorer-last-city";

let selectedCity = null;

/**
 * Convert a Geoapify result, or a saved city, into one consistent shape.
 * @param {object} city
 * @returns {object}
 */
function toCity(city) {
  return {
    id: city.id || city.place_id,
    name: city.city || city.name || "Selected city",
    subtitle: [city.state, city.country].filter(Boolean).join(", "),
    state: city.state,
    country: city.country,
    country_code: city.country_code,
    lat: city.lat,
    lon: city.lon,
  };
}

/**
 * Show "Add" or "Remove" on the city button, depending on what is saved.
 */
function updateFavoriteButton() {
  if (!selectedCity) return;

  favoriteButton.textContent = isFavorite("cities", selectedCity.id)
    ? "Remove from Favorites"
    : "Add to Favorites";
}

/**
 * Redraw the saved destinations and attractions in the Planner view.
 */
function refreshSavedLists() {
  renderSavedList(getFavorites("cities"), savedCitiesList, {
    emptyMessage:
      "No saved destinations yet. Explore a city and add it to your favorites.",
    openLabel: "Explore",
    onOpen: selectCity,
    onRemove: (item) => {
      removeFavorite("cities", item.id);
      updateFavoriteButton();
      refreshSavedLists();
    },
  });

  renderSavedList(getFavorites("attractions"), savedAttractionsList, {
    emptyMessage:
      "No saved attractions yet. Use the Save button on an attraction card.",
    onRemove: (item) => {
      removeFavorite("attractions", item.id);
      refreshSavedLists();
    },
  });
}

/**
 * Save or unsave an attraction.
 * @param {object} attraction
 * @returns {boolean} True if the attraction is saved afterwards
 */
function handleAttractionToggle(attraction) {
  const saved = toggleFavorite("attractions", {
    id: attraction.id,
    name: attraction.name,
    subtitle: selectedCity ? selectedCity.name : "",
  });

  refreshSavedLists();
  return saved;
}

/**
 * Search for cities, display the results, and remember the search.
 * @param {string} query
 */
async function runSearch(query) {
  const term = query.trim();
  if (!term) return;

  renderMessage(searchResults, "Searching cities...");

  try {
    const cities = await searchCities(term);
    renderCityResults(cities, searchResults, selectCity);

    if (cities.length) {
      addRecentSearch(term);
      renderRecentSearches(recentSearches, handleRecentSearch);
    }
  } catch (error) {
    renderMessage(searchResults, error.message);
  }
}

/**
 * Handle the search form being submitted.
 * @param {SubmitEvent} event
 */
function handleSearch(event) {
  event.preventDefault();
  runSearch(citySearch.value);
}

/**
 * Run a search again when a recent search button is clicked.
 * @param {string} term
 */
function handleRecentSearch(term) {
  citySearch.value = term;
  runSearch(term);
}

/**
 * Open the details view for a city and load its data.
 * @param {object} city
 */
async function selectCity(city) {
  selectedCity = toCity(city);
  saveItem(LAST_CITY_KEY, selectedCity);
  updateFavoriteButton();

  showView("details-view");

  cityName.textContent = selectedCity.name;
  cityLocation.textContent = selectedCity.subtitle;
  renderMessage(countryInfo, "Loading country information...");
  renderMessage(attractionsContainer, "Loading attractions...");

  try {
    const country = await getCountryInfo(
      selectedCity.country,
      selectedCity.country_code
    );
    renderCountryInfo(country, countryInfo);
  } catch (error) {
    console.error("Country lookup failed:", error);
    renderMessage(countryInfo, "Country information unavailable.");
  }

  try {
    const attractions = await getTopAttractions(
      selectedCity.lat,
      selectedCity.lon,
      selectedCity.name
    );
    renderAttractions(attractions, attractionsContainer, {
      onToggle: handleAttractionToggle,
      isSaved: (attraction) => isFavorite("attractions", attraction.id),
    });
  } catch (error) {
    renderMessage(attractionsContainer, error.message);
  }
}

/**
 * Save the selected city, or remove it if it is already saved.
 */
function handleFavorite() {
  if (!selectedCity) return;

  toggleFavorite("cities", selectedCity);
  updateFavoriteButton();
  refreshSavedLists();
}

/**
 * Register every event listener in one place.
 */
function setupEventListeners() {
  initNavigation();
  searchForm.addEventListener("submit", handleSearch);
  favoriteButton.addEventListener("click", handleFavorite);
  backButton.addEventListener("click", () => showView("search-view"));
}

/**
 * Show the right view when the page loads. A refresh on the city page
 * restores the last viewed city from localStorage.
 */
function initApp() {
  setupEventListeners();
  refreshSavedLists();
  renderRecentSearches(recentSearches, handleRecentSearch);

  const initialView = getInitialView();
  const lastCity = loadItem(LAST_CITY_KEY, null);

  if (initialView === "details-view" && lastCity) {
    selectCity(lastCity);
  } else {
    showView(initialView === "details-view" ? "search-view" : initialView);
  }
}

initApp();