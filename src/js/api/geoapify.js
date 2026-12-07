
const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

console.log("API key loaded:", Boolean(API_KEY));

const BASE_URL = "https://api.geoapify.com/v1";

// Search for cities
export async function searchCities(city) {
  if (!city.trim()) {
    throw new Error("Please enter a city name.");
  }

  const params = new URLSearchParams({
    text: city,
    type: "city",
    format: "json",
    apiKey: API_KEY,
  });

  const response = await fetch(
    `${BASE_URL}/geocode/search?${params}`
  );

  if (!response.ok) {
    throw new Error("Unable to search for cities.");
  }

  const data = await response.json();
  return data.results || [];
}

// Search for attractions near a selected city
export async function getAttractions(lat, lon) {
  const params = new URLSearchParams({
    categories: "tourism.attraction",
    filter: `circle:${lon},${lat},5000`,
    limit: "20",
    apiKey: API_KEY,
  });

  const response = await fetch(
    `https://api.geoapify.com/v2/places?${params}`
  );

  if (!response.ok) {
  const error = await response.text();
  console.error("Geoapify response:", response.status, error);
  throw new Error(`Geoapify error: ${response.status}`);
}

  const data = await response.json();
  return data.features || [];
}
