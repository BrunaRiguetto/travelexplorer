// Wikipedia API service: finds the most popular attractions near a location.
// "Popular" = most read on Wikipedia over the last 60 days.
const API_URL = "https://en.wikipedia.org/w/api.php";
const SEARCH_RADIUS_METERS = 3500; // Radius around each search point
const SEARCH_OFFSET_KM = 3; // Distance of the extra search points from the center
const KM_PER_DEGREE = 111; // Approximate length of one degree of latitude
const GEOSEARCH_LIMIT = 500; // Wikipedia's maximum per search
const BATCH_SIZE = 50; // Pages per pageviews request
const CANDIDATES = 40; // Top pages to inspect before filtering
const MAX_ATTRACTIONS = 20;

// Pages that get many views but are not tourist sights, matched on the
// short description Wikipedia gives each page ("Railway station in Rome")
const EXCLUDED_DESCRIPTION =
  /\b(station|airport|university|college|school|hospital|company|municipality|commune|province|region|metropolitan|capital|metro|railway)\b/i;

// Remember results per location so repeat visits don't re-fetch
const cache = new Map();

/**
 * Call the Wikipedia query API.
 * @param {object} params Query parameters
 * @returns {Promise<object>} Parsed JSON response
 * @throws {Error} If the request fails
 */
async function wikipediaRequest(params) {
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*", // Allows requests from the browser (CORS)
    ...params,
  });

  const response = await fetch(`${API_URL}?${query}`);

  if (!response.ok) {
    throw new Error("Unable to load attractions from Wikipedia.");
  }

  return response.json();
}

/**
 * Split a list into groups of a given size.
 * @param {Array} items
 * @param {number} size
 * @returns {Array[]}
 */
function chunk(items, size) {
  const groups = [];
  for (let i = 0; i < items.length; i += size) {
    groups.push(items.slice(i, i + size));
  }
  return groups;
}

/**
 * The city center plus four points around it (north, south, east, west).
 * Searching from several points covers a big city, because Wikipedia only
 * returns the 500 closest articles to each point.
 * @param {number} lat
 * @param {number} lon
 * @returns {number[][]} List of [lat, lon] pairs
 */
function searchCenters(lat, lon) {
  const latStep = SEARCH_OFFSET_KM / KM_PER_DEGREE;
  const lonStep =
    SEARCH_OFFSET_KM / (KM_PER_DEGREE * Math.cos((lat * Math.PI) / 180));

  return [
    [lat, lon],
    [lat + latStep, lon],
    [lat - latStep, lon],
    [lat, lon + lonStep],
    [lat, lon - lonStep],
  ];
}

/**
 * Find geotagged Wikipedia articles around a city, without duplicates.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object[]>} Nearby places (pageid, title, lat, lon)
 */
async function findNearbyPlaces(lat, lon) {
  const searches = searchCenters(lat, lon).map(([centerLat, centerLon]) =>
    wikipediaRequest({
      list: "geosearch",
      gscoord: `${centerLat}|${centerLon}`,
      gsradius: SEARCH_RADIUS_METERS,
      gslimit: GEOSEARCH_LIMIT,
      gsnamespace: 0,
    })
  );

  const responses = await Promise.all(searches);

  // The search areas overlap, so keep each article only once
  const places = new Map();
  responses.forEach((data) => {
    (data.query?.geosearch || []).forEach((place) => {
      places.set(place.pageid, place);
    });
  });

  return [...places.values()];
}

/**
 * Add up the last 60 days of pageviews for a batch of pages.
 * @param {number[]} pageIds
 * @param {Map<number, number>} views Totals are written into this map
 */
async function fetchBatchViews(pageIds, views) {
  let continuation = {};

  // Wikipedia may split the answer across several responses; cap the loop
  for (let attempt = 0; attempt < 5 && continuation; attempt += 1) {
    const data = await wikipediaRequest({
      prop: "pageviews",
      pageids: pageIds.join("|"),
      ...continuation,
    });

    Object.values(data.query?.pages || {}).forEach((page) => {
      const total = Object.values(page.pageviews || {}).reduce(
        (sum, count) => sum + (count || 0),
        0
      );
      views.set(page.pageid, Math.max(views.get(page.pageid) || 0, total));
    });

    continuation = data.continue || null;
  }
}

/**
 * Get total pageviews for many pages (batches run in parallel).
 * @param {number[]} pageIds
 * @returns {Promise<Map<number, number>>} pageId -> total views
 */
async function fetchTotalViews(pageIds) {
  const views = new Map();
  await Promise.all(
    chunk(pageIds, BATCH_SIZE).map((batch) => fetchBatchViews(batch, views))
  );
  return views;
}

/**
 * Get a thumbnail and short description for a list of pages.
 * @param {number[]} pageIds At most 50
 * @returns {Promise<object[]>}
 */
async function fetchDetails(pageIds) {
  const data = await wikipediaRequest({
    prop: "pageimages|description",
    pithumbsize: 400,
    pilimit: pageIds.length,
    pageids: pageIds.join("|"),
  });

  return Object.values(data.query?.pages || {});
}

/**
 * Find the most popular attractions near a location.
 * @param {number} lat
 * @param {number} lon
 * @param {string} [cityName] Used to leave out the city's own article
 * @returns {Promise<object[]>} Attractions, most popular first
 */
export async function getTopAttractions(lat, lon, cityName = "") {
  const cacheKey = `${lat},${lon}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  // 1. Every geotagged article around the city
  const nearby = await findNearbyPlaces(lat, lon);

  if (!nearby.length) {
    return [];
  }

  // 2. Rank them by pageviews and keep the top candidates
  const views = await fetchTotalViews(nearby.map((place) => place.pageid));

  const top = nearby
    .filter((place) => place.title.toLowerCase() !== cityName.toLowerCase())
    .sort((a, b) => (views.get(b.pageid) || 0) - (views.get(a.pageid) || 0))
    .slice(0, CANDIDATES);

  // 3. Add thumbnails and descriptions, then drop non-tourist pages
  const details = await fetchDetails(top.map((place) => place.pageid));
  const detailsById = new Map(details.map((page) => [page.pageid, page]));

  const attractions = top
    .map((place) => {
      const detail = detailsById.get(place.pageid) || {};
      return {
        id: place.pageid,
        name: place.title,
        description: detail.description || "",
        thumbnail: detail.thumbnail?.source || "",
        url: `https://en.wikipedia.org/?curid=${place.pageid}`,
        lat: place.lat,
        lon: place.lon,
        views: views.get(place.pageid) || 0,
      };
    })
    .filter((attraction) => !EXCLUDED_DESCRIPTION.test(attraction.description))
    .slice(0, MAX_ATTRACTIONS);

  cache.set(cacheKey, attractions);
  return attractions;
}