# Movie Browser

A movie browsing page built with HTML, CSS, and Vanilla JavaScript.

---

## How to run the project

1. Download or clone the repository
2. Open the project folder in VS Code
3. Run it using the Live Server extension (right-click `index.html` → Open with Live Server)

You can also open `index.html` directly in the browser, but Live Server is recommended during testing.

---

## Project structure

- `index.html` — page structure
- `style.css` — styling and responsive design
- `script.js` — all JavaScript: API fetching, rendering, search, carousel, states
- `README.md` — this file

---

## Features completed

- Horizontal scrollable list of 20 movies
- First movie selected by default on page load
- Hover previews movie data; click selects it permanently
- Mouse leaving a card restores the last selected movie
- Background updates to the current movie poster
- Search works on Enter key press; returns first 20 results
- Loading, error, and empty states are handled
- Responsive layout for mobile (320px+), tablet (768px+), desktop (1024px+)
- Left and right carousel navigation buttons
- Missing or incomplete movie data is handled safely without breaking the page
- Results filtered to movies only (no TV series or other title types)

---

## Assumptions I made

- I filter by `titleType=movie` both in the API request and as a client-side fallback, to make sure only movies appear and not TV series or other title types
- I fetch full details for each movie after the initial list, because the list endpoint does not always return complete data such as plot and genres
- If fetching details for a specific movie fails, that movie still appears using the data from the list response
- I display all genres returned by the API in the hero section
- The carousel does not loop because this was not required

---

## Known limitations

- Fetching full details for each movie results in up to 20 additional API requests per load; this was kept as-is to ensure rich data is shown
- Some movies in the API may still have incomplete data, so fallback text may appear for a few fields
- The layout matches the design reference as closely as possible but is not pixel-perfect

---

## Challenges I faced

The hardest part was managing hover and click state together correctly — making sure hover previews the movie without losing track of the selected one, and restoring the selected movie when the mouse leaves.

Handling missing API data without breaking the page was also a challenge, which led to writing separate getter functions with fallback values for every field.
