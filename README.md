# TravelExplorer – Country and Destination Guide

**Live site:** https://brunariguetto.github.io/travelexplorer/

TravelExplorer is a web application that helps travelers research destinations in one place. Search for a city, see key facts about its country, discover its most popular attractions, and save your favorite destinations and attractions to a personal travel planner.

Built by Bruna Riguetto for the WDD330 Final Individual Project (BYU–Idaho).

## Features

- **City search:** search for cities worldwide and browse the results as cards.
- **Country information:** flag, capital, region, currency, languages, and population for the selected city's country.
- **Popular attractions:** the most popular sights near the city, ranked by how much people read about them, with photos and links to Wikipedia and a map.
- **Favorites:** save cities and attractions, then review or remove them in the My Travel Planner view. Saved items persist between visits using `localStorage`.
- **Responsive and accessible design:** keyboard-friendly focus styles, screen reader labels, `aria-live` status messages, and reduced-motion support.

## External APIs

| API | Used for | Key needed |
| --- | --- | --- |
| [Geoapify Geocoding API](https://www.geoapify.com/) | City search | Yes |
| [REST Countries API (v5)](https://restcountries.com/) | Country information | Yes |
| [Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page) | Nearby articles, pageviews, and thumbnails used to rank attractions | No |

Attractions are ranked by how many people read each place's Wikipedia article over the last 60 days. This is a measure of popularity, not an official count of visitors.

## Technology

HTML, CSS, and vanilla JavaScript (ES modules). No JavaScript frameworks or libraries are used in the application. Vite is used only as a build tool and development server, and ESLint is used to check the code.

## Project structure

```
src/
  css/styles.css          Design system and styles
  js/
    main.js               Entry point: wires modules and event listeners
    api/                  Geoapify, REST Countries, and Wikipedia requests
    modules/              Navigation, rendering, and favorites
    services/storage.js   localStorage wrapper
    utils/format.js       Formatting helpers
```

## Running locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a file named `.env.local` in the project root with your own API keys:

   ```
   VITE_GEOAPIFY_API_KEY=your_geoapify_key
   VITE_RESTCOUNTRIES_API_KEY=your_restcountries_key
   ```

3. Start the development server and open the address it prints:

   ```bash
   npm run dev
   ```

Other commands:

```bash
npm run lint    # check the code with ESLint
npm run build   # create a production build in dist/
npm run preview # preview the production build
```

## Deployment

The site is deployed to GitHub Pages by a GitHub Actions workflow (`.github/workflows/deploy.yml`) on every push to `main`. The API keys are stored as repository secrets (`VITE_GEOAPIFY_KEY` and `VITE_RESTCOUNTRIES_API_KEY`) and passed to the build. Because this is a front-end only application, the keys are visible in the built JavaScript, so both are restricted to the site's domain in each provider's dashboard.

## Known limitations and future improvements

- The daily trip itinerary from the original proposal (choosing travel dates and organizing activities by day, with notes) is not implemented yet. The planner currently saves destinations and attractions.
- Restaurant and accommodation recommendations are planned but not implemented.
- Attraction ranking depends on Wikipedia coverage, so small cities may show fewer results.

## Credits

- City search by Geoapify.
- Country data by REST Countries.
- Attraction articles, images, and pageview data from Wikipedia (content available under CC BY-SA).
- Map links open OpenStreetMap.