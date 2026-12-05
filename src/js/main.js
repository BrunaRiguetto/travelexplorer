
import { showView } from "./modules/navigation.js";

import {
  searchCities,
  getAttractions,
} from "./api/geoapify.js";

import { getCountryInfo } from "./api/countries.js";

import {
  renderCityResults,
  renderAttractions,
  renderMessage,
} from "./modules/rendering.js";

// HTML elements
const searchForm = document.querySelector("#search-form");
const citySearch = document.querySelector("#city-search");
const searchResults = document.querySelector("#search-results");
const cityName = document.querySelector("#city-name");
const cityCountry = document.querySelector("#city-country");
const cityCurrency = document.querySelector("#city-currency");
const attractionsContainer = document.querySelector("#city-attractions");
const favoriteButton = document.querySelector("#add-to-favorites");
const backButton = document.querySelector("#back-to-search");

let selectedCity = null;

// Initialize application
showView("search-view");

// Search event
searchForm.addEventListener("submit", async (event) => {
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
});

// Select city
async function selectCity(city) {
  selectedCity = city;

  showView("details-view");

  cityName.textContent = city.city || city.name;
  cityCountry.textContent = city.country || "Country unavailable";
  cityCurrency.textContent = "Loading country information...";

  renderMessage(attractionsContainer, "Loading attractions...");

  try {
    const country = await getCountryInfo(city.country);

    const currencies = country.currencies
      ? Object.values(country.currencies)
          .map((currency) => `${currency.name} (${currency.symbol || ""})`)
          .join(", ")
      : "Not available";

    cityCurrency.textContent = `Currency: ${currencies}`;
  } catch (error) {
    cityCurrency.textContent = "Currency information unavailable.";
  }

  try {
    const attractions = await getAttractions(city.lat, city.lon);

    renderAttractions(attractions, attractionsContainer);
  } catch (error) {
    renderMessage(attractionsContainer, error.message);
  }
}

// Save favorite
favoriteButton.addEventListener("click", () => {
  if (!selectedCity) return;

  const favorites = JSON.parse(
    localStorage.getItem("travelexplorer-favorites") || "[]"
  );

  const alreadySaved = favorites.some(
    (city) => city.place_id === selectedCity.place_id
  );

  if (!alreadySaved) {
    favorites.push(selectedCity);

    localStorage.setItem(
      "travelexplorer-favorites",
      JSON.stringify(favorites)
    );

    favoriteButton.textContent = "Added to favorites!";
  } else {
    favoriteButton.textContent = "Already in favorites";
  }
});

// Back to search
backButton.addEventListener("click", () => {
  showView("search-view");
});
