// REST Countries API service (v5)
const BASE_URL = "https://api.restcountries.com/countries/v5";
const API_KEY = import.meta.env.VITE_RESTCOUNTRIES_API_KEY;

// Only request the fields the country card displays
const FIELDS = [
  "names.common",
  "capitals",
  "region",
  "subregion",
  "currencies",
  "languages",
  "population",
  "flag.url_svg",
  "flag.url_png",
  "flag.description",
].join(",");

// Cache results so repeated visits don't use up the monthly request quota
const cache = new Map();

/**
 * Request one country record from the v5 API.
 * @param {string} path Lookup path, e.g. "codes.alpha_2/fr"
 * @returns {Promise<object>} The first matching country
 * @throws {Error} If the key is missing, the request fails, or nothing matches
 */
async function request(path) {
  if (!API_KEY) {
    throw new Error("REST Countries API key is missing.");
  }

  const response = await fetch(`${BASE_URL}/${path}?response_fields=${FIELDS}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });

  if (!response.ok) {
    throw new Error("Unable to load country information.");
  }

  const body = await response.json();
  const country = body.data?.objects?.[0];

  if (!country) {
    throw new Error("Country not found.");
  }

  return country;
}

/**
 * Get country details. Uses the ISO alpha-2 code when available (exact match),
 * otherwise falls back to an exact common-name lookup.
 * @param {string} countryName
 * @param {string} [countryCode] ISO alpha-2 code, e.g. "fr"
 * @returns {Promise<object>}
 */
export async function getCountryInfo(countryName, countryCode) {
  const cacheKey = (countryCode || countryName).toLowerCase();

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const path = countryCode
    ? `codes.alpha_2/${encodeURIComponent(countryCode)}`
    : `names.common/${encodeURIComponent(countryName)}`;

  const country = await request(path);
  cache.set(cacheKey, country);
  return country;
}