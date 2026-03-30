const API_BASE = "https://api.imdbapi.dev";
const MOVIES_LIMIT = 20;
const TITLE_TYPE = "movie";
const FALLBACK_IMAGE = "https://via.placeholder.com/1400x800?text=No+Image";

const background = document.getElementById("background");
const movieTitle = document.getElementById("movieTitle");
const movieMeta = document.getElementById("movieMeta");
const movieDescription = document.getElementById("movieDescription");
const statusSection = document.getElementById("statusSection");
const movieList = document.getElementById("movieList");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

const state = {
  movies: [],
  selectedMovieId: null,
  hoveredMovieId: null
};

function setStatus(message = "") {
  statusSection.innerHTML = message
    ? `<div class="status-message">${message}</div>`
    : "";
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getMovieId(movie, index) {
  return movie?.id || movie?.titleId || `movie-${index}`;
}

function getMovieTitle(movie) {
  return movie?.primaryTitle || movie?.originalTitle || "Untitled";
}

function getMovieRating(movie) {
  const rating = movie?.rating?.aggregateRating;
  return typeof rating === "number" ? rating.toFixed(1) : "N/A";
}

function getMovieYear(movie) {
  return movie?.startYear || movie?.releaseYear?.year || "Unknown";
}

function formatMinutes(totalMinutes) {
  if (typeof totalMinutes !== "number" || Number.isNaN(totalMinutes)) {
    return "Unknown";
  }
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function getMovieDuration(movie) {
  if (typeof movie?.runtimeSeconds === "number") {
    return formatMinutes(Math.round(movie.runtimeSeconds / 60));
  }
  if (typeof movie?.runtimeMinutes === "number") {
    return formatMinutes(movie.runtimeMinutes);
  }
  return "Unknown";
}

function getMovieGenre(movie) {
  if (Array.isArray(movie?.genres) && movie.genres.length > 0) {
    return movie.genres
      .map((genre) => {
        if (typeof genre === "string") return genre;
        return genre?.genre || genre?.text || null;
      })
      .filter(Boolean)
      .join(", ");
  }
  if (
    Array.isArray(movie?.titleGenres?.genres) &&
    movie.titleGenres.genres.length > 0
  ) {
    return movie.titleGenres.genres
      .map((genre) => genre?.genre?.text || genre?.text || null)
      .filter(Boolean)
      .join(", ");
  }
  return "Unknown";
}

function getMovieDescription(movie) {
  return (
    movie?.plot?.plotText?.plainText ||
    movie?.plot?.outline?.text ||
    movie?.plot?.plainText ||
    movie?.plot ||
    movie?.description ||
    movie?.overview ||
    "Description is not available for this title."
  );
}

function getMovieImage(movie) {
  return (
    movie?.primaryImage?.url ||
    movie?.primaryImage?.imageUrl ||
    movie?.backgroundImage?.url ||
    movie?.backgroundImage ||
    FALLBACK_IMAGE
  );
}

function normalizeMoviesResponse(data) {
  if (Array.isArray(data?.titles)) return data.titles;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data)) return data;
  return [];
}

function mergeMovieData(listMovie, detailsMovie) {
  return {
    ...listMovie,
    ...detailsMovie,
    primaryTitle:
      detailsMovie?.primaryTitle ||
      listMovie?.primaryTitle ||
      listMovie?.originalTitle,
    originalTitle: detailsMovie?.originalTitle || listMovie?.originalTitle,
    startYear:
      detailsMovie?.startYear ||
      listMovie?.startYear ||
      listMovie?.releaseYear?.year,
    runtimeSeconds: detailsMovie?.runtimeSeconds || listMovie?.runtimeSeconds,
    runtimeMinutes: detailsMovie?.runtimeMinutes || listMovie?.runtimeMinutes,
    genres: detailsMovie?.genres || listMovie?.genres,
    plot:
      detailsMovie?.plot ||
      listMovie?.plot ||
      detailsMovie?.description ||
      listMovie?.description,
    primaryImage:
      detailsMovie?.primaryImage ||
      listMovie?.primaryImage ||
      detailsMovie?.backgroundImage ||
      listMovie?.backgroundImage
  };
}

async function fetchInitialMovies() {
  const url = new URL(`${API_BASE}/titles`);
  url.searchParams.set("limit", MOVIES_LIMIT);
  url.searchParams.set("titleType", TITLE_TYPE);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();

  return normalizeMoviesResponse(data)
    .filter((m) => !m.titleType || m.titleType === TITLE_TYPE)
    .slice(0, MOVIES_LIMIT);
}

