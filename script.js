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
