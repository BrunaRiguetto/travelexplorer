// Functions that build and display interface elements
import {
  formatCapitals,
  formatCurrencies,
  formatLanguages,
  formatPopulation,
} from "../utils/format.js";

/**
 * Render a list of city cards.
 * @param {object[]} cities
 * @param {HTMLElement} container
 * @param {(city: object) => void} onSelect Called when a city is chosen
 */
export function renderCityResults(cities, container, onSelect) {
  container.replaceChildren();

  if (!cities.length) {
    container.textContent = "No cities found. Try another search.";
    return;
  }

  cities.forEach((city) => {
    const card = document.createElement("article");
    card.className = "city-card";

    const name = document.createElement("h3");
    name.textContent = city.city || city.name || "Unknown city";

    const country = document.createElement("p");
    country.textContent = city.country || "";

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Explore destination";

    button.addEventListener("click", () => onSelect(city));

    card.append(name, country, button);
    container.appendChild(card);
  });
}

/**
 * Show a simple text message (loading, error, empty state).
 * @param {HTMLElement} container
 * @param {string} message
 */
export function renderMessage(container, message) {
  container.textContent = message;
}

/**
 * Render a list of attraction cards.
 * @param {object[]} attractions GeoJSON features from Geoapify
 * @param {HTMLElement} container
 */
export function renderAttractions(attractions, container) {
  container.replaceChildren();

  if (!attractions.length) {
    container.textContent = "No attractions found nearby.";
    return;
  }

  attractions.forEach((attraction) => {
    const properties = attraction.properties;

    const card = document.createElement("article");
    card.className = "attraction-card";

    const name = document.createElement("h4");
    name.textContent = properties.name || "Unnamed attraction";

    const address = document.createElement("p");
    address.textContent = properties.formatted || "";

    card.append(name, address);
    container.appendChild(card);
  });
}

/**
 * Render a country information card (flag, capital, region, etc.).
 * @param {object} country REST Countries v5 data
 * @param {HTMLElement} container
 */
export function renderCountryInfo(country, container) {
  container.replaceChildren();

  const card = document.createElement("article");
  card.className = "country-card";

  const countryName = country.names?.common || "Country";
  const flagUrl = country.flag?.url_svg || country.flag?.url_png;

  if (flagUrl) {
    const flag = document.createElement("img");
    flag.src = flagUrl;
    flag.alt = country.flag.description || `Flag of ${countryName}`;
    flag.width = 96;
    flag.height = 64;
    flag.className = "country-flag";
    card.append(flag);
  }

  const title = document.createElement("h4");
  title.textContent = countryName;

  const details = document.createElement("dl");

  const rows = [
    ["Capital", formatCapitals(country.capitals)],
    ["Region", [country.subregion, country.region].filter(Boolean).join(", ")],
    ["Currency", formatCurrencies(country.currencies)],
    ["Languages", formatLanguages(country.languages)],
    ["Population", formatPopulation(country.population)],
  ];

  rows.forEach(([label, value]) => {
    const term = document.createElement("dt");
    term.textContent = label;

    const description = document.createElement("dd");
    description.textContent = value || "Not available";

    details.append(term, description);
  });

  card.append(title, details);
  container.appendChild(card);
}