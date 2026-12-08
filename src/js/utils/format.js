// Helpers that turn raw API data into readable text

const NOT_AVAILABLE = "Not available";

/**
 * @param {object[]|string[]} [capitals] REST Countries v5 capitals
 * @returns {string}
 */
export function formatCapitals(capitals) {
  if (!Array.isArray(capitals) || !capitals.length) return NOT_AVAILABLE;

  return capitals
    .map((capital) => (typeof capital === "string" ? capital : capital.name))
    .filter(Boolean)
    .join(", ");
}

/**
 * @param {object|object[]} [currencies] REST Countries v5 currencies
 * @returns {string}
 */
export function formatCurrencies(currencies) {
  if (!currencies) return NOT_AVAILABLE;

  const list = Array.isArray(currencies)
    ? currencies
    : Object.entries(currencies).map(([code, value]) =>
        typeof value === "object" ? { code, ...value } : { code, name: value }
      );

  const labels = list
    .map((currency) => {
      const label = currency.name || currency.code;
      return currency.symbol ? `${label} (${currency.symbol})` : label;
    })
    .filter(Boolean);

  return labels.length ? labels.join(", ") : NOT_AVAILABLE;
}

/**
 * @param {object[]|object} [languages] REST Countries v5 languages
 * @returns {string}
 */
export function formatLanguages(languages) {
  if (!languages) return NOT_AVAILABLE;

  const list = Array.isArray(languages) ? languages : Object.values(languages);

  const names = list
    .map((language) =>
      typeof language === "string"
        ? language
        : language.name || language.english_name || language.code
    )
    .filter(Boolean);

  return names.length ? names.join(", ") : NOT_AVAILABLE;
}

/**
 * @param {number} [population]
 * @returns {string}
 */
export function formatPopulation(population) {
  if (typeof population !== "number") return NOT_AVAILABLE;
  return population.toLocaleString("en-US");
}

/**
 * Turn Geoapify category codes into one readable label.
 * Prefers a tourism category, e.g. "tourism.sights.place_of_worship"
 * becomes "Place of worship".
 * @param {string[]} [categories]
 * @returns {string}
 */
export function formatCategory(categories) {
  if (!Array.isArray(categories) || !categories.length) return "";

  const tourism = categories.filter((category) => category.startsWith("tourism"));
  const pool = tourism.length ? tourism : categories;
  const mostSpecific = pool.reduce((a, b) => (b.length > a.length ? b : a));

  const label = mostSpecific.split(".").pop().replaceAll("_", " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}