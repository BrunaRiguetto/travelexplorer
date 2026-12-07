// Geoapify API service (city search and attractions)
const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;
const GEOCODE_URL = "https://api.geoapify.com/v1/geocode/search";
const PLACES_URL = "https://api.geoapify.com/v2/places";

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
export async function getAttractions(lat, lon) {
  checkApiKey();

  const params = new URLSearchParams({
    categories: "tourism.attraction",
    filter: `circle:${lon},${lat},5000`,
    bias: `proximity:${lon},${lat}`,
    limit: "20",
    apiKey: API_KEY,
  });

  const response = await fetch(`${PLACES_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Unable to load attractions (error ${response.status}).`);
  }

  const data = await response.json();
  return (data.features || []).filter((feature) => feature.properties.name);
}