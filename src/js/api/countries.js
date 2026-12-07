
const BASE_URL = "https://restcountries.com/v3.1";

export async function getCountryInfo(country) {
  const response = await fetch(
    `${BASE_URL}/name/${encodeURIComponent(country)}?fields=name,capital,region,subregion,currencies,languages,flags,population`
  );

  if (!response.ok) {
    throw new Error("Unable to load country information.");
  }

  const data = await response.json();
  return data[0];
}
