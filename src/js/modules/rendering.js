// Functions that build and display interface elements
import {
  formatCapitals,
  formatCurrencies,
  formatLanguages,
  formatPopulation,
} from "../utils/format.js";

/**
 * Create a card whose fade-in is staggered by its position in the list.
 * @param {string} className
 * @param {number} index
 * @returns {HTMLElement}
 */
function createCard(className, index) {
  const card = document.createElement("article");
  card.className = className;
  card.style.setProperty("--card-index", Math.min(index, 10));
  return card;
}

/**
 * Render a grid of city cards.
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

  const grid = document.createElement("div");
  grid.className = "card-grid";

  cities.forEach((city, index) => {
    const cityName = city.city || city.name || "Unknown city";
    const card = createCard("city-card", index);

    const name = document.createElement("h3");
    name.textContent = cityName;

    const location = document.createElement("p");
    location.textContent = [city.state, city.country].filter(Boolean).join(", ");

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `Explore ${cityName}`;
    button.addEventListener("click", () => onSelect(city));

    card.append(name, location, button);
    grid.appendChild(card);
  });

  container.appendChild(grid);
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
 * Render a grid of attraction cards (most popular first).
 * @param {object[]} attractions From getTopAttractions()
 * @param {HTMLElement} container
 */
export function renderAttractions(attractions, container) {
  container.replaceChildren();

  if (!attractions.length) {
    container.textContent = "No attractions found nearby.";
    return;
  }

  const grid = document.createElement("div");
  grid.className = "card-grid";

  attractions.forEach((attraction, index) => {
    const card = createCard("attraction-card", index);

    if (attraction.thumbnail) {
      const image = document.createElement("img");
      image.src = attraction.thumbnail;
      image.alt = ""; // Decorative: the name is in the heading below
      image.loading = "lazy";
      image.width = 400;
      image.height = 250;
      image.className = "attraction-image";
      card.append(image);
    }

    const rank = document.createElement("span");
    rank.className = "tag";
    rank.textContent = `#${index + 1}`;

    const name = document.createElement("h4");
    name.textContent = attraction.name;
    card.append(rank, name);

    if (attraction.description) {
      const description = document.createElement("p");
      description.className = "attraction-description";
      description.textContent = attraction.description;
      card.append(description);
    }

    const links = document.createElement("div");
    links.className = "card-links";

    const wikiLink = document.createElement("a");
    wikiLink.className = "wiki-link";
    wikiLink.href = attraction.url;
    wikiLink.target = "_blank";
    wikiLink.rel = "noopener noreferrer";
    wikiLink.textContent = "Read more";

    const mapLink = document.createElement("a");
    mapLink.className = "map-link";
    mapLink.href = `https://www.openstreetmap.org/?mlat=${attraction.lat}&mlon=${attraction.lon}#map=17/${attraction.lat}/${attraction.lon}`;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "View on map";

    // Extra context for screen readers
    [wikiLink, mapLink].forEach((link) => {
      const hint = document.createElement("span");
      hint.className = "visually-hidden";
      hint.textContent = ` about ${attraction.name} (opens in a new tab)`;
      link.append(hint);
      links.append(link);
    });

    card.append(links);
    grid.appendChild(card);
  });

  container.appendChild(grid);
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

  const heading = document.createElement("div");
  heading.className = "country-heading";

  if (flagUrl) {
    const flag = document.createElement("img");
    flag.src = flagUrl;
    flag.alt = country.flag.description || `Flag of ${countryName}`;
    flag.width = 72;
    flag.height = 48;
    flag.className = "country-flag";
    heading.append(flag);
  }

  const title = document.createElement("h4");
  title.textContent = countryName;
  heading.append(title);

  const facts = document.createElement("dl");
  facts.className = "country-facts";

  const rows = [
    ["Capital", formatCapitals(country.capitals)],
    ["Region", [country.subregion, country.region].filter(Boolean).join(", ")],
    ["Currency", formatCurrencies(country.currencies)],
    ["Languages", formatLanguages(country.languages)],
    ["Population", formatPopulation(country.population)],
  ];

  rows.forEach(([label, value]) => {
    // A div around each dt/dd pair is valid HTML and lets CSS lay them out in a grid
    const fact = document.createElement("div");
    fact.className = "country-fact";

    const term = document.createElement("dt");
    term.textContent = label;

    const description = document.createElement("dd");
    description.textContent = value || "Not available";

    fact.append(term, description);
    facts.append(fact);
  });

  card.append(heading, facts);
  container.appendChild(card);
}