// Geoapify API service (city search and attractions)
const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;
const GEOCODE_URL = "https://api.geoapify.com/v1/geocode/search";
const PLACES_URL = "https://api.geoapify.com/v2/places";
// How many attractions to show, and how wide to look before ranking them
const MAX_ATTRACTIONS = 20;
const SEARCH_RADIUS_METERS = 10000;

/**
 * Make sure the API key was loaded at build time.
 * @throws {Error} If the key is missing
 */
function checkApiKey() {
  if (!API_KEY) {
    throw new Error("Geoapify API key is missing.");
  }
}

/**
 * Search for cities by name.
 * @param {string} city
 * @returns {Promise<object[]>} Matching cities
 */
export async function searchCities(city) {
  if (!city.trim()) {
    throw new Error("Please enter a city name.");
  }

  checkApiKey();

  const params = new URLSearchParams({
    text: city,
    type: "city",
    format: "json",
    lang: "en",
    limit: "10",
    apiKey: API_KEY,
  });

  const response = await fetch(`${GEOCODE_URL}?${params}`);

  if (!response.ok) {
    throw new Error("Unable to search for cities.");
  }

  const data = await response.json();
  return data.results || [];
}

/**
 * Find tourist attractions within 5 km of a location.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object[]>} GeoJSON features
 */
/**
 * Estimate how well known a place is. Famous places are usually linked
 * to Wikipedia/Wikidata in the map data, and often have a website.
 * @param {object} feature GeoJSON feature from Geoapify
 * @returns {number} Higher means more notable
 */
function notabilityScore(feature) {
  const wiki = feature.properties.wiki_and_media || {};
  let score = 0;

  if (wiki.wikipedia) score += 3;
  if (wiki.wikidata) score += 2;
  if (wiki.wikimedia_commons) score += 1;
  if (feature.properties.website) score += 1;

  return score;
}

/**
 * Find the most notable sights and museums near a location.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object[]>} GeoJSON features, most notable first
 */
export async function getAttractions(lat, lon) {
  checkApiKey();

  const params = new URLSearchParams({
    categories: "tourism.sights,entertainment.museum",
    conditions: "named",
    filter: `circle:${lon},${lat},${SEARCH_RADIUS_METERS}`,
    bias: `proximity:${lon},${lat}`,
    limit: "50",
    apiKey: API_KEY,
  });

  const response = await fetch(`${PLACES_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Unable to load attractions (error ${response.status}).`);
  }

  const data = await response.json();

  // Drop duplicate names (the same place can be mapped more than once)
  const seen = new Set();
  const unique = (data.features || []).filter((feature) => {
    const name = feature.properties.name?.toLowerCase();
    if (!name || seen.has(name)) return false;
    seen.add(name);
    return true;
  });

  // Most notable first. Ties keep the distance order from the API.
  return unique
    .sort((a, b) => notabilityScore(b) - notabilityScore(a))
    .slice(0, MAX_ATTRACTIONS);
}