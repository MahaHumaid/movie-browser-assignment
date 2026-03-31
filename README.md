# Movie Browser

A simple movie browsing page built using **HTML, CSS, and Vanilla JavaScript**.

The app uses the **IMDb API** to fetch movie data and display it in an interactive interface inspired by the provided design.

---

## How to run the project

1. Clone or download the repository
2. Open the project folder in VS Code
3. Run the project using the **Live Server** extension  
   (right-click `index.html` → **Open with Live Server**)

You can also open `index.html` directly in the browser, but Live Server is recommended for testing.

---

## Project structure

- `index.html` — main HTML structure of the page
- `style.css` — styling, layout, and responsive design
- `script.js` — JavaScript logic, API calls, rendering, search, and interactions
- `README.md` — project documentation

---

## Features completed

- Displays a horizontal scrollable list of 20 movies
- Selects the first movie by default when the page loads
- Shows the selected movie’s main details
- Updates the preview when hovering over a movie card
- Keeps the clicked movie selected until another one is chosen
- Returns to the selected movie after hover ends
- Updates the page background based on the current movie
- Supports searching by pressing the **Enter** key
- Updates the list with the first 20 search results
- Handles loading, error, and empty states
- Includes left and right buttons for carousel scrolling
- Works on mobile, tablet, and desktop screen sizes
- Handles missing or incomplete movie data safely
- Filters results to show only movies

---

## Assumptions I made

- I filtered the results by `titleType=movie` to avoid showing TV series or other title types
- I fetch additional movie details after loading the list because the main list response does not always include complete information such as plot, genres, or runtime
- If fetching details for a specific movie fails, the movie is still shown using the available data from the first response
- I display the available genre information returned by the API in the hero section
- The carousel does not loop infinitely because that was not required in the assignment

---

## Known limitations

- Fetching full details for each movie results in multiple API requests, which is not the most optimized solution, but it was used to make sure enough movie data is shown
- Some movies may still have incomplete data from the API, so fallback text may appear in some cases
- The layout matches the design as closely as possible, but it is not fully pixel-perfect

---

## Progress

### Completed
- Movie list with horizontal scrolling
- Default selected movie on page load
- Hover preview and click selection
- Background update
- Search functionality
- Loading, error, and empty states
- Responsive layout
- Carousel navigation buttons
- Safe handling of missing movie data

### Not completed / simplified
- Exact pixel-perfect matching with the design
- Infinite carousel looping
- Further optimization of API requests

---

## Challenges I faced

The hardest part for me was handling hover and selected states together in a clean way.  
I wanted the movie details to update on hover, but also return back to the selected movie once the mouse leaves.

Another challenge was dealing with incomplete API data.  
Some movies were missing certain fields, so I added fallback values to keep the UI stable and prevent it from breaking.

---

## Notes

This project was built without using any libraries or frameworks, based on the assignment requirement to use only:

- HTML
- CSS
- Vanilla JavaScript
- Fetch API