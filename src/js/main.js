// Application entry point: wires modules and event listeners together
import { showView, initNavigation } from "./modules/navigation.js";
import { searchCities } from "./api/geoapify.js";
import { getTopAttractions } from "./api/wikipedia.js";
import { getCountryInfo } from "./api/countries.js";
import {
  renderCityResults,
  renderAttractions,
  renderCountryInfo,
  renderMessage,
} from "./modules/rendering.js";

// HTML elements
const searchForm = document.querySelector("#search-form");
const citySearch = document.querySelector("#city-search");
const searchResults = document.querySelector("#search-results");
const cityName = document.querySelector("#city-name");
const cityLocation = document.querySelector("#city-location");
const countryInfo = document.querySelector("#country-info");
const attractionsContainer = document.querySelector("#attractions-list");
const favoriteButton = document.querySelector("#add-to-favorites");
const backButton = document.querySelector("#back-to-search");

const FAVORITES_KEY = "travelexplorer-favorites";
const FAVORITE_LABEL = "Add to Favorites";

let selectedCity = null;

/**
 * Search for cities and display the results.
 * @param {SubmitEvent} event
 */
async function handleSearch(event) {
  event.preventDefault();

  const query = citySearch.value.trim();
  if (!query) return;

  renderMessage(searchResults, "Searching cities...");

  try {
    const cities = await searchCities(query);
    renderCityResults(cities, searchResults, selectCity);
  } catch (error) {
    renderMessage(searchResults, error.message);
  }
}

/**
 * Open the details view for a city and load its data.
 * @param {object} city
 */
async function selectCity(city) {
  selectedCity = city;
  favoriteButton.textContent = FAVORITE_LABEL;

  showView("details-view");

  cityName.textContent = city.city || city.name || "Selected city";
  cityLocation.textContent = [city.state, city.country]
    .filter(Boolean)
    .join(", ");
  renderMessage(countryInfo, "Loading country information...");
  renderMessage(attractionsContainer, "Loading attractions...");

  try {
    const country = await getCountryInfo(city.country, city.country_code);
    renderCountryInfo(country, countryInfo);
  } catch (error) {
    console.error("Country lookup failed:", error);
    renderMessage(countryInfo, "Country information unavailable.");
  }

  try {
    const attractions = await getTopAttractions(
      city.lat,
      city.lon,
      city.city || city.name
    );
    renderAttractions(attractions, attractionsContainer);
  } catch (error) {
    renderMessage(attractionsContainer, error.message);
  }
}

/**
 * Save the selected city to localStorage favorites.
 */
function handleFavorite() {
  if (!selectedCity) return;

  const favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  const alreadySaved = favorites.some(
    (city) => city.place_id === selectedCity.place_id
  );

  if (alreadySaved) {
    favoriteButton.textContent = "Already in favorites";
    return;
  }

  favorites.push(selectedCity);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  favoriteButton.textContent = "Added to favorites!";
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

// Initialize application
showView("search-view");
setupEventListeners();