async function fetchSearchMovies(query) {
  const url = new URL(`${API_BASE}/search/titles`);
  url.searchParams.set("query", query);
  url.searchParams.set("limit", MOVIES_LIMIT);
  url.searchParams.set("titleType", TITLE_TYPE);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Search request failed with status ${response.status}`);
  }

  const data = await response.json();

  return normalizeMoviesResponse(data)
    .filter((m) => !m.titleType || m.titleType === TITLE_TYPE)
    .slice(0, MOVIES_LIMIT);
}

async function fetchMovieDetails(titleId) {
  const response = await fetch(`${API_BASE}/titles/${titleId}`);

  if (!response.ok) {
    throw new Error(`Details request failed with status ${response.status}`);
  }

  return await response.json();
}

async function fetchFullMovies(baseMovies) {
  const detailedMovies = await Promise.all(
    baseMovies.map(async (movie, index) => {
      const movieId = getMovieId(movie, index);
      try {
        const details = await fetchMovieDetails(movieId);
        return mergeMovieData(movie, details);
      } catch (error) {
        console.error(`Failed to fetch details for ${movieId}`, error);
        return movie;
      }
    })
  );
  return detailedMovies;
}

function getMovieById(movieId) {
  return (
    state.movies.find((movie, index) => getMovieId(movie, index) === movieId) ||
    null
  );
}

function getCurrentMovie() {
  return getMovieById(state.hoveredMovieId) || getMovieById(state.selectedMovieId);
}

function updateHeroSection(movie) {
  if (!movie) {
    movieTitle.textContent = "No results found";
    movieMeta.innerHTML = "";
    movieDescription.textContent = "Try another search term.";
    background.style.backgroundImage = `url("${FALLBACK_IMAGE}")`;
    return;
  }

  movieTitle.textContent = getMovieTitle(movie);

  movieMeta.innerHTML = `
    <span class="imdb-badge">IMDb</span>
    <span>${escapeHTML(getMovieRating(movie))}</span>
    <span>•</span>
    <span>${escapeHTML(getMovieYear(movie))}</span>
    <span>|</span>
    <span>${escapeHTML(getMovieDuration(movie))}</span>
    <span>|</span>
    <span>${escapeHTML(getMovieGenre(movie))}</span>
  `;

  movieDescription.textContent = getMovieDescription(movie);
  background.style.backgroundImage = `url("${getMovieImage(movie)}")`;
}

function createMovieCard(movie, index) {
  const card = document.createElement("button");
  const id = getMovieId(movie, index);
  const isActive = state.selectedMovieId === id;

  card.className = `movie-card ${isActive ? "active" : ""}`;
  card.type = "button";
  card.dataset.id = id;
  card.setAttribute("aria-label", `Select ${getMovieTitle(movie)}`);

  card.innerHTML = `
    <img
      src="${escapeHTML(getMovieImage(movie))}"
      alt="${escapeHTML(getMovieTitle(movie))} poster"
      loading="lazy"
    />
    <span class="movie-card-title">${escapeHTML(getMovieTitle(movie))}</span>
  `;

  card.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover)").matches) {
      state.hoveredMovieId = id;
      updateHeroSection(movie);
    }
  });

  card.addEventListener("mouseleave", () => {
    if (window.matchMedia("(hover: hover)").matches) {
      state.hoveredMovieId = null;
      updateHeroSection(getCurrentMovie());
    }
  });

  card.addEventListener("focus", () => {
    state.hoveredMovieId = id;
    updateHeroSection(movie);
  });

  card.addEventListener("blur", () => {
    state.hoveredMovieId = null;
    updateHeroSection(getCurrentMovie());
  });

  card.addEventListener("click", () => {
    state.selectedMovieId = id;
    state.hoveredMovieId = null;
    updateHeroSection(movie);
    renderMovieList();
  });

  return card;
}

function renderMovieList() {
  movieList.innerHTML = "";

  if (!state.movies.length) return;

  const fragment = document.createDocumentFragment();
  state.movies.forEach((movie, index) => {
    fragment.appendChild(createMovieCard(movie, index));
  });
  movieList.appendChild(fragment);
}

async function loadMovies(fetchFn) {
  try {
    setStatus("Loading...");
    movieList.innerHTML = "";

    const baseMovies = await fetchFn();
    const movies = await fetchFullMovies(baseMovies);

    state.movies = movies;

    if (!movies.length) {
      state.selectedMovieId = null;
      state.hoveredMovieId = null;
      updateHeroSection(null);
      setStatus("No results found");
      return;
    }

    state.selectedMovieId = getMovieId(movies[0], 0);
    state.hoveredMovieId = null;

    renderMovieList();
    updateHeroSection(movies[0]);
    setStatus("");
  } catch (error) {
    console.error(error);
    state.movies = [];
    state.selectedMovieId = null;
    state.hoveredMovieId = null;
    movieList.innerHTML = "";
    updateHeroSection(null);
    setStatus("Something went wrong");
  }
}

function handleCarousel() {
  const scrollAmount = () => Math.max(movieList.clientWidth * 0.75, 280);

  prevBtn.addEventListener("click", () => {
    movieList.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    movieList.scrollBy({ left: scrollAmount(), behavior: "smooth" });
  });
}

function handleSearch() {
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) {
      await loadMovies(fetchInitialMovies);
      return;
    }

    await loadMovies(() => fetchSearchMovies(query));
  });
}

function init() {
  handleCarousel();
  handleSearch();
  loadMovies(fetchInitialMovies);
}

init();
