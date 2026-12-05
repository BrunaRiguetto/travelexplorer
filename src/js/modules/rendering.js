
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

export function renderMessage(container, message) {
  container.textContent = message;
}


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
